"""Read-only ETL pipeline: D:/Workspace/consoft/db/consoft_db.sql -> src/mocks/data/*.json.

Strictly read-only against legacy archive. Never emits legacy SMTP passwords,
CAPTCHA keys, or legacy user passwords. Sanitizes all migrated HTML (strips
<script>, inline on* handlers, javascript: URLs, and PureChat widgets).
"""

import html as html_lib
import json
import os
import re
import sys
from collections import Counter

LEGACY_ROOT = os.environ.get("LEGACY_DATA_ROOT", r"D:\Workspace\consoft")
SQL_PATH = os.path.join(LEGACY_ROOT, "db", "consoft_db.sql")
UPLOADS_DIR = os.path.join(LEGACY_ROOT, "httpdocs", "uploads")
OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src", "mocks", "data"))

TEST_CAT_SLUGS = {"test", "abc"}
TEST_CAT_IDS = {231, 239}

SPAM_PATTERNS = re.compile(
    r"(viagra|cialis|casino|porn|crypto|bitcoin|slot\s*gacor|poker|backlink|seo\s*service|"
    r"https?://[^\s]*\.(?:xyz|site|ru|top|click|shop|ql|bizml))",
    re.I,
)


def clean_utf8(s: str) -> str:
    """Remove lone UTF-16 surrogates (e.g. CESU-8 emoji bytes) and normalize whitespace."""
    if not isinstance(s, str):
        return ""
    return s.encode("utf-8", errors="ignore").decode("utf-8", errors="ignore")


def strip_leading_junk(s: str) -> str:
    return re.sub(r"^[`\s]+", "", clean_utf8(s)).strip()


def sanitize_html(raw: str) -> str:
    """Strip dangerous tags/attributes and normalize legacy consoft.vn upload URLs."""
    s = clean_utf8(raw)
    if not s or s.strip() in ("0", "NULL"):
        return ""
    # Remove script & style tags entirely (e.g. PureChat widget in static_pages id=45)
    s = re.sub(r"<script\b[^>]*>.*?</script>", "", s, flags=re.I | re.S)
    s = re.sub(r"<style\b[^>]*>.*?</style>", "", s, flags=re.I | re.S)
    # Remove inline event handlers (onclick=, onload=, onerror=, etc.)
    s = re.sub(r'\s+on[a-z]+\s*=\s*"[^"]*"', "", s, flags=re.I)
    s = re.sub(r"\s+on[a-z]+\s*=\s*'[^']*'", "", s, flags=re.I)
    s = re.sub(r"\s+on[a-z]+\s*=\s*[^\s>]+", "", s, flags=re.I)
    # Neutralize javascript: URLs
    s = re.sub(r'(href|src)\s*=\s*(["\'])\s*javascript:[^"\']*\2', r'\1=\2#\2', s, flags=re.I)
    # Normalize absolute consoft.vn / relative uploads URLs to /uploads/...
    s = re.sub(r"https?://(?:www\.)?consoft\.vn/uploads/", "/uploads/", s, flags=re.I)
    s = re.sub(r'(src|href)\s*=\s*(["\'])(?:\.\./)*uploads/', r"\1=\2/uploads/", s, flags=re.I)
    # Fix typo cis.html -> /san-pham/csi
    s = re.sub(r'href=(["\'])(?:https?://(?:www\.)?consoft\.vn/)?cis\.html\1', r'href=\1/san-pham/csi\1', s, flags=re.I)
    return s.strip()


def extract_youtube_id(raw: str) -> str:
    s = clean_utf8(raw).strip()
    if not s:
        return ""
    m = re.search(
        r"(?:youtube\.com|youtube-nocookie\.com|m\.youtube\.com)/embed/([a-zA-Z0-9_-]{6,20})",
        s,
        re.I,
    )
    if m:
        return m.group(1)
    m = re.search(
        r"(?:youtube\.com|m\.youtube\.com)/watch\?[^\"'\s]*\bv=([a-zA-Z0-9_-]{6,20})",
        s,
        re.I,
    )
    if m:
        return m.group(1)
    m = re.search(r"youtu\.be/([a-zA-Z0-9_-]{6,20})", s, re.I)
    if m:
        return m.group(1)
    return ""


