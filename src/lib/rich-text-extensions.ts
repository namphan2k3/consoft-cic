import { Extension, Mark, Node, mergeAttributes } from "@tiptap/core";
import {
  parseSafeEmbedInput,
  type EmbedAspect,
  type EmbedProvider,
} from "./sanitize-html";

export type OrderedListStyle =
  | "decimal"
  | "lower-alpha"
  | "upper-alpha"
  | "lower-roman"
  | "upper-roman";

export type BulletListStyle = "disc" | "circle" | "square";

const ORDERED_TYPE_MAP: Record<OrderedListStyle, string> = {
  decimal: "1",
  "lower-alpha": "a",
  "upper-alpha": "A",
  "lower-roman": "i",
  "upper-roman": "I",
};

const TYPE_TO_ORDERED_STYLE: Record<string, OrderedListStyle> = {
  "1": "decimal",
  a: "lower-alpha",
  A: "upper-alpha",
  i: "lower-roman",
  I: "upper-roman",
};

const ORDERED_STYLE_SET = new Set<string>([
  "decimal",
  "lower-alpha",
  "upper-alpha",
  "lower-roman",
  "upper-roman",
]);

const BULLET_STYLE_SET = new Set<string>(["disc", "circle", "square"]);

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    highlight: {
      setHighlight: (attrs: { color: string }) => ReturnType;
      toggleHighlight: (attrs: { color: string }) => ReturnType;
      unsetHighlight: () => ReturnType;
    };
    superscript: {
      toggleSuperscript: () => ReturnType;
    };
    subscript: {
      toggleSubscript: () => ReturnType;
    };
    embedIframe: {
      insertEmbedIframe: (attrs: {
        src: string;
        provider: EmbedProvider;
        aspect: EmbedAspect;
        title?: string;
      }) => ReturnType;
    };
  }
}

/** Preserves anchor `id` attributes on pasted headings so TOC links (`#sec-1`) keep working. */
export const HeadingAnchorId = Extension.create({
  name: "headingAnchorId",
  addGlobalAttributes() {
    return [
      {
        types: ["heading"],
        attributes: {
          id: {
            default: null,
            parseHTML: (el) => el.getAttribute("id") || null,
            renderHTML: (attrs) => (attrs.id ? { id: String(attrs.id) } : {}),
          },
        },
      },
    ];
  },
});

