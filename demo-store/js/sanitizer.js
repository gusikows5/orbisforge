/**
 * OrbisStore — Allowlist HTML Sanitizer (`DOMParser`-based)
 *
 * Safely parses untrusted Tebex package HTML descriptions in an inert document
 * and constructs clean DOM nodes using a strict element, attribute, and URL-scheme
 * allowlist. Strips `<script>`, `<iframe>`, `<object>`, `<embed>`, `on*` event
 * attributes, and `javascript:` / `vbscript:` / `data:` URLs without external
 * runtime dependencies.
 */

const BLOCKED_ELEMENTS = new Set([
  "script",
  "iframe",
  "object",
  "embed",
  "applet",
  "style",
  "link",
  "meta",
  "base",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "option",
  "svg",
  "math",
  "template",
  "noscript",
  "frame",
  "frameset",
  "audio",
  "video",
  "canvas",
]);

const ALLOWED_ELEMENTS = new Set([
  "p",
  "br",
  "hr",
  "b",
  "i",
  "strong",
  "em",
  "u",
  "s",
  "small",
  "mark",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "dl",
  "dt",
  "dd",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "span",
  "div",
  "a",
  "img",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
]);

const GLOBAL_ALLOWED_ATTRS = new Set(["class", "title"]);

const ELEMENT_ALLOWED_ATTRS = {
  a: new Set(["href", "target", "rel"]),
  img: new Set(["src", "alt", "width", "height", "loading"]),
  th: new Set(["colspan", "rowspan"]),
  td: new Set(["colspan", "rowspan"]),
};

const UNSAFE_SCHEME_PATTERN = /^(?:javascript|vbscript|data|file|blob):/i;
const CONTROL_AND_SPACE_PATTERN = /[\u0000-\u0020\u007f]+/g;

/**
 * Validate a URL attribute (`href` or `src`) against safe protocols.
 * Rejects `javascript:`, `data:`, `vbscript:`, protocol-relative `//`, and malformed schemes.
 *
 * @param {string} rawValue
 * @param {Set<string>} allowedProtocols
 * @param {boolean} allowRelativeAsset
 * @returns {string | null}
 */
export function sanitizeUrlValue(
  rawValue,
  allowedProtocols = new Set(["https:", "http:", "mailto:"]),
  allowRelativeAsset = false,
) {
  if (typeof rawValue !== "string") {
    return null;
  }
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return null;
  }

  // Strip ASCII control chars and inner whitespace before checking for obfuscated schemes like `java\tscript:`
  const normalizedForSchemeCheck = trimmed.replace(CONTROL_AND_SPACE_PATTERN, "");
  if (UNSAFE_SCHEME_PATTERN.test(normalizedForSchemeCheck)) {
    return null;
  }

  // Block protocol-relative external URLs (`//evil.example`)
  if (trimmed.startsWith("//") || trimmed.startsWith("\\\\")) {
    return null;
  }

  // Allow in-page hash anchors for `<a href="#section">`
  if (trimmed.startsWith("#") && trimmed.length > 1) {
    return trimmed;
  }

  // Allow clean relative asset paths (`./assets/...` or `assets/...`) when explicitly permitted
  if (
    allowRelativeAsset &&
    (trimmed.startsWith("./assets/") || trimmed.startsWith("assets/")) &&
    !trimmed.includes("..")
  ) {
    return trimmed;
  }

  try {
    const baseOrigin =
      typeof window !== "undefined" && window.location?.origin && window.location.origin !== "null"
        ? window.location.origin
        : "https://store.orbisnetwork.gg";
    const parsed = new URL(trimmed, baseOrigin);
    if (!allowedProtocols.has(parsed.protocol.toLowerCase())) {
      return null;
    }
    // If input had an explicit scheme, return normalized href; if relative and not allowed, block
    const hasExplicitScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(normalizedForSchemeCheck);
    if (!hasExplicitScheme && !allowRelativeAsset) {
      return null;
    }
    return hasExplicitScheme ? parsed.href : trimmed;
  } catch {
    return null;
  }
}

/**
 * Sanitize a single class token list so untrusted descriptions cannot inject UI chrome overrides.
 *
 * @param {string} rawClass
 * @returns {string}
 */
function sanitizeClassValue(rawClass) {
  return String(rawClass)
    .split(/\s+/)
    .filter((token) => /^[a-zA-Z0-9_-]{1,40}$/.test(token))
    .slice(0, 8)
    .join(" ");
}

/**
 * Recursively transform an inert DOM node into sanitized clone nodes owned by `targetDoc`.
 *
 * @param {Node} sourceNode
 * @param {Document} targetDoc
 * @returns {Node[]}
 */