def sanitize_video_embed(raw: str, watch_raw: str = "") -> str:
    """Keep unique safe YouTube iframe embeds from both linkyoutube and serialized watch column."""
    ids = []
    seen = set()

    def add_id(vid: str):
        if vid and vid not in seen:
            seen.add(vid)
            ids.append(vid)

    s = sanitize_html(raw)
    if s:
        for ifr in re.findall(r"<iframe\b[^>]*>.*?</iframe>", s, flags=re.I | re.S):
            add_id(extract_youtube_id(ifr))
        stripped = re.sub(r"<[^>]+>", " ", s)
        for tok in stripped.split():
            add_id(extract_youtube_id(tok))

    watch_obj = php_unserialize(watch_raw) if watch_raw else None
    if isinstance(watch_obj, dict):
        keys = sorted(watch_obj.keys(), key=lambda k: int(k) if str(k).isdigit() else 9999)
        for k in keys:
            blk = watch_obj.get(k)
            if isinstance(blk, dict):
                add_id(extract_youtube_id(to_str(blk.get("video"))))
    elif isinstance(watch_obj, list):
        for blk in watch_obj:
            if isinstance(blk, dict):
                add_id(extract_youtube_id(to_str(blk.get("video"))))

    return "\n".join(
        f'<iframe width="560" height="315" src="https://www.youtube-nocookie.com/embed/{vid}" '
        'title="YouTube video player" frameborder="0" '
        'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" '
        'allowfullscreen=""></iframe>'
        for vid in ids
    )


def normalize_upload_path(folder: str, filename: str, prefer_prefix: str = "") -> str:
    fn = clean_utf8(filename).strip()
    if not fn or fn in ("0", "NULL", "false", "None"):
        return ""
    if fn.startswith(("http://", "https://", "/")):
        return re.sub(r"^https?://(?:www\.)?consoft\.vn", "", fn, flags=re.I)
    fn_clean = fn.lstrip("/\\")
    if prefer_prefix:
        cand = os.path.join(UPLOADS_DIR, folder, prefer_prefix + fn_clean)
        if os.path.isfile(cand):
            return f"/uploads/{folder}/{prefer_prefix}{fn_clean}"
    cand_plain = os.path.join(UPLOADS_DIR, folder, fn_clean)
    if os.path.isfile(cand_plain):
        return f"/uploads/{folder}/{fn_clean}"
    return f"/uploads/{folder}/{fn_clean}"


# ---------------- Byte-accurate PHP unserialize() ----------------
class PhpUnserializer:
    def __init__(self, text: str):
        self.data = clean_utf8(text).encode("utf-8", errors="ignore")
        self.pos = 0

    def parse(self):
        if self.pos >= len(self.data):
            return None
        tag = chr(self.data[self.pos])
        if tag == "N":
            self.pos += 2  # N;
            return None
        if tag == "b":
            val = chr(self.data[self.pos + 2]) == "1"
            self.pos += 4
            return val
        if tag == "i":
            end = self.data.index(b";", self.pos)
            val = int(self.data[self.pos + 2:end])
            self.pos = end + 1
            return val
        if tag == "d":
            end = self.data.index(b";", self.pos)
            val = float(self.data[self.pos + 2:end])
            self.pos = end + 1
            return val
        if tag == "s":
            colon = self.data.index(b":", self.pos + 2)
            length = int(self.data[self.pos + 2:colon])
            start = colon + 2  # skip :"
            raw = self.data[start:start + length]
            self.pos = start + length + 2  # skip ";
            return raw.decode("utf-8", errors="replace")
        if tag == "a":
            colon = self.data.index(b":", self.pos + 2)
            count = int(self.data[self.pos + 2:colon])
            self.pos = colon + 2  # skip :{
            items = []
            for _ in range(count):
                k = self.parse()
                v = self.parse()
                items.append((k, v))
            if self.pos < len(self.data) and chr(self.data[self.pos]) == "}":
                self.pos += 1
            # Return list if sequential integer keys 0..n-1
            if count > 0 and all(isinstance(k, int) and k == i for i, (k, _) in enumerate(items)):
                return [v for _, v in items]
            return {str(k): v for k, v in items}
        raise ValueError(f"Unsupported PHP tag {tag!r} at pos {self.pos}")


