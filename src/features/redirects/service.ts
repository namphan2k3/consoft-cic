import "server-only";
import { getRedirectRepo } from "@/lib/repo-factory";
import { isSafeLinkUrl } from "@/lib/sanitize-html";
import {
  createRedirectInputSchema,
  updateRedirectInputSchema,
  type RedirectRule,
} from "./schema";

function normalizeSourcePath(raw: string): string {
  const s = raw.trim().toLowerCase();
  if (!s) return "";
  return s.startsWith("/") ? s : `/${s}`;
}

export async function listRedirects(): Promise<RedirectRule[]> {
  return getRedirectRepo().findAll();
}

export async function findRedirectRule(
  sourcePath: string,
): Promise<RedirectRule | null> {
  const normalized = sourcePath.trim().toLowerCase();
  if (!normalized.startsWith("/")) return null;
  const rule = await getRedirectRepo().findBySourcePath(normalized);
  if (!rule || !rule.isActive) return null;
  return rule;
}

export async function findRedirectDestination(
  sourcePath: string,
): Promise<string | null> {
  const rule = await findRedirectRule(sourcePath);
  return rule ? rule.destinationPath : null;
}

export async function listAllRedirectsAdmin(): Promise<RedirectRule[]> {
  return getRedirectRepo().findAll();
}

export async function getRedirectByIdAdmin(id: string): Promise<RedirectRule | null> {
  return getRedirectRepo().findById(id);
}

export async function createRedirectAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: RedirectRule } | { ok: false; error: string; status: 400 | 409 }> {
  const parsed = createRedirectInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu chuyển hướng không hợp lệ.",
      status: 400,
    };
  }
  const sourcePath = normalizeSourcePath(parsed.data.sourcePath);
  const destinationPath = parsed.data.destinationPath.trim();
  if (!sourcePath.startsWith("/") || sourcePath.startsWith("//")) {
    return { ok: false, error: "Đường dẫn cũ phải bắt đầu bằng dấu /.", status: 400 };
  }
  if (!isSafeLinkUrl(destinationPath)) {
    return { ok: false, error: "Đường dẫn đích không hợp lệ hoặc không an toàn.", status: 400 };
  }
  if (destinationPath.toLowerCase() === sourcePath) {
    return { ok: false, error: "Đường dẫn đích không được trùng đường dẫn cũ.", status: 400 };
  }

  const repo = getRedirectRepo();
  const all = await repo.findAll();
  if (all.some((r) => r.sourcePath === sourcePath)) {
    return {
      ok: false,
      error: `Đường dẫn "${sourcePath}" đã tồn tại trong danh sách chuyển hướng.`,
      status: 409,
    };
  }

  const created = await repo.create({
    sourcePath,
    destinationPath,
    statusCode: parsed.data.statusCode,
    isActive: parsed.data.isActive,
  });
  return { ok: true, item: created };
}

export async function updateRedirectAdmin(
  id: string,
  rawPatch: unknown,
): Promise<{ ok: true; item: RedirectRule } | { ok: false; error: string; status: 400 | 404 | 409 }> {
  const parsed = updateRedirectInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      status: 400,
    };
  }
  const repo = getRedirectRepo();
  const current = await repo.findById(id);
  if (!current) return { ok: false, error: "Không tìm thấy quy tắc chuyển hướng.", status: 404 };

  const patch: Parameters<typeof repo.update>[1] = {};
  const nextSource =
    parsed.data.sourcePath !== undefined
      ? normalizeSourcePath(parsed.data.sourcePath)
      : current.sourcePath;
  const nextDest =
    parsed.data.destinationPath !== undefined
      ? parsed.data.destinationPath.trim()
      : current.destinationPath;

  if (!nextSource.startsWith("/") || nextSource.startsWith("//")) {
    return { ok: false, error: "Đường dẫn cũ phải bắt đầu bằng dấu /.", status: 400 };
  }
  if (!isSafeLinkUrl(nextDest)) {
    return { ok: false, error: "Đường dẫn đích không hợp lệ hoặc không an toàn.", status: 400 };
  }
  if (nextDest.toLowerCase() === nextSource) {
    return { ok: false, error: "Đường dẫn đích không được trùng đường dẫn cũ.", status: 400 };
  }

  if (parsed.data.sourcePath !== undefined && nextSource !== current.sourcePath) {
    const all = await repo.findAll();
    if (all.some((r) => r.id !== id && r.sourcePath === nextSource)) {
      return {
        ok: false,
        error: `Đường dẫn "${nextSource}" đã được sử dụng bởi quy tắc khác.`,
        status: 409,
      };
    }
    patch.sourcePath = nextSource;
  }
  if (parsed.data.destinationPath !== undefined) patch.destinationPath = nextDest;
  if (parsed.data.statusCode !== undefined) patch.statusCode = parsed.data.statusCode;
  if (parsed.data.isActive !== undefined) patch.isActive = parsed.data.isActive;

  const updated = await repo.update(id, patch);
  if (!updated) return { ok: false, error: "Không tìm thấy quy tắc chuyển hướng.", status: 404 };
  return { ok: true, item: updated };
}

export async function deleteRedirectAdmin(id: string): Promise<boolean> {
  return getRedirectRepo().delete(id);
}