function sanitizeNodeInto(sourceNode, targetDoc) {
  if (sourceNode.nodeType === Node.TEXT_NODE) {
    return [targetDoc.createTextNode(sourceNode.textContent ?? "")];
  }

  if (sourceNode.nodeType !== Node.ELEMENT_NODE) {
    return [];
  }

  const el = /** @type {Element} */ (sourceNode);
  const tag = el.tagName.toLowerCase();

  // Completely drop executable / embedded / form / style tags and their descendants
  if (BLOCKED_ELEMENTS.has(tag)) {
    return [];
  }

  // Unwrap unknown non-blocked wrapper tags while preserving their sanitized children
  if (!ALLOWED_ELEMENTS.has(tag)) {
    const unwrappedChildren = [];
    for (const child of el.childNodes) {
      unwrappedChildren.push(...sanitizeNodeInto(child, targetDoc));
    }
    return unwrappedChildren;
  }

  const cleanEl = targetDoc.createElement(tag);
  const tagSpecificAllowed = ELEMENT_ALLOWED_ATTRS[tag];

  for (const attr of el.attributes) {
    const attrName = attr.name.toLowerCase();
    const attrValue = attr.value;

    // Strip all inline event handlers (`onclick`, `onerror`, `onload`, etc.) and inline styles
    if (
      attrName.startsWith("on") ||
      attrName === "style" ||
      attrName === "srcdoc" ||
      attrName === "formaction"
    ) {
      continue;
    }

    const isAllowedGlobal = GLOBAL_ALLOWED_ATTRS.has(attrName);
    const isAllowedTagAttr = Boolean(tagSpecificAllowed && tagSpecificAllowed.has(attrName));
    if (!isAllowedGlobal && !isAllowedTagAttr) {
      continue;
    }

    if (attrName === "class") {
      const safeClasses = sanitizeClassValue(attrValue);
      if (safeClasses) {
        cleanEl.setAttribute("class", safeClasses);
      }
      continue;
    }

    if (tag === "a" && attrName === "href") {
      const safeHref = sanitizeUrlValue(attrValue, new Set(["https:", "http:", "mailto:"]), false);
      if (safeHref) {
        cleanEl.setAttribute("href", safeHref);
      }
      continue;
    }

    if (tag === "img" && attrName === "src") {
      const safeSrc = sanitizeUrlValue(attrValue, new Set(["https:", "http:"]), true);
      if (!safeSrc) {
        // Drop broken/unsafe image tags completely rather than rendering broken icons
        return [];
      }
      cleanEl.setAttribute("src", safeSrc);
      continue;
    }

    if (tag === "img" && (attrName === "width" || attrName === "height")) {
      const numeric = Number.parseInt(attrValue, 10);
      if (Number.isFinite(numeric) && numeric > 0 && numeric <= 2048) {
        cleanEl.setAttribute(attrName, String(numeric));
      }
      continue;
    }

    if ((tag === "th" || tag === "td") && (attrName === "colspan" || attrName === "rowspan")) {
      const span = Number.parseInt(attrValue, 10);
      if (Number.isFinite(span) && span >= 1 && span <= 12) {
        cleanEl.setAttribute(attrName, String(span));
      }
      continue;
    }

    if (tag === "a" && (attrName === "target" || attrName === "rel")) {
      // Normalized below after attribute loop
      continue;
    }

    cleanEl.setAttribute(attrName, attrValue);
  }

  if (tag === "a") {
    if (cleanEl.hasAttribute("href")) {
      cleanEl.setAttribute("target", "_blank");
      cleanEl.setAttribute("rel", "noopener noreferrer");
    }
  }

  if (tag === "img") {
    if (!cleanEl.hasAttribute("src")) {
      return [];
    }
    if (!cleanEl.hasAttribute("alt")) {
      cleanEl.setAttribute("alt", "");
    }
    cleanEl.setAttribute("loading", "lazy");
  }

  for (const child of el.childNodes) {
    for (const cleanChild of sanitizeNodeInto(child, targetDoc)) {
      cleanEl.append(cleanChild);
    }
  }

  return [cleanEl];
}

/**
 * Parse untrusted HTML via `DOMParser` and return an inert `DocumentFragment`
 * containing strictly allowlisted DOM nodes (prevents mutation-XSS re-parsing).
 *
 * @param {string} dirtyHtml
 * @returns {DocumentFragment}
 */
export function sanitizeHtmlToFragment(dirtyHtml) {
  const targetDoc = document;
  const fragment = targetDoc.createDocumentFragment();
  if (typeof dirtyHtml !== "string" || !dirtyHtml.trim()) {
    return fragment;
  }

  const parser = new DOMParser();
  const parsedDoc = parser.parseFromString(dirtyHtml, "text/html");
  if (!parsedDoc?.body) {
    return fragment;
  }

  for (const child of parsedDoc.body.childNodes) {
    for (const cleanNode of sanitizeNodeInto(child, targetDoc)) {
      fragment.append(cleanNode);
    }
  }
  return fragment;
}

/**
 * Return a sanitized HTML string representation of `dirtyHtml`.
 *
 * @param {string} dirtyHtml
 * @returns {string}
 */
export function sanitizeHtml(dirtyHtml) {
  const wrapper = document.createElement("div");
  wrapper.append(sanitizeHtmlToFragment(dirtyHtml));
  return wrapper.innerHTML;
}

/**
 * Atomically replace `container`'s children with sanitized DOM nodes from `dirtyHtml`.
 *
 * @param {Element | null} container
 * @param {string} dirtyHtml
 */
export function setSafeHtml(container, dirtyHtml) {
  if (!container) {
    return;
  }
  const fragment = sanitizeHtmlToFragment(dirtyHtml);
  container.replaceChildren(fragment);
}