def php_unserialize(raw: str):
    if not raw or not isinstance(raw, str):
        return None
    s = raw.strip()
    if s in ("", "0", "NULL", "b:0;"):
        return None
    try:
        return PhpUnserializer(s).parse()
    except Exception:
        return None


# ---------------- SQL Dump Parser ----------------
def parse_sql_tables(sql_path: str) -> dict:
    """Extract schema column lists and all rows from INSERT statements."""
    with open(sql_path, "rb") as f:
        raw_text = f.read().decode("utf-8", errors="replace")

    schemas = {}
    for m in re.finditer(r"CREATE TABLE `([^`]+)` \((.*?)\) ENGINE=", raw_text, re.S):
        tname = m.group(1)
        cols = re.findall(r"^\s*`([^`]+)`", m.group(2), re.M)
        schemas[tname] = cols

    rows_by_table = {t: [] for t in schemas}
    pos = 0
    n = len(raw_text)
    ins_re = re.compile(r"INSERT INTO `([^`]+)` \(([^)]+)\) VALUES\s*")

    while True:
        m = ins_re.search(raw_text, pos)
        if not m:
            break
        tname = m.group(1)
        col_names = re.findall(r"`([^`]+)`", m.group(2))
        i = m.end()
        # Parse tuples until unquoted ';'
        while i < n:
            while i < n and raw_text[i] in " \t\r\n,":
                i += 1
            if i >= n or raw_text[i] == ";":
                i += 1
                break
            if raw_text[i] != "(":
                break
            i += 1
            vals = []
            while i < n:
                while i < n and raw_text[i] in " \t\r\n":
                    i += 1
                ch = raw_text[i]
                if ch == "'":
                    i += 1
                    buf = []
                    while i < n:
                        c = raw_text[i]
                        if c == "\\":
                            i += 1
                            if i >= n:
                                break
                            esc = raw_text[i]
                            if esc == "n":
                                buf.append("\n")
                            elif esc == "r":
                                buf.append("\r")
                            elif esc == "t":
                                buf.append("\t")
                            elif esc == "0":
                                buf.append("\0")
                            elif esc == "Z":
                                buf.append("\x1a")
                            else:
                                buf.append(esc)
                            i += 1
                        elif c == "'":
                            i += 1
                            if i < n and raw_text[i] == "'":
                                buf.append("'")
                                i += 1
                            else:
                                break
                        else:
                            buf.append(c)
                            i += 1
                    vals.append(clean_utf8("".join(buf)))
                elif raw_text.startswith("NULL", i):
                    vals.append(None)
                    i += 4
                else:
                    start = i
                    while i < n and raw_text[i] not in ",)":
                        i += 1
                    tok = raw_text[start:i].strip()
                    vals.append(tok)
                while i < n and raw_text[i] in " \t\r\n":
                    i += 1
                if i < n and raw_text[i] == ",":
                    i += 1
                elif i < n and raw_text[i] == ")":
                    i += 1
                    break
            if tname in rows_by_table:
                rows_by_table[tname].append(dict(zip(col_names, vals)))
        pos = i
    return rows_by_table


def to_int(val, default: int = 0) -> int:
    try:
        return int(str(val).strip())
    except Exception:
        return default


def to_str(val) -> str:
    if val is None:
        return ""
    s = clean_utf8(str(val)).strip()
    return "" if s in ("0", "NULL", "None") else s


def to_bool(val) -> bool:
    return str(val).strip().lower() in ("1", "true", "yes")


def slug_fix(slug: str, fallback: str = "") -> str:
    s = clean_utf8(slug).strip().strip("/")
    return s if s else fallback


def write_json(name: str, data) -> int:
    path = os.path.join(OUT_DIR, name)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return os.path.getsize(path)


def extract_files_list(raw_list) -> list:
    out = []
    if not raw_list:
        return out
    items = raw_list if isinstance(raw_list, list) else list(raw_list.values()) if isinstance(raw_list, dict) else []
    for fn in items:
        s = clean_utf8(str(fn)).strip()
        if not s or s in ("0", "NULL"):
            continue
        ext = os.path.splitext(s)[1].lower().lstrip(".")
        if not ext:
            continue
        doc_type = "pdf" if ext == "pdf" else "image" if ext in ("jpg", "jpeg", "png", "gif", "webp", "bmp") else "file"
        out.append({
            "filename": s,
            "url": normalize_upload_path("files", s),
            "type": doc_type,
        })
    return out