/** Inline text background highlight (<mark>) that stacks with Bold, Italic, Color, Underline, etc. */
export const HighlightMark = Mark.create({
  name: "highlight",
  excludes: "",
  addAttributes() {
    return {
      color: {
        default: "#FEF08A",
        parseHTML: (el) =>
          el.getAttribute("data-color") ||
          el.style.backgroundColor ||
          "#FEF08A",
        renderHTML: (attrs) => {
          const color = String(attrs.color || "#FEF08A");
          return {
            "data-color": color,
            style: `background-color: ${color}`,
          };
        },
      },
    };
  },
  parseHTML() {
    return [{ tag: "mark" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["mark", mergeAttributes(HTMLAttributes), 0];
  },
  addCommands() {
    return {
      setHighlight:
        (attrs) =>
        ({ commands }) =>
          commands.setMark(this.name, attrs),
      toggleHighlight:
        (attrs) =>
        ({ commands }) =>
          commands.toggleMark(this.name, attrs),
      unsetHighlight:
        () =>
        ({ commands }) =>
          commands.unsetMark(this.name),
    };
  },
});

export const SuperscriptMark = Mark.create({
  name: "superscript",
  excludes: "subscript",
  parseHTML() {
    return [{ tag: "sup" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["sup", mergeAttributes(HTMLAttributes), 0];
  },
  addCommands() {
    return {
      toggleSuperscript:
        () =>
        ({ commands }) =>
          commands.toggleMark(this.name),
    };
  },
});

export const SubscriptMark = Mark.create({
  name: "subscript",
  excludes: "superscript",
  parseHTML() {
    return [{ tag: "sub" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["sub", mergeAttributes(HTMLAttributes), 0];
  },
  addCommands() {
    return {
      toggleSubscript:
        () =>
        ({ commands }) =>
          commands.toggleMark(this.name),
    };
  },
});

/**
 * Adds list style customization to orderedList (`1/a/A/i/I` + `start`)
 * and bulletList (`disc/circle/square`).
 */
export const ListStyleAttributes = Extension.create({
  name: "listStyleAttributes",
  addGlobalAttributes() {
    return [
      {
        types: ["orderedList"],
        attributes: {
          listStyle: {
            default: null,
            parseHTML: (el) => {
              const dataAttr = el.getAttribute("data-list-style");
              if (dataAttr && ORDERED_STYLE_SET.has(dataAttr)) return dataAttr;
              const styleType = el.style.listStyleType?.trim().toLowerCase();
              if (styleType && ORDERED_STYLE_SET.has(styleType)) return styleType;
              const htmlType = el.getAttribute("type");
              if (htmlType && TYPE_TO_ORDERED_STYLE[htmlType]) {
                return TYPE_TO_ORDERED_STYLE[htmlType];
              }
              return null;
            },
            renderHTML: (attrs) => {
              const val = String(attrs.listStyle ?? "");
              if (!ORDERED_STYLE_SET.has(val)) return {};
              const typed = val as OrderedListStyle;
              return {
                "data-list-style": typed,
                type: ORDERED_TYPE_MAP[typed],
              };
            },
          },
        },
      },
      {
        types: ["bulletList"],
        attributes: {
          listStyle: {
            default: null,
            parseHTML: (el) => {
              const dataAttr = el.getAttribute("data-list-style");
              if (dataAttr && BULLET_STYLE_SET.has(dataAttr)) return dataAttr;
              const styleType = el.style.listStyleType?.trim().toLowerCase();
              if (styleType && BULLET_STYLE_SET.has(styleType)) return styleType;
              return null;
            },
            renderHTML: (attrs) => {
              const val = String(attrs.listStyle ?? "");
              if (!BULLET_STYLE_SET.has(val)) return {};
              return { "data-list-style": val };
            },
          },
        },
      },
    ];
  },
});

const PROVIDER_TITLES: Record<EmbedProvider, string> = {
  youtube: "Video YouTube",
  google_maps: "Bản đồ Google Maps",
  facebook: "Nội dung Facebook",
};

/**
 * Unified safe iframe node strictly allowing YouTube, Google Maps, and Facebook ONLY.
 */
export const EmbedIframeNode = Node.create({
  name: "embedIframe",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: null },
      provider: {
        default: "youtube",
        parseHTML: (el) => {
          const raw = el.getAttribute("data-embed-provider");
          if (raw === "youtube" || raw === "google_maps" || raw === "facebook") {
            return raw;
          }
          const parsed = parseSafeEmbedInput(el.getAttribute("src") ?? "");
          return parsed.ok ? parsed.embed.provider : "youtube";
        },
        renderHTML: (attrs) => ({
          "data-embed-provider": String(attrs.provider || "youtube"),
        }),
      },
      aspect: {
        default: "16x9",
        parseHTML: (el) => {
          const raw = el.getAttribute("data-aspect");
          if (raw === "16x9" || raw === "4x3" || raw === "tall") return raw;
          const parsed = parseSafeEmbedInput(el.getAttribute("src") ?? "");
          return parsed.ok ? parsed.embed.defaultAspect : "16x9";
        },
        renderHTML: (attrs) => ({
          "data-aspect": String(attrs.aspect || "16x9"),
        }),
      },
      title: {
        default: "Nội dung nhúng",
        parseHTML: (el) => el.getAttribute("title") || "Nội dung nhúng",
        renderHTML: (attrs) => ({
          title: String(attrs.title || "Nội dung nhúng"),
        }),
      },
    };
  },
  parseHTML() {
    return [
      {
        tag: "iframe[src]",
        getAttrs: (el) => {
          if (typeof el === "string") return false;
          const rawSrc = el.getAttribute("src") ?? "";
          const parsed = parseSafeEmbedInput(rawSrc);
          if (!parsed.ok) return false;
          return {
            src: parsed.embed.src,
            provider: parsed.embed.provider,
            aspect:
              el.getAttribute("data-aspect") || parsed.embed.defaultAspect,
            title:
              el.getAttribute("title") || PROVIDER_TITLES[parsed.embed.provider],
          };
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "iframe",
      mergeAttributes(HTMLAttributes, {
        frameborder: "0",
        allow:
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
        allowfullscreen: "true",
        loading: "lazy",
        referrerpolicy: "strict-origin-when-cross-origin",
      }),
    ];
  },
  addCommands() {
    return {
      insertEmbedIframe:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent([
            {
              type: this.name,
              attrs: {
                src: attrs.src,
                provider: attrs.provider,
                aspect: attrs.aspect,
                title: attrs.title || PROVIDER_TITLES[attrs.provider],
              },
            },
            { type: "paragraph" },
          ]),
    };
  },
});