def main() -> int:
    if not os.path.isfile(SQL_PATH):
        print(f"[ERROR] SQL dump not found: {SQL_PATH}", file=sys.stderr)
        return 1
    os.makedirs(OUT_DIR, exist_ok=True)
    print(f"[ETL] Parsing {SQL_PATH} ...", flush=True)
    tables = parse_sql_tables(SQL_PATH)
    for k in ("product_categories", "products", "factories", "articles", "categories", "ads", "partners", "supports", "static_pages", "configs", "contacts"):
        print(f"  parsed {k:<20}: {len(tables.get(k, []))} rows")

    # 1. Categories (from product_categories)
    categories = []
    cat_slug_by_id = {}
    for r in tables.get("product_categories", []):
        cid = to_int(r.get("id"))
        slug = slug_fix(to_str(r.get("slug")), f"cat-{cid}")
        cat_slug_by_id[cid] = slug
        pid = to_int(r.get("pid"))
        status_raw = to_int(r.get("status"))
        is_test = cid in TEST_CAT_IDS or slug.lower() in TEST_CAT_SLUGS
        status = "published" if (status_raw == 1 and not is_test) else "draft"
        en_name = to_str(r.get("en_name"))
        categories.append({
            "id": str(cid),
            "legacyId": cid,
            "parentId": str(pid) if pid > 0 else None,
            "slug": slug,
            "name": to_str(r.get("vn_name")) or en_name or slug,
            "summary": to_str(r.get("vn_sumary")),
            "descriptionHtml": sanitize_html(r.get("vn_detail") or ""),
            "bannerUrl": normalize_upload_path("products", r.get("avatar") or ""),
            "showProductsInMenu": to_bool(r.get("show_product")),
            "showHome": to_bool(r.get("home")),
            "sortOrder": to_int(r.get("position"), 999),
            "status": status,
            "seo": {
                "title": strip_leading_junk(r.get("vn_title_site") or ""),
                "description": to_str(r.get("vn_description")),
                "keywords": to_str(r.get("vn_keyword")),
            },
            "enStatus": "legacy_import" if en_name else "none",
            "enData": {
                "name": en_name,
                "summary": to_str(r.get("en_sumary")),
                "descriptionHtml": sanitize_html(r.get("en_detail") or ""),
                "seo": {
                    "title": strip_leading_junk(r.get("en_title_site") or ""),
                    "description": to_str(r.get("en_description")),
                    "keywords": to_str(r.get("en_keyword")) or to_str(r.get("en_keywords")),
                },
            },
        })

    # 2. Product Features (from factories)
    product_features = []
    for r in tables.get("factories", []):
        fid = to_int(r.get("id"))
        pid = to_int(r.get("pid"))
        props = php_unserialize(r.get("properties") or "")
        sub_tabs = []
        if isinstance(props, list):
            for tab in props:
                if not isinstance(tab, dict):
                    continue
                img = normalize_upload_path("products", tab.get("images") or "")
                t_vn = to_str(tab.get("vn_titleFT"))
                t_en = to_str(tab.get("en_titleFT"))
                c_vn = to_str(tab.get("vn_imgDetail"))
                c_en = to_str(tab.get("en_imgDetail"))
                if t_vn or t_en or img:
                    sub_tabs.append({
                        "title": t_vn or t_en,
                        "imageUrl": img,
                        "caption": c_vn,
                        "titleEn": t_en,
                        "captionEn": c_en,
                    })
        en_name = to_str(r.get("en_name"))
        product_features.append({
            "id": str(fid),
            "legacyId": fid,
            "productId": str(pid),
            "slug": slug_fix(to_str(r.get("slug")), f"feature-{fid}"),
            "title": to_str(r.get("vn_name")) or en_name,
            "contentHtml": sanitize_html(r.get("vn_detail") or ""),
            "iconUrl": normalize_upload_path("products", r.get("avatar") or ""),
            "subTabs": sub_tabs,
            "sortOrder": to_int(r.get("position"), 999),
            "status": "published" if to_int(r.get("status")) == 1 else "draft",
            "enStatus": "legacy_import" if en_name else "none",
            "enData": {
                "title": en_name,
                "contentHtml": sanitize_html(r.get("en_detail") or ""),
            },
        })

    # 3. Products
    products = []
    for r in tables.get("products", []):
        pid = to_int(r.get("id"))
        cid = to_int(r.get("cid"))
        slug = slug_fix(to_str(r.get("slug")), f"product-{pid}")
        props = php_unserialize(r.get("properties") or "")
        if not isinstance(props, dict):
            props = {}
        banner_file = to_str(props.get("banner"))
        download_file = to_str(props.get("download"))
        vn_files = extract_files_list(props.get("vn_files"))
        en_files = extract_files_list(props.get("en_files"))
        en_name = to_str(r.get("en_name"))
        products.append({
            "id": str(pid),
            "legacyId": pid,
            "categoryId": str(cid),
            "categorySlug": cat_slug_by_id.get(cid, "sp-khac"),
            "code": to_str(r.get("code")),
            "slug": slug,
            "name": strip_leading_junk(r.get("vn_name") or "") or en_name or slug,
            "shortFeature": to_str(r.get("vn_dacdiem")),
            "descriptionHtml": sanitize_html(r.get("vn_detail") or ""),
            "systemConfigHtml": sanitize_html(r.get("vn_feature") or ""),
            "videoEmbedHtml": sanitize_video_embed(r.get("linkyoutube") or "", r.get("watch") or ""),
            "bannerUrl": normalize_upload_path("files", banner_file) if banner_file else "",
            "imageUrl": normalize_upload_path("products", r.get("avatar") or "", prefer_prefix="a_"),
            "documents": vn_files,
            "downloadFile": download_file,
            "isFeaturedHome": to_bool(r.get("home")),
            "sortOrder": to_int(r.get("position"), 999),
            "status": "published" if to_int(r.get("status")) == 1 else "draft",
            "seo": {
                "title": strip_leading_junk(r.get("vn_title_site") or ""),
                "description": to_str(r.get("vn_description")),
                "keywords": to_str(r.get("vn_keyword")),
            },
            "enStatus": "legacy_import" if en_name else "none",
            "enData": {
                "name": strip_leading_junk(en_name),
                "shortFeature": to_str(r.get("en_dacdiem")),
                "descriptionHtml": sanitize_html(r.get("en_detail") or ""),
                "systemConfigHtml": sanitize_html(r.get("en_feature") or ""),
                "documents": en_files,
                "seo": {
                    "title": strip_leading_junk(r.get("en_title_site") or ""),
                    "description": to_str(r.get("en_description")),
                    "keywords": to_str(r.get("en_keyword")),
                },
            },
        })

    # 4. Article Categories (from categories)
    article_categories = []
    art_cat_slug_by_id = {}
    for r in tables.get("categories", []):
        cid = to_int(r.get("id"))
        slug = slug_fix(to_str(r.get("slug")), f"news-cat-{cid}")
        art_cat_slug_by_id[cid] = slug
        pid = to_int(r.get("pid"))
        en_name = to_str(r.get("en_name"))
        article_categories.append({
            "id": str(cid),
            "legacyId": cid,
            "parentId": str(pid) if pid > 0 else None,
            "slug": slug,
            "name": to_str(r.get("vn_name")) or en_name,
            "isNewsRoot": cid == 1,
            "sortOrder": to_int(r.get("position"), 999),
            "status": "published" if to_int(r.get("status")) == 1 else "draft",
            "seo": {
                "title": strip_leading_junk(r.get("vn_title_site") or ""),
                "description": to_str(r.get("vn_description")),
                "keywords": to_str(r.get("vn_keyword")),
            },
            "enStatus": "legacy_import" if en_name else "none",
            "enData": {
                "name": en_name,
                "seo": {
                    "title": strip_leading_junk(r.get("en_title_site") or ""),
                    "description": to_str(r.get("en_description")),
                    "keywords": to_str(r.get("en_keyword")),
                },
            },
        })

    # 5. Articles
    articles = []
    for r in tables.get("articles", []):
        aid = to_int(r.get("id"))
        cid = to_int(r.get("cid"))
        slug = slug_fix(to_str(r.get("slug")), f"article-{aid}")
        en_title = to_str(r.get("en_title"))
        articles.append({
            "id": str(aid),
            "legacyId": aid,
            "categoryId": str(cid),
            "categorySlug": art_cat_slug_by_id.get(cid, "tin-tuc"),
            "slug": slug,
            "title": strip_leading_junk(r.get("vn_title") or "") or en_title,
            "sapo": clean_utf8(html_lib.unescape(re.sub(r"<[^>]+>", " ", to_str(r.get("vn_sapo"))))).strip(),
            "contentHtml": sanitize_html(r.get("vn_detail") or ""),
            "imageUrl": normalize_upload_path("news", r.get("avatar") or ""),
            "sortOrder": to_int(r.get("position"), 999),
            "status": "published" if to_int(r.get("status")) == 1 else "draft",
            "publishedAt": to_str(r.get("date_created")),
            "seo": {
                "title": strip_leading_junk(r.get("vn_title_site") or ""),
                "description": to_str(r.get("vn_description")),
                "keywords": to_str(r.get("vn_keyword")),
            },
            "enStatus": "legacy_import" if en_title else "none",
            "enData": {
                "title": strip_leading_junk(en_title),
                "sapo": clean_utf8(html_lib.unescape(re.sub(r"<[^>]+>", " ", to_str(r.get("en_sapo"))))).strip(),
                "contentHtml": sanitize_html(r.get("en_detail") or ""),
                "seo": {
                    "title": strip_leading_junk(r.get("en_title_site") or ""),
                    "description": to_str(r.get("en_description")),
                    "keywords": to_str(r.get("en_keyword")),
                },
            },
        })

    # 6. Pages (static_pages — PureChat stripped!)
    pages = []
    for r in tables.get("static_pages", []):
        pid = to_int(r.get("id"))
        slug = slug_fix(to_str(r.get("slug")), f"page-{pid}")
        en_title = to_str(r.get("en_title"))
        pages.append({
            "id": str(pid),
            "legacyId": pid,
            "slug": slug,
            "title": to_str(r.get("vn_title")) or en_title,
            "contentHtml": sanitize_html(r.get("vn_detail") or ""),
            "extraJson": {
                "hnHtml": sanitize_html(r.get("vn_hn") or ""),
                "hnHtmlEn": sanitize_html(r.get("en_hn") or ""),
                "hcmHtml": sanitize_html(r.get("vn_hcm") or ""),
                "hcmHtmlEn": sanitize_html(r.get("en_hcm") or ""),
            },
            "status": "published" if to_int(r.get("status")) == 1 else "draft",
            "seo": {
                "title": strip_leading_junk(r.get("vn_title_site") or ""),
                "description": to_str(r.get("vn_description")),
                "keywords": to_str(r.get("vn_keyword")),
            },
            "enStatus": "legacy_import" if en_title else "none",
            "enData": {
                "title": en_title,
                "contentHtml": sanitize_html(r.get("en_detail") or ""),
                "seo": {
                    "title": strip_leading_junk(r.get("en_title_site") or ""),
                    "description": to_str(r.get("en_description")),
                    "keywords": to_str(r.get("en_keyword")),
                },
            },
        })

    # 7. Banners (ads where gid in 2=hero_slide sorted by id DESC, 8=inner_banner sorted by id ASC)
    banners = []
    hero_rows = sorted(
        [r for r in tables.get("ads", []) if to_int(r.get("gid")) == 2],
        key=lambda r: to_int(r.get("id")),
        reverse=True,
    )
    inner_rows = sorted(
        [r for r in tables.get("ads", []) if to_int(r.get("gid")) == 8],
        key=lambda r: to_int(r.get("id")),
    )
    for group_key, rows in (("hero_slide", hero_rows), ("inner_banner", inner_rows)):
        for idx, r in enumerate(rows, 1):
            bid = to_int(r.get("id"))
            link = to_str(r.get("link"))
            # Normalize legacy consoft.vn links inside slide CTAs
            link = re.sub(r"^https?://(?:www\.)?consoft\.vn", "", link, flags=re.I)
            banners.append({
                "id": str(bid),
                "legacyId": bid,
                "groupKey": group_key,
                "title": to_str(r.get("vn_name")),
                "description": sanitize_html(r.get("vn_detail") or ""),
                "imageUrl": normalize_upload_path("heroban", r.get("avatar") or ""),
                "linkUrl": link,
                "sortOrder": idx,
                "status": "published" if to_int(r.get("status")) == 1 else "draft",
                "enData": {
                    "title": to_str(r.get("en_name")),
                    "description": sanitize_html(r.get("en_detail") or ""),
                },
            })

    # 8. Partners (45)
    partners = []
    for idx, r in enumerate(tables.get("partners", []), 1):
        pid = to_int(r.get("id"))
        website = to_str(r.get("website"))
        if website and not website.startswith(("http://", "https://")):
            website = "https://" + website
        partners.append({
            "id": str(pid),
            "legacyId": pid,
            "name": to_str(r.get("vn_name")) or to_str(r.get("en_name")) or f"Partner {pid}",
            "logoUrl": normalize_upload_path("partners", r.get("avatar") or "", prefer_prefix="a_"),
            "websiteUrl": website,
            "sortOrder": idx,
            "status": "published" if to_int(r.get("status")) == 1 else "draft",
        })

    # 9. Supports (7 — North / South, no Skype/Yahoo)
    supports = []
    for idx, r in enumerate(tables.get("supports", []), 1):
        sid = to_int(r.get("id"))
        region = "south" if to_int(r.get("nick_yahoo")) == 2 else "north"
        phone = to_str(r.get("cell"))
        phone_digits = re.sub(r"[^0-9+]", "", phone)
        supports.append({
            "id": str(sid),
            "legacyId": sid,
            "fullName": to_str(r.get("fullname")),
            "region": region,
            "phone": phone,
            "phoneHref": f"tel:{phone_digits}" if phone_digits else "",
            "email": to_str(r.get("email")),
            "zalo": f"https://zalo.me/{re.sub(r'[^0-9]', '', phone)}" if phone_digits else "",
            "sortOrder": idx,
            "status": "published" if to_int(r.get("status")) == 1 else "draft",
        })

    # 10. Settings (strictly exclude email_acount & captcha secrets!)
    general_cfg = {}
    for r in tables.get("configs", []):
        if to_str(r.get("key")) == "general":
            parsed = php_unserialize(r.get("values") or "")
            if isinstance(parsed, dict):
                general_cfg = parsed
    settings = {
        "siteName": to_str(general_cfg.get("vn_company")) or "Công ty Cổ phần Công nghệ và Tư vấn CIC",
        "siteNameEn": to_str(general_cfg.get("en_company")) or "CIC Technology and Consultancy JSC",
        "seoTitle": strip_leading_junk(str(general_cfg.get("vn_title_site") or "")),
        "seoTitleEn": strip_leading_junk(str(general_cfg.get("en_title_site") or "")),
        "seoDescription": to_str(general_cfg.get("vn_description")),
        "seoDescriptionEn": to_str(general_cfg.get("en_description")),
        "seoKeywords": to_str(general_cfg.get("vn_keyword")),
        "seoKeywordsEn": to_str(general_cfg.get("en_keyword")),
        "hotline": "085 999 9698",
        "hotlineSecondary": "088 691 6666",
        "telephone": "+84 243974 6798",
        "email": "cic.dcs@cic.com.vn",
        "leadNotificationEmail": to_str(general_cfg.get("email")),
        "facebookUrl": to_str(general_cfg.get("facebook")),
        "youtubeUrl": to_str(general_cfg.get("youtube")),
        "zaloUrl": "https://zalo.me/0859999698",
        "hnOffice": {
            "title": "CÔNG TY CỔ PHẦN CÔNG NGHỆ VÀ TƯ VẤN CIC",
            "titleEn": "CIC TECHNOLOGY & CONSULTANCY JSC",
            "address": "VG Building, 235 Nguyễn Trãi, Khương Đình, Hà Nội",
            "addressEn": "VG Building, 235 Nguyen Trai, Khuong Dinh Ward, Hanoi City",
            "telephone": "+84 243974 6798",
            "hotline": "085 999 9698",
            "email": "cic.dcs@cic.com.vn",
        },
        "hcmOffice": {
            "title": "Chi nhánh Thành phố Hồ Chí Minh",
            "titleEn": "Ho Chi Minh Branch",
            "address": "36 Nguyễn Huy Lượng, P. Bình Thạnh, Tp HCM",
            "addressEn": "36 Nguyen Huy Luong, Binh Thanh Ward, Ho Chi Minh City",
            "telephone": "+84 28 6289 9022",
            "fax": "+84 28 6289 9033",
            "email": "cichcm@cic.com.vn",
        },
    }

    # 11. Leads (filter spam from contacts, keep clean summary sample)
    clean_leads = []
    spam_count = 0
    for r in tables.get("contacts", []):
        subj = to_str(r.get("subject"))
        content = to_str(r.get("content"))
        email = to_str(r.get("email"))
        address = to_str(r.get("address"))
        blob = " ".join([subj, content, email, address])
        if SPAM_PATTERNS.search(blob) or not email or "@" not in email:
            spam_count += 1
            continue
        lead_type = "trial" if "dùng thử" in subj.lower() else "pricing" if "báo giá" in subj.lower() else "contact"
        clean_leads.append({
            "id": str(to_int(r.get("id"))),
            "legacyId": to_int(r.get("id")),
            "leadType": lead_type,
            "fullName": to_str(r.get("fullname")) or "Khách hàng",
            "company": "",
            "email": email,
            "phone": to_str(r.get("mobile")),
            "address": address,
            "subject": subj,
            "message": content,
            "sourcePage": "legacy-import",
            "status": "done" if to_int(r.get("status")) == 1 else "new",
            "createdAt": to_str(r.get("date_created")),
        })

    # 12. Redirects map (auto-generated from published categories/products/articles)
    redirects = []
    for c in categories:
        if c["status"] == "published":
            redirects.append({"source": f"/{c['slug']}.html", "destination": f"/san-pham/{c['slug']}", "permanent": True})
    for p in products:
        if p["status"] == "published":
            redirects.append({
                "source": f"/{p['categorySlug']}/{p['slug']}.html",
                "destination": f"/san-pham/{p['categorySlug']}/{p['slug']}",
                "permanent": True,
            })
    for a in articles:
        if a["status"] == "published":
            if a["categoryId"] == "1":
                redirects.append({"source": f"/tin-tuc/{a['slug']}.html", "destination": f"/tin-tuc/{a['slug']}", "permanent": True})
            else:
                redirects.append({"source": f"/{a['categorySlug']}/gt-{a['slug']}.html", "destination": f"/gioi-thieu/{a['slug']}", "permanent": True})

    # Write all JSON files
    outputs = {
        "categories.json": categories,
        "products.json": products,
        "product-features.json": product_features,
        "article-categories.json": article_categories,
        "articles.json": articles,
        "pages.json": pages,
        "banners.json": banners,
        "partners.json": partners,
        "supports.json": supports,
        "settings.json": settings,
        "leads.json": clean_leads,
        "redirects.json": redirects,
    }
    print("\n=== ETL OUTPUT SUMMARY ===")
    total_bytes = 0
    for fname, obj in outputs.items():
        sz = write_json(fname, obj)
        total_bytes += sz
        cnt = len(obj) if isinstance(obj, list) else len(obj.keys())
        print(f"  {fname:<26} count={cnt:<5} size={sz/1048576:6.2f} MB")

    # Sanity checks
    script_hits = 0
    for fname in outputs:
        with open(os.path.join(OUT_DIR, fname), "r", encoding="utf-8") as f:
            txt = f.read()
        if re.search(r"<script\b", txt, re.I):
            script_hits += 1
            print(f"[WARN] <script> found in {fname}!")
    sap = next((p for p in products if p["slug"] == "sap2000"), None)
    sap_feats = [pf for pf in product_features if sap and pf["productId"] == sap["id"]]
    sap_subtabs = sum(len(pf["subTabs"]) for pf in sap_feats)
    featured = [p["name"] for p in sorted(products, key=lambda x: x["sortOrder"]) if p["status"] == "published" and p["isFeaturedHome"]]
    print(f"\n  total JSON size          : {total_bytes/1048576:.2f} MB")
    print(f"  leads filtered spam      : {spam_count} (kept {len(clean_leads)} clean)")
    print(f"  <script> leaks in JSON   : {script_hits}")
    print(f"  featured home products   : {featured}")
    print(f"  SAP2000 features/subtabs : {len(sap_feats)} features, {sap_subtabs} sub-tabs, {len(sap['documents']) if sap else 0} docs")
    print(f"  SAP2000 seo.title        : {sap['seo']['title'] if sap else None!r}")
    return 0 if script_hits == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
