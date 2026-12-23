// GENERATED from dc-runtime/src/*.ts — do not edit. Rebuild with `cd dc-runtime && bun run build`
// (bun is required). dc-runtime is an external repo; its location is not recorded in this repo,
// so confirm which checkout the build comes from before regenerating.
// EXCEPTION: the DCCourseLogic block between the __DC_COURSE_SHARED_START__/__END__ markers
// below is hand-maintained in this repo (the guides and test/harness.mjs both load it).
// A rebuild from dc-runtime would drop it — re-insert the marked block after regenerating.
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/react.ts
  function getReact() {
    const R = window.React;
    if (!R) throw new Error("dc-runtime: window.React is not available yet");
    return R;
  }
  function getReactDOM() {
    const RD = window.ReactDOM;
    if (!RD) throw new Error("dc-runtime: window.ReactDOM is not available yet");
    return RD;
  }
  var h = ((...args) => getReact().createElement(
    ...args
  ));

  // src/parse.ts
  function parseDcDocument(doc) {
    const dc = doc.querySelector("x-dc");
    if (!dc) return null;
    const scriptEl = doc.querySelector("script[data-dc-script]");
    const { props, preview } = parseDataProps(
      scriptEl?.getAttribute("data-props") ?? null
    );
    return {
      template: dc.innerHTML,
      js: scriptEl ? scriptEl.textContent || "" : "",
      props,
      preview
    };
  }
  function parseDcText(src) {
    const openMatch = /<x-dc(?:\s[^>]*)?>/.exec(src);
    if (!openMatch) return null;
    const close = src.lastIndexOf("</x-dc>");
    if (close === -1 || close < openMatch.index) return null;
    const template = src.slice(openMatch.index + openMatch[0].length, close);
    const doc = new DOMParser().parseFromString(src, "text/html");
    const scriptEl = doc.querySelector("script[data-dc-script]");
    const { props, preview } = parseDataProps(
      scriptEl?.getAttribute("data-props") ?? null
    );
    return {
      template,
      js: scriptEl ? scriptEl.textContent || "" : "",
      props,
      preview
    };
  }
  function parseDataProps(raw) {
    if (!raw) return { props: null, preview: null };
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { props: null, preview: null };
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { props: null, preview: null };
    }
    const obj = parsed;
    const preview = obj.$preview && typeof obj.$preview === "object" ? obj.$preview : null;
    const rest = {};
    for (const k of Object.keys(obj)) {
      if (k[0] !== "$") rest[k] = obj[k];
    }
    return { props: Object.keys(rest).length ? rest : null, preview };
  }
  function dcNameFromPath(pathname) {
    let p = pathname || "";
    try {
      p = decodeURIComponent(p);
    } catch {
    }
    const base = p.split("/").pop() || "Root";
    return base.replace(/\.dc\.html$/, "").replace(/\.html?$/, "") || "Root";
  }

  // src/boot.ts
  var BASE_CSS = `
    .sc-placeholder{background:color-mix(in srgb,currentColor 8%,transparent);
      border:1px solid color-mix(in srgb,currentColor 50%,transparent);
      border-radius:2px;box-sizing:border-box;overflow:hidden}
    @keyframes sc-shine{0%{background-position:100% 50%}100%{background-position:0% 50%}}
    html.sc-dc-streaming .sc-placeholder,
    html.sc-dc-streaming .sc-interp.sc-missing{position:relative;
      background:color-mix(in srgb,currentColor 5%,transparent);
      border-color:transparent}
    html.sc-dc-streaming .sc-placeholder::before,
    html.sc-dc-streaming .sc-interp.sc-missing::before{content:'';
      position:absolute;inset:0;pointer-events:none;
      background:linear-gradient(90deg,rgba(217,119,87,0) 25%,rgba(247,225,211,.95) 37%,rgba(217,119,87,0) 63%);
      background-size:400% 100%;animation:sc-shine 1.4s ease infinite}
    html.sc-dc-streaming .sc-placeholder:nth-child(n+9 of .sc-placeholder)::before,
    html.sc-dc-streaming .sc-interp.sc-missing:nth-child(n+9 of .sc-interp.sc-missing)::before{animation:none;
      background:color-mix(in srgb,currentColor 8%,transparent)}
    .sc-placeholder-error{padding:4px 8px;font:11px/1.4 ui-monospace,monospace;
      color:color-mix(in srgb,currentColor 70%,transparent);word-break:break-word}
    .sc-interp.sc-missing{display:inline-block;width:2em;height:1em;overflow:hidden;
      vertical-align:text-bottom;background:rgba(255,255,255,.3);border:1px solid rgba(0,0,0,.5);
      border-radius:2px;box-sizing:border-box;color:transparent;
      user-select:none}
    .sc-interp.sc-unresolved{font-family:ui-monospace,monospace;font-size:.85em;
      color:color-mix(in srgb,currentColor 50%,transparent);
      background:color-mix(in srgb,currentColor 10%,transparent);border-radius:3px;
      padding:0 3px}
    .sc-host.sc-has-error{position:relative}
    .sc-logic-error{position:absolute;top:8px;left:8px;z-index:2147483647;max-width:60ch;
      padding:6px 10px;background:#b00020;color:#fff;font:12px/1.4 ui-monospace,monospace;
      border-radius:4px;white-space:pre-wrap;pointer-events:none}
    /* Mirrors PRINT_BASELINE_CSS in apps/web deck-stage-export.ts \u2014 keep both
       in sync until dc-runtime regains a build step. */
    @media print {
      @page { margin: 0.5cm; }
      figure, table { break-inside: avoid; }
      #dc-root, #dc-root > .sc-host { height: auto; }
      *, *::before, *::after {
        print-color-adjust: exact; -webkit-print-color-adjust: exact;
        backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
        animation-delay: -99s !important; animation-duration: .001s !important;
        animation-iteration-count: 1 !important; animation-fill-mode: both !important;
        animation-play-state: running !important; transition-duration: 0s !important;
      }
    }
  `;
  var FULL_PAGE_CSS = "html,body{height:100%;margin:0}#dc-root,#dc-root>.sc-host{height:100%}";
  function rootNameForDocument(doc, loc) {
    let bootPath = loc.pathname || "";
    if (!/\.dc\.html?$/i.test(safeDecode(bootPath))) {
      try {
        bootPath = new URL(doc.baseURI || "/").pathname;
      } catch {
      }
    }
    return dcNameFromPath(bootPath);
  }
  function safeDecode(s) {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  }
  function boot(runtime, doc = document) {
    const parsed = parseDcDocument(doc);
    if (!parsed) return null;
    const React = getReact();
    const rootName = rootNameForDocument(doc, location);
    runtime.markFetched(rootName);
    runtime.setRootName(rootName);
    runtime.adoptParsed(rootName, parsed);
    if (!window.__resources) {
      fetch(location.href).then((res) => res.ok ? res.text() : "").then((t) => {
        const raw = t ? parseDcText(t) : null;
        if (raw?.template) runtime.updateHtml(rootName, raw.template);
      }).catch(() => {
      });
    }
    const dc = doc.querySelector("x-dc");
    const hostEl = doc.createElement("div");
    hostEl.id = "dc-root";
    dc.replaceWith(hostEl);
    if (!parsed.preview) {
      const s = doc.createElement("style");
      s.textContent = FULL_PAGE_CSS;
      doc.head.appendChild(s);
    }
    const Root = runtime.getDC(rootName);
    const entry = runtime.registry.get(rootName);
    function StandaloneRoot() {
      const [, setTick] = React.useState(0);
      React.useEffect(() => {
        const sub = () => setTick((n) => n + 1);
        entry.subs.add(sub);
        return () => {
          entry.subs.delete(sub);
        };
      }, []);
      const defaults = React.useMemo(() => {
        const d = {};
        for (const k in entry.propsMeta || {}) {
          const v = entry.propsMeta?.[k]?.default;
          if (v !== void 0) d[k] = v;
        }
        return d;
      }, [entry.propsMeta]);
      return h(Root, { ...defaults, ...entry.propOverrides || {} });
    }
    const ReactDOM = getReactDOM();
    if (ReactDOM.createRoot)
      ReactDOM.createRoot(hostEl).render(h(StandaloneRoot));
    else ReactDOM.render(h(StandaloneRoot), hostEl);
    return rootName;
  }

  // src/expr.ts
  var IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*/;
  var NUMBER_RE = /^-?\d+(\.\d+)?$/;
  function resolve(vals, src) {
    const expr = String(src).trim();
    if (!expr) return void 0;
    if (expr[0] === "(" && expr[expr.length - 1] === ")" && parensWrapWhole(expr)) {
      return resolve(vals, expr.slice(1, -1));
    }
    const eq = findTopLevelEquality(expr);
    if (eq) {
      const lv = resolve(vals, expr.slice(0, eq.index));
      const rv = resolve(vals, expr.slice(eq.index + eq.op.length));
      switch (eq.op) {
        case "===":
          return lv === rv;
        case "!==":
          return lv !== rv;
        case "==":
          return lv == rv;
        default:
          return lv != rv;
      }
    }
    if (expr[0] === "!") return !resolve(vals, expr.slice(1));
    if (expr === "true") return true;
    if (expr === "false") return false;
    if (expr === "null") return null;
    if (expr === "undefined") return void 0;
    if (NUMBER_RE.test(expr)) return Number(expr);
    if (expr.length >= 2 && (expr[0] === '"' || expr[0] === "'") && expr[expr.length - 1] === expr[0]) {
      return expr.slice(1, -1);
    }
    return resolvePath(vals, expr);
  }
  function parensWrapWhole(expr) {
    let depth = 0;
    for (let i = 0; i < expr.length - 1; i++) {
      if (expr[i] === "(") depth++;
      else if (expr[i] === ")") {
        depth--;
        if (depth === 0) return false;
      }
    }
    return true;
  }
  function findTopLevelEquality(expr) {
    let depth = 0;
    for (let i = 0; i < expr.length; i++) {
      const c = expr[i];
      if (c === "[" || c === "(") depth++;
      else if (c === "]" || c === ")") depth--;
      else if (depth === 0 && (c === "=" || c === "!") && expr[i + 1] === "=") {
        if (i > 0 && (expr[i - 1] === "=" || expr[i - 1] === "!")) continue;
        if (!expr.slice(0, i).trim()) continue;
        const op = expr[i + 2] === "=" ? c + "==" : c + "=";
        return { index: i, op };
      }
    }
    return null;
  }
  function resolvePath(vals, expr) {
    const head = expr.match(IDENT_RE);
    if (!head) return void 0;
    let cur = vals == null ? void 0 : vals[head[0]];
    let i = head[0].length;
    while (i < expr.length) {
      if (expr[i] === ".") {
        const m = expr.slice(i + 1).match(IDENT_RE) || expr.slice(i + 1).match(/^\d+/);
        if (!m) return void 0;
        cur = cur == null ? void 0 : cur[m[0]];
        i += 1 + m[0].length;
      } else if (expr[i] === "[") {
        let depth = 1;
        let j = i + 1;
        while (j < expr.length && depth > 0) {
          if (expr[j] === "[") depth++;
          else if (expr[j] === "]") {
            depth--;
            if (depth === 0) break;
          }
          j++;
        }
        if (depth !== 0) return void 0;
        const key = resolve(vals, expr.slice(i + 1, j));
        cur = cur == null ? void 0 : cur[key];
        i = j + 1;
      } else {
        return void 0;
      }
    }
    return cur;
  }

  // src/encode.ts
  var CAMEL_ATTR = "sc-camel-";
  var INLINE_TEXT_TAGS = new Set(
    "a abbr b bdi bdo br cite code del dfn em i ins kbd mark q s samp small span strike strong sub sup u var wbr".split(
      " "
    )
  );
  var RAW_WRAP = {
    select: "sc-raw-select",
    table: "sc-raw-table",
    tbody: "sc-raw-tbody",
    thead: "sc-raw-thead",
    tfoot: "sc-raw-tfoot",
    tr: "sc-raw-tr",
    td: "sc-raw-td",
    th: "sc-raw-th",
    caption: "sc-raw-caption"
  };
  var RAW_UNWRAP = Object.fromEntries(
    Object.entries(RAW_WRAP).map(([k, v]) => [v, k])
  );
  var EVENT_MAP = {
    onclick: "onClick",
    onchange: "onChange",
    oninput: "onInput",
    onsubmit: "onSubmit",
    onkeydown: "onKeyDown",
    onkeyup: "onKeyUp",
    onkeypress: "onKeyPress",
    onmousedown: "onMouseDown",
    onmouseup: "onMouseUp",
    onmouseenter: "onMouseEnter",
    onmouseleave: "onMouseLeave",
    onfocus: "onFocus",
    onblur: "onBlur",
    ondoubleclick: "onDoubleClick",
    oncontextmenu: "onContextMenu",
    onmousemove: "onMouseMove",
    onmouseover: "onMouseOver",
    onmouseout: "onMouseOut",
    onpointerdown: "onPointerDown",
    onpointerup: "onPointerUp",
    onpointermove: "onPointerMove",
    onpointerenter: "onPointerEnter",
    onpointerleave: "onPointerLeave",
    onpointercancel: "onPointerCancel",
    onpointerover: "onPointerOver",
    onpointerout: "onPointerOut",
    ongotpointercapture: "onGotPointerCapture",
    onlostpointercapture: "onLostPointerCapture",
    ontouchstart: "onTouchStart",
    ontouchend: "onTouchEnd",
    ontouchmove: "onTouchMove",
    ontouchcancel: "onTouchCancel",
    ondragstart: "onDragStart",
    ondragend: "onDragEnd",
    ondragenter: "onDragEnter",
    ondragleave: "onDragLeave",
    ondragover: "onDragOver",
    onanimationstart: "onAnimationStart",
    onanimationend: "onAnimationEnd",
    onanimationiteration: "onAnimationIteration",
    ontransitionend: "onTransitionEnd"
  };
  var ATTRS = `(?:[^>"']|"[^"]*"|'[^']*')*`;
  var IMPORT_SELF_CLOSE_RE = new RegExp(
    "<(x-import|dc-import)(" + ATTRS + ")/>",
    "gi"
  );
  var CAMEL_ATTR_RE = /(\s)([a-z]+[A-Z][A-Za-z0-9]*)(\s*=)/g;
  function encodeCamelAttrs(html) {
    return html.replace(
      CAMEL_ATTR_RE,
      (_, sp, name, eq) => sp + CAMEL_ATTR + name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) + eq
    );
  }
  function encodeCase(html) {
    html = html.replace(
      IMPORT_SELF_CLOSE_RE,
      (_, t, a) => "<" + t + a + "></" + t + ">"
    );
    html = html.replace(/<helmet(\s|>)/gi, "<sc-helmet$1");
    html = html.replace(/<\/helmet\s*>/gi, "</sc-helmet>");
    html = encodeCamelAttrs(html);
    for (const [real, alias] of Object.entries(RAW_WRAP)) {
      html = html.replace(
        new RegExp("(</?)" + real + "(?=[\\s>])", "gi"),
        "$1" + alias
      );
    }
    return html;
  }
  function kebabToCamel(s) {
    return s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  }
  function cssToObj(css) {
    const o = {};
    for (const decl of css.split(";")) {
      const i = decl.indexOf(":");
      if (i < 0) continue;
      const prop = decl.slice(0, i).trim();
      o[prop.startsWith("--") ? prop : kebabToCamel(prop)] = decl.slice(i + 1).trim();
    }
    return o;
  }
  function compileAttr(raw) {
    const whole = raw.match(/^\s*\{\{([\s\S]+?)\}\}\s*$/);
    if (whole) {
      const path = whole[1];
      return (vals) => resolve(vals, path);
    }
    if (raw.includes("{{")) {
      const parts = raw.split(/\{\{([\s\S]+?)\}\}/g);
      return (vals) => parts.map((s, i) => i & 1 ? resolve(vals, s) ?? "" : s).join("");
    }
    return () => raw;
  }

  // src/compile.ts
  function collectProps(node, kind, host) {
    const propGetters = [];
    const pseudoClasses = [];
    let hintSize = null;
    for (const { name, value } of [...node.attributes]) {
      if (name === "sc-name" || name === "data-dc-tpl") continue;
      let key = name;
      if (key.startsWith(CAMEL_ATTR))
        key = kebabToCamel(key.slice(CAMEL_ATTR.length));
      if (key === "hint-size") {
        hintSize = value;
        continue;
      }
      if (key.startsWith("style-")) {
        pseudoClasses.push(host.pseudoClass(key.slice(6), value));
        continue;
      }
      if (kind !== "dom") {
        if (key.includes("-") && !(kind === "x-import" && (key.startsWith("aria-") || key.startsWith("data-"))))
          key = kebabToCamel(key);
      } else {
        if (key === "class") key = "className";
        else if (key === "for") key = "htmlFor";
        else if (key.startsWith("on"))
          key = EVENT_MAP[key] || "on" + key[2].toUpperCase() + key.slice(3);
      }
      propGetters.push([key, compileAttr(value)]);
    }
    return { propGetters, pseudoClasses, hintSize };
  }
  var HOST_STYLE_PROPS = /* @__PURE__ */ new Set([
    "position",
    "left",
    "right",
    "top",
    "bottom",
    "inset",
    "width",
    "height",
    "z-index",
    "transform"
  ]);
  function hostPositionStyle(style) {
    const all = typeof style === "string" ? cssToObj(style) : style != null && typeof style === "object" ? style : null;
    if (!all) return void 0;
    const out = {};
    for (const [k, v] of Object.entries(all)) {
      const kebab = k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
      if (HOST_STYLE_PROPS.has(kebab)) out[k] = v;
    }
    return Object.keys(out).length ? out : void 0;
  }
  function compileTemplate(html, host) {
    const tpl = document.createElement("template");
    //! nosemgrep: direct-inner-html-assignment
    tpl.innerHTML = encodeCase(html);
    let tplN = 0;
    (function stamp(node) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        node.setAttribute("data-dc-tpl", String(tplN++));
      }
      for (const c of node.childNodes) stamp(c);
    })(tpl.content);
    const builders = walkChildren(tpl.content, host);
    const render = ((vals, ctx) => builders.map((b, i) => b(vals || {}, ctx, i)));
    render.__annotated = tpl.innerHTML;
    return render;
  }
  function walkChildren(node, host) {
    return [...node.childNodes].map((c) => walk(c, host)).filter((b) => b != null);
  }
  var SLIDE_ID_VALUE_RE = /^[0-9a-f]{8}$/;
  var DECK_CONTROL_FLOW_RE = /^(sc-if|sc-for|sc-else|dc-import|x-import)$/;
  var DECK_AUX_RE = /^(template|script|style|sc-helmet|helmet)$/;
  function isDeckMountTag(el) {
    if (el.localName === "deck-stage") return true;
    return el.localName === "x-import" && (el.getAttribute("component-from-global-scope") || "") === "deck-stage";
  }
  function walkDeckChildren(el, host) {
    const pairs = [...el.childNodes].map((c) => ({ c, b: walk(c, host) })).filter((p) => p.b !== null);
    const kids = pairs.map((p) => p.b);
    const seen = /* @__PURE__ */ new Set();
    const wsSeen = /* @__PURE__ */ new Map();
    const keys = [];
    const nextSlideId = new Array(pairs.length);
    {
      let upcoming = null;
      for (let j = pairs.length - 1; j >= 0; j--) {
        const n = pairs[j].c;
        if (n.nodeType === Node.ELEMENT_NODE) {
          const t = n.localName;
          upcoming = !DECK_AUX_RE.test(t) && !DECK_CONTROL_FLOW_RE.test(t) ? n.getAttribute("data-om-slide-id") : null;
        }
        nextSlideId[j] = upcoming;
      }
    }
    for (let j = 0; j < pairs.length; j++) {
      const { c } = pairs[j];
      if (c.nodeType === Node.TEXT_NODE) {
        if ((c.nodeValue ?? "").trim() === "") {
          const base = nextSlideId[j] ? "omid-ws:" + nextSlideId[j] : "omid-ws:aux";
          const n = wsSeen.get(base) ?? 0;
          wsSeen.set(base, n + 1);
          keys.push(n === 0 ? base : base + ":" + n);
          continue;
        }
        return { kids, keys: null };
      }
      if (c.nodeType !== Node.ELEMENT_NODE) {
        keys.push(j);
        continue;
      }
      const child = c;
      const tag = child.localName;
      if (DECK_AUX_RE.test(tag)) {
        keys.push(j);
        continue;
      }
      if (DECK_CONTROL_FLOW_RE.test(tag)) return { kids, keys: null };
      const v = child.getAttribute("data-om-slide-id");
      if (!v || !SLIDE_ID_VALUE_RE.test(v) || seen.has(v)) {
        return { kids, keys: null };
      }
      seen.add(v);
      keys.push("omid:" + v);
    }
    return { kids, keys };
  }
  function renderDeckKids(kids, kidKeys, vals, ctx) {
    return kids.map((b, j) => {
      const k = kidKeys ? kidKeys[j] : j;
      const out = b(vals, ctx, k);
      return kidKeys != null && typeof out === "string" ? h(getReact().Fragment, { key: k }, out) : out;
    });
  }
  function walk(node, host) {
    if (node.nodeType === Node.TEXT_NODE) return walkText(node);
    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    const el = node;
    const tag = el.tagName.toLowerCase();
    if (tag === "sc-for") return walkFor(el, host);
    if (tag === "sc-if") return walkIf(el, host);
    if (tag === "x-import") return walkXImport(el, host);
    if (tag === "sc-helmet") return host.helmet(el);
    if (tag === "dc-import") return walkComponent(el, host);
    return walkElement(el, host);
  }
  var warnedHoles = /* @__PURE__ */ new Set();
  function warnUnresolved(ctx, what) {
    const key = (ctx?.__name || "?") + "\0" + what;
    if (warnedHoles.has(key)) return;
    warnedHoles.add(key);
    console.warn("[dc-runtime] " + (ctx?.__name || "template") + ": " + what);
  }
  function walkText(node) {
    const txt = node.nodeValue ?? "";
    if (!txt.includes("{{")) {
      if (!txt.trim() && !txt.includes(" ")) return null;
      return () => txt;
    }
    const parts = txt.split(/\{\{([\s\S]+?)\}\}/g);
    return (vals, ctx, key) => h(
      getReact().Fragment,
      { key },
      ...parts.map((p, i) => {
        if (!(i & 1)) return p;
        const v = resolve(vals, p);
        if (v === void 0) {
          if (!ctx?.__streamingNow) {
            if (document.body?.hasAttribute("data-dc-editor-on")) {
              return h(
                "span",
                { key: i, className: "sc-interp sc-unresolved" },
                "{{ " + p.trim() + " }}"
              );
            }
            warnUnresolved(
              ctx,
              "{{ " + p.trim() + " }} never resolved \u2014 rendered as empty"
            );
            return null;
          }
          return h(
            "span",
            { key: i, className: "sc-interp sc-missing" },
            p.trim()
          );
        }
        if (getReact().isValidElement(v) || Array.isArray(v)) {
          return h(getReact().Fragment, { key: i }, v);
        }
        if (v === null || typeof v === "boolean") return null;
        return h("span", { key: i, className: "sc-interp" }, String(v));
      })
    );
  }
  function walkFor(el, host) {
    const listGet = compileAttr(el.getAttribute("list") || "");
    const asName = el.getAttribute("as") || "item";
    const hintN = parseInt(el.getAttribute("hint-placeholder-count") || "0", 10);
    const kids = walkChildren(el, host);
    const listSrc = el.getAttribute("list") || "";
    return (vals, ctx, key) => {
      let list = listGet(vals);
      if (!Array.isArray(list)) {
        if (!ctx?.__streamingNow) {
          if (list !== void 0 && list !== null) {
            warnUnresolved(
              ctx,
              'sc-for list="' + listSrc + '" is not an array (' + typeof list + ")"
            );
          }
          list = [];
        } else {
          list = hintN > 0 ? Array(hintN).fill(void 0) : [];
        }
      }
      return h(
        getReact().Fragment,
        { key },
        list.map((item, i) => {
          const sub = { ...vals, [asName]: item, $index: i };
          return h(
            getReact().Fragment,
            { key: i },
            kids.map((b, j) => b(sub, ctx, j))
          );
        })
      );
    };
  }
  function walkIf(el, host) {
    const valGet = compileAttr(el.getAttribute("value") || "");
    const hintRaw = el.getAttribute("hint-placeholder-val");
    const hintGet = hintRaw != null ? compileAttr(hintRaw) : null;
    const kids = walkChildren(el, host);
    return (vals, ctx, key) => {
      let v = valGet(vals);
      if (v === void 0 && hintGet && ctx?.__streamingNow) v = hintGet(vals);
      return v ? h(
        getReact().Fragment,
        { key },
        kids.map((b, j) => b(vals, ctx, j))
      ) : null;
    };
  }
  function walkComponent(el, host) {
    const name = el.getAttribute("name") || el.getAttribute("component") || "";
    el.removeAttribute("name");
    el.removeAttribute("component");
    const tplId = el.getAttribute("data-dc-tpl");
    const styleRaw = el.getAttribute("style");
    el.removeAttribute("style");
    const styleGet = styleRaw != null ? compileAttr(styleRaw) : null;
    const { propGetters, hintSize } = collectProps(el, "dc-import", host);
    const kids = walkChildren(el, host);
    return (vals, ctx, key) => {
      const props = {
        key,
        __hintSize: hintSize,
        __tplId: tplId,
        __hostStyle: styleGet ? hostPositionStyle(styleGet(vals)) : void 0
      };
      for (const [k, g] of propGetters) {
        const v = g(vals);
        if (k === "dcProps") {
          if (v && typeof v === "object") Object.assign(props, v);
          continue;
        }
        props[k] = v;
      }
      if (kids.length) props.children = kids.map((b, j) => b(vals, ctx, j));
      return h(host.component(name), props);
    };
  }
  function walkXImport(el, host) {
    const globalNameGet = compileAttr(
      el.getAttribute("component-from-global-scope") || ""
    );
    const exportNameGet = compileAttr(
      el.getAttribute("component") || el.getAttribute("name") || ""
    );
    const fromRaw = el.getAttribute("from") || (el.getAttribute("component-from-global-scope") ? "" : el.getAttribute("src") || el.getAttribute("import") || "");
    const urls = fromRaw.trim() ? fromRaw.trim().split(/\s+/) : [];
    const url = urls.length ? urls[urls.length - 1] : "";
    const kindOf = (u) => /\.(jsx|tsx)(\?|#|$)/i.test(u) ? "jsx" : "js";
    const tplId = el.getAttribute("data-dc-tpl");
    const styleRaw = el.getAttribute("style");
    el.removeAttribute("style");
    const styleGet = styleRaw != null ? compileAttr(styleRaw) : null;
    const wrap = tplId != null || styleGet != null;
    const { propGetters, hintSize } = collectProps(el, "x-import", host);
    const hasContent = el.children.length > 0 || !!(el.textContent || "").trim();
    const deckKeyed = hasContent && isDeckMountTag(el) ? walkDeckChildren(el, host) : null;
    const kids = deckKeyed ? deckKeyed.kids : hasContent ? walkChildren(el, host) : [];
    const kidKeys = deckKeyed?.keys ?? null;
    const urlBindable = fromRaw.includes("{{");
    if (urls.length && !urlBindable) {
      let prev;
      for (const u of urls) prev = host.loadExternal(kindOf(u), u, prev);
    }
    const evalName = (g, vals) => {
      const v = g(vals);
      const s = v == null ? "" : String(v);
      return s.includes("{{") ? "" : s;
    };
    return (vals, ctx, key) => {
      const globalName = evalName(globalNameGet, vals);
      const name = globalName || evalName(exportNameGet, vals);
      const C = !name || urlBindable ? null : globalName ? host.resolveExternalGlobal(url, globalName) : host.resolveExternal(url, name);
      const hostStyle = styleGet ? hostPositionStyle(styleGet(vals)) : void 0;
      const wrapper = wrap ? {
        key,
        className: "sc-host-x",
        "data-dc-tpl": tplId,
        style: hostStyle || { display: "contents" }
      } : null;
      if (!C) {
        const error = urlBindable ? "x-import `from` cannot contain {{ \u2026 }} \u2014 module URLs are resolved at parse time; use a literal URL" : host.resolveExternalError(url, name);
        const ph = host.placeholder({
          key: wrapper ? void 0 : key,
          name,
          hintSize,
          error
        });
        return wrapper ? h("div", wrapper, ph) : ph;
      }
      const props = wrapper ? {} : { key };
      let unresolvedHole = false;
      for (const [k, g] of propGetters) {
        if (k === "component" || k === "componentFromGlobalScope" || k === "from") {
          continue;
        }
        const v = g(vals);
        if (v === void 0) unresolvedHole = true;
        if (k === "dcProps") {
          if (v && typeof v === "object") Object.assign(props, v);
          continue;
        }
        props[k] = v;
      }
      if (unresolvedHole && ctx?.__htmlStreamingNow) {
        const ph = host.placeholder({
          key: wrapper ? void 0 : key,
          name,
          hintSize,
          error: null
        });
        return wrapper ? h("div", wrapper, ph) : ph;
      }
      if (kids.length) {
        props.children = renderDeckKids(kids, kidKeys, vals, ctx);
      }
      return wrapper ? h("div", wrapper, h(C, props)) : h(C, props);
    };
  }
  function contentKey(el) {
    const clone = el.cloneNode(true);
    for (const d of clone.querySelectorAll("*")) {
      while (d.attributes.length) d.removeAttribute(d.attributes[0].name);
    }
    const s = clone.innerHTML;
    let h2 = 5381;
    for (let i = 0; i < s.length; i++) h2 = (h2 << 5) + h2 + s.charCodeAt(i) | 0;
    return s.length + "." + (h2 >>> 0).toString(36);
  }
  var NEVER_CONTENT_KEYED = new Set(
    "script style textarea option title select canvas iframe video audio".split(
      " "
    )
  );
  var NOT_INLINE_SELECTOR = ":not(" + [...INLINE_TEXT_TAGS].join(",") + ")";
  function walkElement(el, host) {
    const realTag = RAW_UNWRAP[el.localName] || el.localName;
    const tplId = el.getAttribute("data-dc-tpl");
    const inlineOnly = el.childNodes.length > 0 && !NEVER_CONTENT_KEYED.has(realTag) && el.querySelector(NOT_INLINE_SELECTOR) === null;
    const keySuffix = inlineOnly ? "|" + contentKey(el) : "";
    const { propGetters, pseudoClasses } = collectProps(el, "dom", host);
    const deckKeyed = isDeckMountTag(el) ? walkDeckChildren(el, host) : null;
    const kids = deckKeyed ? deckKeyed.kids : walkChildren(el, host);
    const kidKeys = deckKeyed?.keys ?? null;
    return (vals, ctx, key) => {
      const props = {
        key: key + keySuffix,
        "data-dc-tpl": tplId
      };
      for (const [k, g] of propGetters) {
        let v = g(vals);
        if (k === "style" && typeof v === "string") v = cssToObj(v);
        if ((k === "value" || k === "checked") && v === void 0) {
          v = k === "checked" ? false : "";
        }
        props[k] = v;
      }
      if (pseudoClasses.length) {
        props.className = [props.className, ...pseudoClasses].filter(Boolean).join(" ");
      }
      return h(realTag, props, ...renderDeckKids(kids, kidKeys, vals, ctx));
    };
  }

  // src/logic.ts
  var StreamableLogic = class {
    constructor(props) {
      __publicField(this, "props");
      __publicField(this, "state", {});
      /** Back-pointer to the wrapper component, installed after construction. */
      __publicField(this, "__host");
      this.props = props || {};
    }
    setState(update, cb) {
      this.__host && this.__host.__setLogicState(update, cb);
    }
    forceUpdate() {
      this.__host && this.__host.forceUpdate();
    }
    componentDidMount() {
    }
    componentDidUpdate(_prevProps) {
    }
    componentWillUnmount() {
    }
    /** The flat object the template renders against (merged over props). */
    renderVals() {
      return {};
    }
  };
  // ── shared course-logic base ──────────────────────────────────────────────
  // The four guides repeat one skeleton — modal course map with focus trap,
  // week navigation, progress checklists, cable diagrams and the audio-clock
  // lookahead scheduler. This base carries it once; a guide overrides the
  // engine hooks (stopEngines, onRestart) and keeps only what is genuinely its
  // own. test/harness.mjs extracts the block between the markers below and
  // runs its tests against this exact code, so the copies cannot drift.
  /* __DC_COURSE_SHARED_START__ */
  function makeCourseLogicBase(DCLogic) {
    // ── course chrome: within-week progress, common-mistakes callouts ──
    // Templates and guide logic stay untouched: one page-level keydown listener
    // and one MutationObserver serve every course, painting small enhancements
    // after each render. Logic instances swap on hot reload, so both delegate
    // through the single `courseChrome.current` pointer.
    const COURSE_COMMON_MISTAKES = {
      'TR-06 Guide.dc.html': {
        'Week 1': [
          'Writing steps while the pattern is stopped — Step Record on the TR-06 wants Run engaged so you hear each placement as you tap it in.',
          'Blaming the wrong voice for a thin beat: the 606 “kick” is a synthesized tone, so Tune changes its pitch — a weird kick is often just detuned.',
          'Counting in eights — the TR-06 thinks in 16 steps. Beat 3 is step 9, not step 5; miscounting here puts the backbeat one step late.',
        ],
        'Week 2': [
          'Leaving every step at 100% probability and wondering why nothing changes — probability only speaks when some steps are below 100 and the rest stay certain.',
          'Tapping flam pairs without the sub-step button held — both hits must land inside the same sub-step or they become two plain steps.',
          'Holding Step Loop past its purpose — it repeats only the marked steps; release it to let the bar run past the loop again.',
        ],
        'Week 3': [
          'Drive can be switched on for each instrument. Start with one drum and compare at the same listening level.',
          'Assuming an Inst variation rewrites the whole kit — each one replaces a single voice’s circuit model; your pattern always survives the swap.',
          'Tuning BD or SD while the pattern runs — you chase the sweet spot forever. Write the pattern first, then edit sounds with the pattern stopped.',
        ],
        'Week 4': [
          'Clocking a TD-3 from the trigger row while it sits in the wrong sync mode — the box politely ignores every pulse until you tell it to follow them.',
          'Check the trigger output you patched. The dedicated instrument outputs follow their voices. AC has its own assignment.',
          'Tuning the 303 against a busy drum pattern — mute the drums first; chasing pitch against the beat makes every note feel sharp or flat.',
        ],
        'Week 5': [
          'Monitoring over USB while also listening to Mix In — you double-hear the drums, and the tiny latency fight makes the 303 feel permanently late.',
          'Recording Mix In without selecting the TR-06 as the computer’s USB audio input — silence here is a routing choice, not a fault.',
          'Assuming pattern changes follow each other — the 303 keeps its own bank; the pair only moves together when both are chained alike.',
        ],
      },
      'Behringer Setup Guide.dc.html': {
        'Week 1': [
          'Check the jack labels. The main mix, individual voice outputs and sync jacks serve different purposes. Turn levels down before patching.',
          'Select an unused pattern in PATTERN WRITE, press START and choose the voice before entering its steps.',
          'Chasing “no kick” with the master volume — each RD-6 voice has its own level; a voice at zero is silent no matter how loud the mix.',
        ],
        'Week 2': [
          'Fixing pitch with Tune before the notes exist — Tune shifts every note together. Write the line first, then tune the box to the track.',
          'Listen across the loop boundary. A slide on the final note can connect to the start of the next pattern.',
          'Expecting harder taps to play harder notes — accent is programmed per step and shaped by the Accent amount knob, not by velocity.',
        ],
        'Week 3': [
          'Leaving both boxes on INTERNAL — they drift apart within bars; one box must follow the other before any sync talk means anything.',
          'Match the TD-3-MO source and rate to the sender. Use TRIG for a compatible analog clock, MIDI for the MIDI input and USB for USB MIDI.',
          'Judging the MO filter with cutoff slammed shut and resonance high — the bass disappears by design; sweep the cutoff up before you evaluate.',
        ],
        'Week 4': [
          'Count a full phrase before switching patterns. Write the intended change above the bar where it belongs.',
          'Try one performance move at a time. Keep the kick steady while you change the bass filter.',
          'Rehearse the return from a breakdown. If you miss the cue, keep the current pattern going until the next downbeat.',
        ],
        'Week 5': [
          'Triggering a fill without the right modifier — an engaged fill can record over your pattern instead of playing on top of it.',
          'Chaining patterns that were never saved to their slots — chain mode reads bank order, and an empty slot becomes an unexpected silence.',
          'Check subdivisions as well as tempo. Listen for a consistent offbeat before adding shuffle.',
        ],
        'Week 6': [
          'Sending external clock while the RD-6 still runs INTERNAL — it silently ignores you and keeps its own time.',
          'Test Soft Attack on a non-accented TD-3-MO note. Compare it to an accent at the same pitch.',
          'Write down both group and pattern number. Check the A/B variation on the TD-3-MO before clearing any slot.',
        ],
        'Week 7': [
          'Blaming sync first — most “the boxes won’t talk” cases are one cable in the wrong port or both clocks set to INTERNAL.',
          'Check the target bank and the restore selection. Back up existing patterns before writing to occupied slots.',
          'Cutting power mid-restore — pattern writes finish fast, but a backup restore interrupted by power-down corrupts the bank.',
        ],
        'Week 8': [
          'Chaining eight identical bars — a song card with no variation reads as a mistake; change one voice per section.',
          'Never running the chain start to finish — test the full song before the gig, not during it.',
          'Trusting memory for bank numbers — write the bank on the card; every stage “where is it?” moment was preventable.',
        ],
        'Week 9': [
          'At sixteenth-note resolution in 4/4, steps 9–16 are beats three and four of the first bar. Bar two begins on step 17.',
          'Leaving accents and slides off the sheet — they carry the groove; a bare grid always plays stiff.',
          'Copying the whole sheet to the box at once — solo each voice and fix one row at a time, or errors hide behind each other.',
        ],
      },
      'DDJ-FLX4 Guide.dc.html': {
        'Week 1': [
          'A charge-only or hubbed USB-C cable — the FLX4 needs a data port on the computer itself; “controller dead” is usually the cable.',
          'Headphones playing the master while you hunt a deck — select channel cue, or a perfectly live deck sounds silent.',
          'Memorizing button names before the signal path — master/cue routing first, labels second; everything else hangs off that.',
        ],
        'Week 2': [
          'Chasing BPM forever with the fader — set tempo once, then fix phase with jog touches; moving both at once never converges.',
          'Mixing up jog top and rim — the top stops the track in Vinyl mode while the rim only bends pitch; swapping them stalls the deck.',
          'Trusting Sync to fix a bad mix — Sync matches tempo, not phrasing; beat one of both tracks still has to land together by ear.',
        ],
        'Week 3': [
          'Cutting EQ and riding the fader in the same transition — remove one band at a time or the handover sounds empty.',
          'Setting trim from the loudest track — quiet tracks stay buried; gain-stage each track against the same meter target.',
          'Defaulting to the crossfader because videos do — house and techno ride channel faders; the crossfader is a scratch tool.',
        ],
        'Week 4': [
          'Dropping hot cues off-phrase — a cue on beat three of a four-beat phrase feels wrong even at a locked BPM.',
          'Looping without an exit plan — decide “one more bar, then out” before you trigger the loop, or four bars becomes eight.',
          'Cuing from waveform peaks alone — grids lie on old pressings and live edits; trust the count, not the picture.',
        ],
        'Week 5': [
          'Washing both decks in FX at once — one effect belongs to one deck; covering both hides the handover completely.',
          'Bringing a track in with the filter fully open — enter filtered, then open as the outgoing track closes.',
          'Transitions longer than a phrase — two bars builds tension; four bars loses the floor.',
        ],
        'Week 6': [
          'Trusting key letters without listening — compatibility is a starting point; a clash at playing pitch still needs your ears.',
          'Making every mix “compatible” — tension is a tool; save the intentional clash for the peak moment.',
          'Matching keys while ignoring energy — compatible keys in the wrong energy order still clears the floor.',
        ],
        'Week 7': [
          'Recording with notifications and room bleed — the take captures everything; silence the room before you press record.',
          'Stopping the take after a mistake — record through it and edit later; a perfect first minute is not a set.',
          'Never listening back the same day — ears lie in the moment; the recording does not.',
        ],
        'Week 8': [
          'Normalizing a DJ mix to the ceiling — loudness comes from the arc of the set, not from a limiter crushing it.',
          'Exporting without a tracklist — write cue points as you go, or reconstructing the set becomes archaeology.',
          'Keeping one copy — the raw take and the polished export are different files; lose one, keep the other.',
        ],
        'Week 9': [
          'Moving fader and platter at the same speed — chirps want a fast fader and a slow platter; same-speed motion scrubs, it does not chirp.',
          'Practicing scratches at full tempo — learn the shape at 60% BPM, then let the speed come.',
          'A slow crossfader curve blurring every cut — set a sharp curve before blaming your hands.',
        ],
      },
      'Hybrid Live Set.dc.html': {
        'Week 1': [
          'Clock sent from two boxes at once — pick ONE master; two clocks make the slaved gear drift and double-trigger.',
          'Sharing an audio channel with the clock run — ground hum on the signal path reads as “bad sync” and sends you chasing ghosts.',
          'Testing only the running clock — DIN and USB start/stop messages differ between boxes; verify start, stop and continue, not just tempo.',
        ],
        'Week 2': [
          'Swapping roles mid-phrase — drummer and bass keep one job per section; change roles only on phrase boundaries.',
          'Rehearsing parts solo forever — the set fails at handovers; drill the last bar of A into the first bar of B.',
          'Both boxes at “about 126” — lock one clock and leave it; “about” is a tempo and a problem.',
        ],
        'Week 3': [
          'Two hands changing two things — one planned move per bar; the other hand keeps the groove alive.',
          'Hot cues fired from “where it sounds cool” — cue from the phrase start or the running pattern fights you.',
          'A four-bar loop repeated five times — twice is a feature; five times is a stall. Plan the exit before the loop.',
        ],
        'Week 4': [
          'A map with no fallback column — write what you play when the 303 misses its entry; “skip and return” is a plan, not a failure.',
          'Mapping more moves than hands — two planned moves per section beats six imagined ones.',
          'Rehearsing only the easy sections — run the full map top to bottom, mistakes included, before adding polish.',
        ],
        'Week 5': [
          'Skipping the soundcheck at show volume — room tone hides problems you heard perfectly at home.',
          'A resync you have never rehearsed — re-catching the slave is a move like any other; practise dropping it and recovering.',
          'Cable check by eye — wiggle every connector before doors; intermittents are invisible until they are not.',
        ],
        'Week 6': [
          'Playing house at techno energy — house wants swing and space; pushing the tempo only makes it nervous.',
          'Techno with a static 303 line — let the filter carry the phrase; a fixed cutoff reads as a loop, not a set.',
          'Muting everything at the switch into breaks — keep one voice alive through the transition or the floor loses the thread.',
        ],
      },
      'MPK Mini MK4 Guide.dc.html': {
        'Week 1': [
          'Use a USB data cable. A charge-only cable can light up the pads without sending MIDI.',
          'MIDI channel mismatch — the pads send on a channel your synth is not listening to; hits flash and stay silent.',
          'Every note at full velocity — the pads respond to touch; practise quiet notes deliberately or dynamics never arrive.',
        ],
        'Week 2': [
          'Check the active pad bank. The MPK mini IV has eight physical pads and two banks, A and B.',
          'Quantize as a crutch — fixing every hit flattens the feel; record unquantized first, then quantize only what actually drags.',
          'One-bar loops for an hour — copy bar 1 to bar 2 and change one voice; variation is the lesson, not more density.',
        ],
        'Week 3': [
          'Scale mode on the wrong root — C-major shapes over an F track read as wrong notes even with scale lock on.',
          'Chord mode before your fingers know the shape — practise the triad manually first, then let the pad hold it for you.',
          'Every chord the same length — two bars of one chord and one of another is where a progression starts.',
        ],
        'Week 4': [
          'Arp tempo from a wandering tap — sync the arpeggiator to the clock; tap tempo is for when no clock exists.',
          'Mapping knobs while the track plays — arm, map and test with the transport stopped, then judge the result in context.',
          'Every knob mapped to cutoff — give the second knob resonance, or the filter feels one-dimensional.',
        ],
        'Week 5': [
          'Arranging by length instead of layers — copy the four-bar idea and add one element per pass, not eight more bars.',
          'Deleting parts to make room — mute, do not delete; you will want the drums back in bar five.',
          'No record of the routing — screenshot the map before you unplug anything.',
        ],
        'Week 6': [
          'Changing style by adding gear — try the same eight pads slower with more swing before buying anything.',
          'Skipping the revisit — old projects at your new velocity settings feel broken; they are just being played differently now.',
          'Practising only what you can already play — one awkward chord per session beats an hour of favourites.',
        ],
      },
      'SampleCircuit Guide.dc.html': {
        'Week 1': [
          'Samples that never finish loading — check card format and file size before blaming the pads.',
          'Monitoring the Circuit on the channel you sample from — feedback hum prints into every “dirty sample” you make.',
          'Building before the tempo exists — set the session tempo first; time-stretch surprises show up later, not sooner.',
        ],
        'Week 2': [
          'Real-time recording with quantize off and shock at the result — record loose, quantize after, then undo the quantize on hats only.',
          'Step-entry at one velocity — step mode defaults every hit to the same strength; add accents or the pattern sits flat.',
          'Recording pass after pass without committing — the buffer keeps only the latest take; keep takes deliberately, not hopefully.',
        ],
        'Week 3': [
          'Slicing on decay tails instead of hits — slice at the transient or every slice plays late.',
          'Sixteen slices where eight carry the phrase — fewer, bigger slices play tighter than many tiny ones.',
          'Save a clean source before changing pitch. Check each slice starts on the intended hit after any timing change.',
        ],
        'Week 4': [
          'Motion-recording every parameter in one pass — record one knob’s motion per pass; layered motions fight each other.',
          'Turning a page-2 knob while watching page 1 — the motion lands on a parameter you are not looking at.',
          'Play the whole loop after recording a parameter change. Check how it sounds when it wraps to step one.',
        ],
        'Week 5': [
          'Write down the pattern order and repeats. Play the chain from the beginning before relying on it live.',
          'Song mode as a jail — keep one pattern unchained for the moment the room changes.',
          'On Model:Samples the chain is temporary. Keep a cue sheet so you can rebuild it after a bank change or power cycle.',
        ],
        'Week 6': [
          'Resampling with FX already printed — record dry and add FX on playback, or the take is stuck with them.',
          'Sampling the master with the metronome on — the click becomes part of your loop forever.',
          'Never committing — resampling is a decision: freeze the take and mute the sources.',
        ],
        'Week 7': [
          'Master FX as a mix fix — FX is performance, not repair; set levels first.',
          'Deleting a pattern to “mute” it — mute the track so the pattern survives for the recovery moment.',
          'One FX on for the whole set — save a slot for the last section only.',
        ],
        'Week 8': [
          'Check the file before closing the session. Export the pattern for a four-bar loop and keep your source sample separately.',
          'Skipping the reflection notes — write what you would cut before the memory of the gig fades.',
          'Deleting sessions to free space — back up first; the capstone is the portfolio.',
        ],
      },
    };
    const courseChrome = { current: null, paintedKey: '' };
    function courseIdForLocation(loc) {
      try {
        const base = decodeURIComponent(String(loc && loc.pathname || '').split('/').pop() || '');
        return COURSE_COMMON_MISTAKES[base] ? base : '';
      } catch (e) {
        return '';
      }
    }
    function courseChromeKeydown(event) {
      const inst = courseChrome.current;
      if (!inst || !inst.state || inst.state.dialogOpen) return;
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target || {};
      const tag = target.tagName;
      // Text-entry fields keep every key; checkboxes, buttons and links have no
      // native arrow behavior, so ← → still turn the page there.
      if (tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) return;
      if (tag === 'INPUT' && target.type !== 'checkbox' && target.type !== 'button') return;
      // Widget-owned arrow keys: the hybrid performance timeline and the sampler
      // waveform move their own playheads — leave those regions alone.
      if (typeof target.closest === 'function' &&
          (target.closest('[data-performance-timeline]') || target.closest('[data-sampler-waveform]') ||
           target.closest('[role="slider"],[role="grid"],[role="radiogroup"],audio,video'))) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); inst.goNext(); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); inst.goBack(); }
    }
    function courseChromePaint(inst) {
      const doc = typeof document !== 'undefined' ? document : null;
      if (!inst || !inst.STEPS || !inst.state || !doc || typeof doc.querySelector !== 'function') return;
      const step = inst.STEPS[inst.state.step];
      if (!step) return;
      const courseId = courseIdForLocation(typeof location !== 'undefined' ? location : null);
      const weekSteps = inst.STEPS.filter((s) => s.weekTag === step.weekTag);
      const weekPos = weekSteps.length > 1
        ? inst.STEPS.filter((s, i) => i <= inst.state.step && s.weekTag === step.weekTag).length
        : 0;
      const key = [courseId, inst.state.step, weekSteps.length, weekPos].join('|');
      // Fast path: scheduler ticks re-render constantly, and none of them change
      // what the chrome owns. Only re-paint when the step (or week) changed.
      if (courseChrome.paintedKey === key) return;
      // ── within-week progress next to the overall step counter ──
      const bar = doc.querySelector('header [role="progressbar"]');
      const row = bar && bar.parentElement ? bar.parentElement.firstElementChild : null;
      let painted = false;
      if (row) {
        let counter = null;
        for (const el of row.children) {
          // The template compiler wraps interpolated values in child elements,
          // so match on text, not on "has no children".
          if (/^Step \d+ of \d+/.test(el.textContent || '')) { counter = el; break; }
        }
        if (counter) {
          const suffix = weekSteps.length > 1
            ? { long: ` · ${weekPos} of ${weekSteps.length} this week`, short: ` · ${weekPos}/${weekSteps.length}` }
            : { long: '', short: '' };
          if (counter.__dcWeekNode && counter.__dcWeekNode.parentNode === counter) {
            if (counter.__dcWeekLong.textContent !== suffix.long) counter.__dcWeekLong.textContent = suffix.long;
            if (counter.__dcWeekShort.textContent !== suffix.short) counter.__dcWeekShort.textContent = suffix.short;
          } else if (suffix.long) {
            const wrap = doc.createElement('span');
            wrap.className = 'dc-week-suffix';
            counter.__dcWeekLong = doc.createElement('span');
            counter.__dcWeekLong.className = 'dc-week-long';
            counter.__dcWeekLong.textContent = suffix.long;
            counter.__dcWeekShort = doc.createElement('span');
            counter.__dcWeekShort.className = 'dc-week-short';
            counter.__dcWeekShort.textContent = suffix.short;
            wrap.append(counter.__dcWeekLong, counter.__dcWeekShort);
            counter.__dcWeekNode = wrap;
            counter.appendChild(wrap);
            // Keep the counter on one line so the flex header stays tidy on phones.
            if (!counter.style.whiteSpace) counter.style.whiteSpace = 'nowrap';
            if (!doc.getElementById('dc-week-suffix-style')) {
              const style = doc.createElement('style');
              style.id = 'dc-week-suffix-style';
              style.textContent = '.dc-week-suffix .dc-week-short{display:none;}' +
                '@media (max-width:640px){.dc-week-suffix .dc-week-long{display:none;}.dc-week-suffix .dc-week-short{display:inline;}}';
              doc.head.appendChild(style);
            }
          }
          painted = true;
        }
      }
      // ── per-week "common mistakes" callout at the foot of the step card ──
      // A restored-session notice can also be a card. Attach guidance to the
      // actual lesson, so dismissing the notice keeps the guidance visible.
      const card = Array.from(doc.querySelectorAll('main .card')).find(el => el.querySelector('h1, h2')) ||
        doc.querySelector('main .card');
      const mistakes = (COURSE_COMMON_MISTAKES[courseId] || {})[step.weekTag];
      const wantKey = mistakes ? courseId + '|' + step.weekTag : '';
      const box = card ? card.querySelector('.dc-common-mistakes') : null;
      if (!card || !mistakes) {
        if (box && box.__dcChrome) box.remove();
      } else if (!box || !box.__dcChrome || box.dataset.weekKey !== wantKey) {
        if (box) box.remove();
        const next = doc.createElement('div');
        next.__dcChrome = true;
        next.className = 'dc-common-mistakes';
        next.dataset.weekKey = wantKey;
        next.setAttribute('style', 'margin-top:var(--space-5);padding:var(--space-4);border:1px solid color-mix(in srgb, var(--color-accent) 30%, transparent);border-left:4px solid var(--color-accent);border-radius:var(--radius-md);background:var(--color-accent-100);display:flex;flex-direction:column;gap:8px;');
        const label = doc.createElement('div');
        label.setAttribute('style', 'font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--color-accent-700);');
        label.textContent = 'Common mistakes this week';
        const list = doc.createElement('ul');
        list.setAttribute('style', 'margin:0;padding-left:20px;display:flex;flex-direction:column;gap:5px;font-size:13.5px;line-height:1.5;');
        for (const text of mistakes) {
          const li = doc.createElement('li');
          li.textContent = text;
          list.appendChild(li);
        }
        next.append(label, list);
        card.appendChild(next);
      }
      const summary = doc.getElementById('course-check-summary');
      if (card && step.kind === 'complete') {
        const { checked, total, pending, optionalChecked, optionalTotal } = inst.checklistProgress();
        const section = doc.createElement('div');
        section.id = 'course-check-summary';
        const counts = doc.createElement('p');
        counts.textContent = checked + ' of ' + total + ' tasks checked' +
          (optionalTotal ? ' · Optional scratch drills ' + optionalChecked + ' of ' + optionalTotal : '');
        section.appendChild(counts);
        if (pending !== -1) {
          const button = doc.createElement('button');
          button.className = 'btn btn-primary';
          button.type = 'button';
          button.textContent = 'Continue with the first unchecked task';
          button.onclick = () => inst.goToStep(pending);
          section.appendChild(button);
        }
        if (summary) summary.remove();
        card.appendChild(section);
      } else if (summary) summary.remove();
      // ── one-time footer hint for the keyboard navigation ──
      const footer = doc.querySelector('footer');
      if (footer && !footer.__dcKeysHint) {
        footer.__dcKeysHint = true;
        const hint = doc.createElement('span');
        hint.className = 'dc-keys-hint';
        hint.setAttribute('style', 'font-size:11px;opacity:.55;align-self:center;order:1;');
        hint.textContent = 'Keyboard: ← → moves between steps';
        footer.insertBefore(hint, footer.lastElementChild);
      }
      if (painted) courseChrome.paintedKey = key;
    }
    function installCourseChrome(inst) {
      courseChrome.current = inst;
      const doc = typeof document !== 'undefined' ? document : null;
      // Browser-only: tests evaluate this block with stub window/document that
      // carry no listeners, and the suite asserts the exact listener set that
      // persistence attaches — so the chrome layer owns its hooks separately
      // and never touches componentWillUnmount's bookkeeping.
      if (!doc || typeof doc.addEventListener !== 'function') return;
      if (installCourseChrome.done) return;
      installCourseChrome.done = true;
      doc.addEventListener('keydown', courseChromeKeydown);
      if (doc.documentElement && typeof MutationObserver === 'function') {
        let queued = false;
        const observer = new MutationObserver(() => {
          if (queued) return;
          queued = true;
          Promise.resolve().then(() => {
            queued = false;
            courseChromePaint(courseChrome.current);
          });
        });
        observer.observe(doc.documentElement, { childList: true, subtree: true });
      }
      setTimeout(() => courseChromePaint(courseChrome.current), 60);
      setTimeout(() => courseChromePaint(courseChrome.current), 400);
    }
    return class DCCourseLogic extends DCLogic {
      // ── course-map dialog ──
      getDialogFocusables(dialog) {
        if (!dialog || typeof dialog.querySelectorAll !== "function") return [];
        return Array.from(dialog.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ));
      }
      restoreDialogFocus(target) {
        if (target && target.isConnected !== false && typeof target.focus === "function") target.focus();
      }
      openCourseMap() {
        this.dialogReturnFocus = typeof document === "undefined" ? null : document.activeElement;
        this.setState({ dialogOpen: true }, () => {
          if (typeof document === "undefined" || typeof document.querySelector !== "function") return;
          const dialog = document.querySelector('[data-course-map-dialog="true"]');
          const target = this.getDialogFocusables(dialog)[0] || dialog;
          if (target && typeof target.focus === "function") target.focus();
        });
      }
      closeCourseMap() {
        const target = this.dialogReturnFocus;
        this.dialogReturnFocus = null;
        this.setState({ dialogOpen: false }, () => this.restoreDialogFocus(target));
      }
      onCourseMapKeydown(e) {
        if (e.key === "Escape") {
          e.preventDefault();
          this.closeCourseMap();
          return;
        }
        if (e.key !== "Tab") return;
        const focusables = this.getDialogFocusables(e.currentTarget);
        if (!focusables.length) {
          e.preventDefault();
          if (e.currentTarget && typeof e.currentTarget.focus === "function") e.currentTarget.focus();
          return;
        }
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }

      // ── navigation ──
      // Hooks the guide overrides: silence whatever it plays when the reader
      // leaves a step or starts over.
      stopEngines() {
      }
      onRestart() {
      }
      goToStep(i) {
        this.stopEngines();
        const idx = Math.max(0, Math.min(this.STEPS.length - 1, i));
        const target = this.state.dialogOpen ? this.dialogReturnFocus : null;
        if (target) this.dialogReturnFocus = null;
        this.setState({ step: idx, dialogOpen: false }, () => this.restoreDialogFocus(target));
      }
      goNext() {
        this.goToStep(this.state.step + 1);
      }
      goBack() {
        this.goToStep(this.state.step - 1);
      }
      restart() {
        if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
          const imports = this.persistenceKey === '303-404/sample-circuit/v1' ? ' This also deletes all stored sampler imports and temporary bounces.' : '';
          if (!window.confirm('Reset this course and its saved progress?' + imports)) return;
        }
        this.stopEngines();
        this.onRestart();
        this.setState(this.initialState());
      }
      buildNavGroups() {
        const groups = [];
        this.STEPS.forEach((s, i) => {
          let g = groups.find((x) => x.label === s.weekTag);
          if (!g) {
            g = { label: s.weekTag, items: [] };
            groups.push(g);
          }
          g.items.push({
            title: s.navLabel || s.title,
            go: () => this.goToStep(i),
            rowStyle: `display:block;width:100%;text-align:left;padding:8px 10px;border-radius:var(--radius-sm);border:none;cursor:pointer;font:inherit;font-size:13px;background:${i === this.state.step ? 'var(--color-accent-100)' : 'transparent'};color:var(--color-text);`,
          });
        });
        return groups;
      }

      // ── checklist & cables ──
      optionalStep(step) {
        return this.persistenceKey === '303-404/ddj-flx4/v1' && step.weekTag === 'Week 9';
      }
      checklistProgress() {
        let checked = 0, total = 0, optionalChecked = 0, optionalTotal = 0, pending = -1;
        this.STEPS.forEach((step, index) => {
          const count = step.items?.length || 0;
          const done = (this.state.checks[step.id] || []).slice(0, count).filter(value => value === true).length;
          if (this.optionalStep(step)) { optionalChecked += done; optionalTotal += count; }
          else {
            checked += done; total += count;
            if (pending < 0 && done < count) pending = index;
          }
        });
        return { checked, total, pending, optionalChecked, optionalTotal };
      }
      toggleCheck(stepId, idx) {
        if (!this.state.checks[stepId]?.[idx]) globalThis.DCActivity?.mark();
        this.setState((s) => {
          const arr = (s.checks[stepId] || []).slice();
          arr[idx] = !arr[idx];
          return { checks: { ...s.checks, [stepId]: arr } };
        });
      }
      buildItems(step) {
        if (!step.items) return [];
        const checks = this.state.checks[step.id] || [];
        return step.items.map((it, i) => ({
          text: it.text,
          checked: !!checks[i],
          toggle: () => this.toggleCheck(step.id, i),
          textStyle: checks[i] ? 'text-decoration:line-through;opacity:.5;' : '',
          hasSub: !!(it.subitems && it.subitems.length),
          subitems: it.subitems || [],
        }));
      }
      buildKnobs(step) {
        if (!step.knobs) return [];
        return step.knobs.map((k) => ({ label: k.label, hourLabel: `${k.hour} o'clock`, rot: (k.hour % 12) * 30 }));
      }
      toggleCable(key) {
        this.setState((s) => ({ cableToggles: { ...s.cableToggles, [key]: !s.cableToggles[key] } }));
      }
      buildCables(step) {
        if (!step.cables) return [];
        return step.cables.map((d, i) => {
          const key = `${step.id}:${i}`;
          const connected = !!this.state.cableToggles[key];
          return { from: d.from, to: d.to, toggle: () => this.toggleCable(key), pressed: connected ? 'true' : 'false',
            dotColor: connected ? 'var(--color-accent-2-600)' : 'var(--color-neutral-400)',
            lineColor: connected ? 'var(--color-accent-2-600)' : 'var(--color-divider)',
            statusText: connected ? 'Connected' : 'Click to connect' };
        });
      }

      // ── persistence ──
      // Versioned, namespaced localStorage for serializable learner state.
      // Guides set `persistenceKey = '303-404/<module>/v1'` and call
      // `this.enablePersistence()` at the end of their constructor.
      // Only initialState() keys outside PERSIST_OMIT are stored — never
      // AudioContexts, nodes, timers, or playheads. Wrap-driven saves are
      // debounced and skipped when the snapshot is unchanged, so 25ms
      // scheduler ticks never touch storage.
      persistenceKey = null;
      persistenceVersion = 1;
      PERSIST_OMIT = new Set([
        'dialogOpen',
        'rd6Playing', 'rd6Col', 'rd6PlayKind', 'rd6PatIdx', 'td3Playing', 'td3Col',
        'sbPlaying', 'sbCol', 'dbPlaying', 'dbCol',
        'enginePlaying', 'colA', 'colB',
        'beatPlaying', 'beatCol', 'progPlaying', 'progBar',
        'arpPlaying', 'songPlaying', 'songBar', 'songCol',
        'recording', 'recordedSeconds', 'recordingReady',
        'padSel', 'lastNoteLabel',
        'playing', 'playCol', 'status', 'audioError', 'selectedSliceIndex', 'resumeAvailable',
      ]);
      storageAvailable() {
        try {
          if (typeof localStorage === 'undefined') return false;
          const k = '__dc_persist_probe__';
          localStorage.setItem(k, '1');
          localStorage.removeItem(k);
          return true;
        } catch (e) {
          return false;
        }
      }
      snapshotForPersist(source) {
        const s = source || this.state || {};
        const out = {};
        const omit = this.PERSIST_OMIT;
        const allowed = this.initialState ? this.initialState() : {};
        for (const k of Object.keys(allowed)) {
          if (!Object.prototype.hasOwnProperty.call(s, k)) continue;
          if (omit && omit.has(k)) continue;
          const v = s[k];
          if (typeof v === 'function') continue;
          try {
            out[k] = JSON.parse(JSON.stringify(v));
          } catch (e) {
            // Non-serializable value (node, buffer, timer) — never persist.
          }
        }
        return out;
      }
      progressWarning(message) {
        if (typeof document === 'undefined' || !document.body?.appendChild) return;
        const previous = document.getElementById('course-save-warning');
        if (previous) previous.remove();
        if (!message) return;
        const box = document.createElement('aside');
        box.id = 'course-save-warning';
        box.setAttribute('role', 'alert');
        box.style.cssText = 'position:sticky;top:0;z-index:100;background:#ffe5b4;color:#191919;padding:12px;line-height:1.5';
        box.textContent = message + ' ';
        const retry = document.createElement('button');
        retry.textContent = 'Retry save';
        retry.onclick = () => this.saveProgress(true);
        box.appendChild(retry);
        document.body.prepend(box);
      }
      saveProgress(automatic = false) {
        if (!this.persistenceKey) return;
        try {
          const state = this.snapshotForPersist(), snapshot = JSON.stringify(state);
          // A clean tab must never refresh the timestamp or overwrite a newer save on hide.
          if (snapshot === this.__lastSavedSnapshot && (automatic || this.__persistRaw !== null)) return true;
          const current = localStorage.getItem(this.persistenceKey);
          if (current !== this.__persistRaw || this.__unreadableSave) {
            this.progressWarning(this.__unreadableSave
              ? 'This course save is unreadable or uses a different version. Your changes are only in this tab.'
              : 'Another tab changed this course. Your edits are only in this tab. Copy any changes you need before reloading the newer save.');
            return false;
          }
          const raw = JSON.stringify({ version: this.persistenceVersion, savedAt: Date.now(), state });
          localStorage.setItem(this.persistenceKey, raw);
          this.__persistRaw = raw;
          this.__lastSavedSnapshot = snapshot;
          this.progressWarning('');
          return true;
        } catch (e) {
          this.progressWarning('Course progress could not be saved. Check browser storage or free some space, then retry.');
          return false;
        }
      }
      saveProgressSoon() {
        if (!this.persistenceKey) return;
        if (this.__persistTimer) clearTimeout(this.__persistTimer);
        this.__persistTimer = setTimeout(() => {
          this.__persistTimer = null;
          this.saveProgress(true);
        }, 250);
      }
      loadProgress() {
        if (!this.persistenceKey) return {};
        let raw = null;
        try {
          raw = localStorage.getItem(this.persistenceKey);
          this.__persistRaw = raw;
          this.__unreadableSave = raw !== null;
        } catch (e) {
          return {};
        }
        if (!raw) return {};
        let parsed = null;
        try {
          parsed = JSON.parse(raw);
        } catch (e) {
          return {};
        }
        if (!parsed || parsed.version !== this.persistenceVersion) return {};
        if (!parsed.state || typeof parsed.state !== 'object' || Array.isArray(parsed.state)) return {};
        this.__unreadableSave = false;
        let allowed = {};
        try {
          allowed = this.initialState ? this.initialState() : {};
        } catch (e) {
          allowed = {};
        }
        const out = {};
        for (const k of Object.keys(parsed.state)) {
          if (!Object.prototype.hasOwnProperty.call(allowed, k)) continue;
          if (this.PERSIST_OMIT && this.PERSIST_OMIT.has(k)) continue;
          out[k] = parsed.state[k];
        }
        if (Number.isFinite(out.step) && this.STEPS && this.STEPS.length) {
          out.step = Math.max(0, Math.min(this.STEPS.length - 1, Math.floor(out.step)));
        } else {
          delete out.step;
        }
        if (Object.prototype.hasOwnProperty.call(out, 'checks')) {
          const checks = {};
          if (out.checks && typeof out.checks === 'object' && !Array.isArray(out.checks)) {
            for (const step of this.STEPS || []) {
              for (const [key, count] of [[step.id, step.items?.length], [step.id + ':watch', step.watch?.length],
                  [step.id + ':milestone', step.milestone ? 1 : 0]]) {
                if (!count || !Object.prototype.hasOwnProperty.call(out.checks, key)) continue;
                const values = out.checks[key];
                if (Array.isArray(values)) checks[key] = values.slice(0, count).map(value => value === true);
              }
            }
          }
          out.checks = checks;
        }
        out.dialogOpen = false;
        return out;
      }
      clearProgress() {
        if (!this.persistenceKey) return;
        try {
          if (typeof localStorage !== 'undefined' && localStorage.getItem(this.persistenceKey) === this.__persistRaw) {
            localStorage.removeItem(this.persistenceKey);
            this.__persistRaw = null;
            this.__unreadableSave = false;
          }
        } catch (e) {
        }
      }
      clearResumeNotice() {
        this.setState({ resumeAvailable: false });
      }
      // The chrome layer (within-week progress, common-mistakes callouts,
      // arrow-key step navigation) is page-level and lives outside the
      // templates; wiring it here means every guide that persists progress
      // gets the chrome without touching its own file.
      enableCourseChrome() {
        installCourseChrome(this);
      }
      enablePersistence() {
        if (!this.persistenceKey) return;
        try {
          if (typeof localStorage !== 'undefined') {
            const raw = localStorage.getItem(this.persistenceKey);
            if (raw) {
              try {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.version === this.persistenceVersion && parsed.state) {
                  this.setState({ resumeAvailable: true });
                }
              } catch (e) {
              }
            }
          }
          const patch = this.loadProgress();
          if (patch && Object.keys(patch).length) {
            this.state = { ...this.state, ...patch };
          }
        } catch (e) {
        }
        if (this.__persistWrapped) return;
        this.__persistWrapped = true;
        const orig = this.setState.bind(this);
        this.__lastSavedSnapshot = this.__persistSnapshot = JSON.stringify(this.snapshotForPersist());
        this.setState = (patch, cb) => {
          orig(patch, () => {
            try {
              const next = JSON.stringify(this.snapshotForPersist());
              if (next !== this.__persistSnapshot) {
                this.__persistSnapshot = next;
                this.saveProgressSoon();
              }
            } catch (e) {
            }
            if (cb) cb();
          });
        };
        try {
          if (typeof window !== 'undefined' && window.addEventListener && !this.__persistHideHook) {
            this.__persistHideHook = () => {
              try {
                if (this.__persistTimer) {
                  clearTimeout(this.__persistTimer);
                  this.__persistTimer = null;
                }
                this.saveProgress(true);
              } catch (e) {
              }
            };
            window.addEventListener('pagehide', this.__persistHideHook);
            if (typeof document !== 'undefined' && document.addEventListener) {
              this.__persistVisHook = () => {
                if (document.hidden) this.saveProgress(true);
              };
              document.addEventListener('visibilitychange', this.__persistVisHook);
            }
          }
        } catch (e) {
        }
        this.enableCourseChrome();
      }
      // Flush and detach. The runtime swaps logic instances on hot reload and
      // unmounts on navigation; without this each old instance stayed reachable
      // from the window through its listeners, AudioContext and all.
      disablePersistence() {
        if (this.__persistTimer) {
          clearTimeout(this.__persistTimer);
          this.__persistTimer = null;
        }
        if (this.__persistWrapped) this.saveProgress(true);
        try {
          if (typeof window !== 'undefined' && window.removeEventListener && this.__persistHideHook) {
            window.removeEventListener('pagehide', this.__persistHideHook);
          }
          if (typeof document !== 'undefined' && document.removeEventListener && this.__persistVisHook) {
            document.removeEventListener('visibilitychange', this.__persistVisHook);
          }
        } catch (e) {
        }
        this.__persistHideHook = null;
        this.__persistVisHook = null;
      }
      componentWillUnmount() {
        this.disablePersistence();
        if (super.componentWillUnmount) super.componentWillUnmount();
      }

      // ── audio availability ──
      // Every engine guide builds its AudioContext through here, so a browser
      // without Web Audio (or one that refuses to construct a context) gets a
      // visible explanation instead of an uncaught TypeError on the Play click.
      AUDIO_UNAVAILABLE = 'This browser does not provide Web Audio, so the practice engines stay silent here. The written steps, checklists and paper grids still work.';
      createAudioContext() {
        const Ctor = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
        if (typeof Ctor !== 'function') {
          this.reportAudioUnavailable();
          return null;
        }
        try {
          return new Ctor();
        } catch (e) {
          this.reportAudioUnavailable();
          return null;
        }
      }
      resumeAudio(ctx) {
        if (!ctx || ctx.state !== 'suspended' || typeof ctx.resume !== 'function') return;
        try {
          const p = ctx.resume();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (e) {
        }
      }
      reportAudioUnavailable() {
        if (this.state && this.state.audioError) return;
        this.setState({ audioError: this.AUDIO_UNAVAILABLE });
      }

      // ── step scheduling ──
      // Every engine queues its audio ahead of time against the AudioContext clock
      // rather than firing each note from the timer callback. setInterval/setTimeout
      // drift by several ms a tick, and browsers clamp background-tab timers to ~1s;
      // either is plainly audible as a wobbling groove. Here the timer only decides
      // *when to look ahead* — each note's start time is computed exactly on the
      // audio clock.
      SCHED_TICK_MS = 25;
      // Queue only a little while the tab is visible, so edits to a playing pattern
      // are heard almost immediately...
      LOOKAHEAD_VISIBLE = 0.12;
      // ...and a lot while it's hidden, so ~1s timer clamping can't open a gap in
      // the audio. Nobody is editing a pattern they can't see.
      LOOKAHEAD_HIDDEN = 1.6;

      lookahead() {
        return document.hidden ? this.LOOKAHEAD_HIDDEN : this.LOOKAHEAD_VISIBLE;
      }

      // spec.onStep(col, time) schedules one step's audio at the exact AudioContext
      // time `time`, returning the source nodes it created (so a stop can silence
      // ones that haven't sounded yet), optional `meta` carried through to the
      // visual update, and optional `ring` — how long those nodes can sound, which
      // is not one figure: a hat dies in 50ms while a chord holds for a whole bar.
      // spec.stepDur(col) is the seconds until the next step; spec.nextCol(col)
      // advances it.
      startSequence(key, spec) {
        const ctx = this.audioCtx;
        this.sequences = this.sequences || {};
        const seq = { spec, col: spec.startCol || 0, nextTime: ctx.currentTime + 0.05,
          queue: [], pending: [], shown: null, timer: null };
        this.sequences[key] = seq;
        const tick = () => {
          const horizon = ctx.currentTime + this.lookahead();
          while (seq.nextTime < horizon) {
            const at = seq.nextTime;
            const r = spec.onStep(seq.col, at) || {};
            const ring = r.ring || 1;
            (r.nodes || []).forEach((node) => seq.pending.push({ node, time: at, ring }));
            seq.queue.push({ col: seq.col, time: at, meta: r.meta });
            seq.nextTime = at + spec.stepDur(seq.col);
            seq.col = spec.nextCol(seq.col);
          }
          this.drainSequence(seq);
          seq.timer = setTimeout(tick, this.SCHED_TICK_MS);
        };
        tick();
        return seq;
      }

      // Move the on-screen playhead to the step that is actually sounding now, not
      // the one most recently *scheduled* — those are up to a lookahead apart.
      // A pending voice is only dropped once its own ring has elapsed; a flat
      // cutoff would lose bar-long chords while they can still be silenced.
      drainSequence(seq) {
        const now = this.audioCtx.currentTime;
        let cur = null;
        while (seq.queue.length && seq.queue[0].time <= now) cur = seq.queue.shift();
        seq.pending = seq.pending.filter((p) => p.time + p.ring > now);
        if (cur && (!seq.shown || cur.col !== seq.shown.col || cur.meta !== seq.shown.meta)) {
          seq.shown = cur;
          seq.spec.onVisual(cur.col, cur.meta);
        }
      }

      // Silence everything the sequence booked: nodes still in the future never
      // sound, and ones already sounding are truncated a moment later — without
      // the second half, stopping mid-bar left a chord ringing on for seconds
      // after Stop. Returns the earliest still-unsounded slot so a phase jump
      // (seekSequence) can reuse it without disturbing the tempo grid.
      flushPending(seq, from) {
        let earliest = seq.nextTime;
        seq.pending.forEach((p) => {
          try {
            p.node.stop(p.time > from ? from : from + 0.06);
          } catch (e) {
          }
          if (p.time > from && p.time < earliest) earliest = p.time;
        });
        seq.pending = [];
        seq.queue = seq.queue.filter((q) => q.time <= from);
        return earliest;
      }

      stopSequence(key) {
        const seq = this.sequences && this.sequences[key];
        if (!seq) return;
        clearTimeout(seq.timer);
        if (this.audioCtx) this.flushPending(seq, this.audioCtx.currentTime);
        delete this.sequences[key];
      }
    };
  }
  /* __DC_COURSE_SHARED_END__ */
  function evalDcLogic(src) {
    //! nosemgrep: eval-and-function-constructor
    const fn = new Function(
      "DCLogic",
      "StreamableLogic",
      "React",
      "DCCourseLogic",
      src + '\n;return (typeof Component!=="undefined"&&Component)||undefined;'
    );
    // StreamableLogic is what guides receive as their DCLogic binding (there is no
    // separate DCLogic class in this bundle), so it is also the course base's parent.
    return fn(StreamableLogic, StreamableLogic, getReact(), makeCourseLogicBase(StreamableLogic));
  }

  // src/component.ts
  function shallowEqual(a, b) {
    if (!b) return false;
    const ak = Object.keys(a).filter((k) => k !== "children");
    const bk = Object.keys(b).filter((k) => k !== "children");
    if (ak.length !== bk.length) return false;
    for (const k of ak) if (a[k] !== b[k]) return false;
    return true;
  }
  function Placeholder({
    name,
    hintSize,
    streaming,
    error
  }) {
    const [w, hgt] = (hintSize || "100%,60px").split(",");
    return h(
      "div",
      {
        className: "sc-placeholder" + (streaming ? " sc-streaming" : ""),
        style: { width: w.trim(), height: hgt && hgt.trim() },
        title: name
      },
      error ? h(
        "div",
        { className: "sc-placeholder-error" },
        (name ? name + ": " : "") + error
      ) : null
    );
  }
  function hintToMin(hint) {
    if (!hint) return void 0;
    const [w, hgt] = hint.split(",");
    return { minWidth: w.trim(), minHeight: hgt && hgt.trim() };
  }
  function createComponentFactory(registry, ensureFetched) {
    const React = getReact();
    const AncestorContext = React.createContext([]);
    class StreamableComponent extends React.Component {
      constructor(props) {
        super(props);
        __publicField(this, "__name");
        __publicField(this, "__sub");
        __publicField(this, "__needsDidMount", false);
        /** Snapshot of the registry's streaming flags taken at render time —
         *  builders read it off the RenderCtx (this) to pick placeholder vs
         *  render-nothing for unresolved values. */
        __publicField(this, "__streamingNow", false);
        __publicField(this, "__htmlStreamingNow", false);
        /** When a construct throws, remember the (class, registry.ver, props)
         *  triple so render-time reconcile doesn't re-attempt it on every parent
         *  re-render. A registry bump (new class, template, external module
         *  resolving via bumpAll) changes `ver` and breaks the memo so an
         *  env-dependent constructor can self-heal. */
        __publicField(this, "__failedLogic", null);
        __publicField(this, "__failedUserProps", null);
        __publicField(this, "__failedVer", -1);
        /** Per-instance constructor error — kept here (not on the registry entry)
         *  so one instance's successful construct can't hide a sibling's failure,
         *  and a construct can never wipe an eval error `updateJs` recorded on
         *  `r.logicError`. */
        __publicField(this, "__ctorError", null);
        __publicField(this, "logic");
        this.__name = props.__name;
        this.state = { __v: 0, __err: null };
        this.__sub = () => {
          if (this.state.__err) this.setState({ __err: null });
          this.forceUpdate();
        };
        this.__makeLogic(registry.get(this.__name).Logic, null);
        ensureFetched(this.__name);
      }
      /** Error-boundary hook: a render crash anywhere in this DC's subtree
       *  (its own template, an x-import'd component, a child DC without its
       *  own deeper boundary) lands here instead of unmounting the page. */
      static getDerivedStateFromError(e) {
        return { __err: e instanceof Error && e.message ? e.message : String(e) };
      }
      componentDidCatch(e, info) {
        console.error(
          "[dc-runtime] render error in <" + this.__name + ">:",
          e,
          info?.componentStack || ""
        );
      }
      /** Instantiate the logic class (or the no-op base) and adopt `prevState`
       *  over its initial state — used both at mount and on hot-swap. */
      __makeLogic(Logic, prevState) {
        const L = Logic || StreamableLogic;
        try {
          this.logic = new L(this.__userProps());
          this.__failedLogic = null;
          this.__failedUserProps = null;
          this.__ctorError = null;
        } catch (e) {
          console.error(e);
          this.__failedLogic = Logic;
          this.__failedUserProps = this.__userProps();
          this.__failedVer = registry.get(this.__name).ver;
          this.__ctorError = this.__name + ": " + (e instanceof Error && e.message ? e.message : String(e));
          this.logic = new StreamableLogic(
            this.__userProps()
          );
        }
        this.logic.__host = this;
        if (prevState)
          this.logic.state = { ...this.logic.state || {}, ...prevState };
      }
      /** The props the author's logic + template see — internal __-prefixed
       *  wiring stripped. */
      __userProps() {
        const { __name, __hintSize, __tplId, __hostStyle, ...rest } = this.props;
        return rest;
      }
      __setLogicState(update, cb) {
        const prev = this.logic.state;
        const patch = typeof update === "function" ? update(prev) : update;
        this.logic.state = { ...prev, ...patch };
        this.setState((s) => ({ __v: s.__v + 1 }), cb);
      }
      /** Swap the logic instance when the registry's Logic class changed
       *  (streaming completion, hot reload). State carries over; didMount
       *  re-fires after the swap commits so refs exist. */
      __reconcileLogic() {
        const r = registry.get(this.__name);
        const Next = r.Logic;
        const Cur = this.logic.constructor;
        if (Next === Cur || !Next && Cur === StreamableLogic || Next === this.__failedLogic && r.ver === this.__failedVer && shallowEqual(this.__userProps(), this.__failedUserProps)) {
          return;
        }
        if (!this.__needsDidMount) {
          try {
            this.logic.componentWillUnmount();
          } catch (e) {
            console.error(e);
          }
        }
        this.__makeLogic(Next, this.logic.state);
        this.__needsDidMount = true;
      }
      componentDidMount() {
        registry.get(this.__name).subs.add(this.__sub);
        try {
          this.logic.componentDidMount();
        } catch (e) {
          console.error(e);
        }
      }
      componentDidUpdate(prevProps) {
        this.logic.props = this.__userProps();
        if (this.__needsDidMount) {
          if (this.state.__err || !registry.get(this.__name).tpl) return;
          this.__needsDidMount = false;
          try {
            this.logic.componentDidMount();
          } catch (e) {
            console.error(e);
          }
        } else {
          try {
            this.logic.componentDidUpdate(prevProps);
          } catch (e) {
            console.error(e);
          }
        }
      }
      componentWillUnmount() {
        registry.get(this.__name).subs.delete(this.__sub);
        if (!this.__needsDidMount) {
          try {
            this.logic.componentWillUnmount();
          } catch (e) {
            console.error(e);
          }
        }
      }
      render() {
        const r = registry.get(this.__name);
        const cls = "sc-host" + (r.htmlStreaming ? " sc-streaming-html" : "") + (r.jsStreaming ? " sc-streaming-js" : "");
        const hintStyle = r.htmlStreaming ? hintToMin(this.props.__hintSize) : void 0;
        const hostStyle = this.props.__hostStyle || hintStyle ? { ...hintStyle || {}, ...this.props.__hostStyle || {} } : void 0;
        const hostBase = {
          className: cls,
          style: hostStyle,
          "data-sc-name": this.__name,
          "data-dc-tpl": this.props.__tplId
        };
        const chain = Array.isArray(this.context) ? this.context : [];
        if (chain.includes(this.__name)) {
          const cycle = [
            ...chain.slice(chain.indexOf(this.__name)),
            this.__name
          ].join(" \u2192 ");
          return h(
            "div",
            { ...hostBase, className: cls + " sc-has-error" },
            h(Placeholder, {
              name: this.__name,
              hintSize: this.props.__hintSize,
              error: "circular import: " + cycle
            })
          );
        }
        if (this.state.__err) {
          return h(
            "div",
            { ...hostBase, className: cls + " sc-has-error" },
            h(
              "div",
              { className: "sc-logic-error", "data-omelette-chrome": "" },
              this.__name + ": " + this.state.__err
            ),
            h(Placeholder, {
              name: this.__name,
              hintSize: this.props.__hintSize,
              error: this.state.__err
            })
          );
        }
        this.__reconcileLogic();
        if (!r.tpl) {
          return h(
            "div",
            hostBase,
            h(Placeholder, { name: this.__name, hintSize: this.props.__hintSize })
          );
        }
        const userProps = this.__userProps();
        this.logic.props = userProps;
        let vals = userProps;
        let renderErr = r.logicError || this.__ctorError;
        try {
          vals = { ...userProps, ...this.logic.renderVals() || {} };
        } catch (e) {
          console.error(e);
          renderErr = this.__name + ".renderVals(): " + (e instanceof Error && e.message ? e.message : String(e));
        }
        this.__streamingNow = !!(r.htmlStreaming || r.jsStreaming);
        this.__htmlStreamingNow = !!r.htmlStreaming;
        return h(
          "div",
          { ...hostBase, className: cls + (renderErr ? " sc-has-error" : "") },
          renderErr && h(
            "div",
            { className: "sc-logic-error", "data-omelette-chrome": "" },
            renderErr
          ),
          h(
            AncestorContext.Provider,
            { value: [...chain, this.__name] },
            r.tpl(vals, this)
          )
        );
      }
    }
    __publicField(StreamableComponent, "contextType", AncestorContext);
    const named = /* @__PURE__ */ new Map();
    function getDC(name) {
      const hit = named.get(name);
      if (hit) return hit;
      function Dispatcher(p) {
        const [, setTick] = React.useState(0);
        React.useEffect(() => {
          const sub = () => setTick((n) => n + 1);
          registry.get(name).subs.add(sub);
          return () => {
            registry.get(name).subs.delete(sub);
          };
        }, []);
        ensureFetched(name);
        return h(StreamableComponent, { ...p, __name: name });
      }
      Dispatcher.displayName = name;
      named.set(name, Dispatcher);
      return Dispatcher;
    }
    return {
      getDC,
      StreamableComponent
    };
  }

  // src/bundled.ts
  function bundledBlob(url) {
    const blobs = window.__resourceBlobs;
    const b = blobs ? blobs[url.split("#")[0]] : void 0;
    return b instanceof Blob ? b : null;
  }

  // src/cdn.ts
  var REACT_URL = "./vendor/react.production.min.js";
  var REACT_SRI = "sha384-DGyLxAyjq0f9SPpVevD6IgztCFlnMF6oW/XQGmfe+IsZ8TqEiDrcHkMLKI6fiB/Z";
  var REACT_DOM_URL = "./vendor/react-dom.production.min.js";
  var REACT_DOM_SRI = "sha384-gTGxhz21lVGYNMcdJOyq01Edg0jhn/c22nsx0kyqP0TxaV5WVdsSH1fSDUf5YJj1";
  var BABEL_URL = "https://unpkg.com/@babel/standalone@7.29.0/babel.min.js";
  var BABEL_SRI = "sha384-m08KidiNqLdpJqLq95G/LEi8Qvjl/xUYll3QILypMoQ65QorJ9Lvtp2RXYGBFj1y";
  function cdnScriptFor(url, sri) {
    const res = window.__resources;
    const v = res ? res[url] : void 0;
    return typeof v === "string" && v ? { src: v } : { src: url, integrity: sri };
  }

  // src/external.ts
  var isCustomElementName = (n) => !n.includes(".") && n.includes("-");
  function isRenderableType(g) {
    if (typeof g === "function") return !isElementClass(g);
    return typeof g === "object" && g !== null && typeof g.$$typeof === "symbol";
  }
  function resolveDottedPath(root, name) {
    let cur = root;
    for (const seg of name.split(".")) {
      if (cur == null) return void 0;
      cur = cur[seg];
    }
    return cur;
  }
  var GLOBAL_POLL_INTERVAL_MS = 50;
  var GLOBAL_POLL_TIMEOUT_MS = 3e4;
  function createExternalModules(onResolved) {
    const cache = /* @__PURE__ */ new Map();
    let babelLoading = null;
    const reportedMissing = /* @__PURE__ */ new Map();
    const polling = /* @__PURE__ */ new Set();
    function ensureBabel() {
      if (window.Babel) return Promise.resolve();
      if (babelLoading) return babelLoading;
      const babel = cdnScriptFor(BABEL_URL, BABEL_SRI);
      babelLoading = new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = babel.src;
        if (babel.integrity) {
          s.integrity = babel.integrity;
          s.crossOrigin = "anonymous";
        }
        s.onload = () => res();
        s.onerror = rej;
        document.head.appendChild(s);
      });
      return babelLoading;
    }
    const pending = /* @__PURE__ */ new Map();
    function load(kind, url, after) {
      const existing = pending.get(url);
      if (existing) return existing;
      cache.set(url, null);
      console.info("[dc-runtime] x-import: loading", url, "(" + kind + ")");
      const ready = Promise.all([
        kind === "jsx" ? ensureBabel() : Promise.resolve(),
        after ?? Promise.resolve()
      ]);
      const p = ready.then(() => {
        const pre = bundledBlob(url);
        if (pre) return pre.text();
        return fetch(url).then((r) => {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.text();
        });
      }).then((src) => {
        const code = kind === "jsx" ? window.Babel.transform(src, {
          filename: url,
          presets: ["react", "typescript"]
        }).code : src;
        const module = { exports: {} };
        const before = new Set(Object.keys(window));
        //! nosemgrep: eval-and-function-constructor
        new Function("React", "module", "exports", "require", code)(
          getReact(),
          module,
          module.exports,
          () => ({})
        );
        const globals = {};
        for (const k of Object.keys(window)) {
          if (!before.has(k) && typeof window[k] === "function") {
            globals[k] = window[k];
          }
        }
        cache.set(url, { mod: module.exports, globals });
        console.info(
          "[dc-runtime] x-import: loaded",
          url,
          "\u2014 exports:",
          Object.keys(module.exports),
          "window globals:",
          Object.keys(globals)
        );
        onResolved();
      }).catch((e) => {
        cache.set(url, {
          mod: {},
          globals: {},
          error: "failed to load: " + (e instanceof Error && e.message ? e.message : String(e))
        });
        console.error(
          "[dc-runtime] x-import: FAILED to load",
          url,
          "(" + kind + ")",
          e
        );
        onResolved();
      });
      pending.set(url, p);
      return p;
    }
    function resolve2(url, name) {
      const entry = cache.get(url);
      if (!entry) return null;
      const { mod, globals } = entry;
      const C = mod && mod[name] || globals && globals[name] || typeof window !== "undefined" && window[name] || mod && mod.default;
      if (typeof C === "function") return C;
      const key = url + "\0" + name;
      if (!reportedMissing.has(key)) {
        reportedMissing.set(
          key,
          entry.error || 'no export named "' + name + '" (has: ' + Object.keys(mod).join(", ") + ")"
        );
        console.error(
          "[dc-runtime] x-import: module",
          url,
          "loaded but has no component named",
          JSON.stringify(name),
          "\u2014 available exports:",
          Object.keys(mod),
          "window globals:",
          Object.keys(globals),
          ". The module must `module.exports = {" + name + "}` or set `window." + name + "`."
        );
      }
      return null;
    }
    function waitForGlobal(name) {
      if (polling.has(name)) return;
      polling.add(name);
      const started = Date.now();
      const isCE = isCustomElementName(name);
      const tick = () => {
        const found = isCE ? customElements.get(name) : isRenderableType(resolveDottedPath(window, name));
        if (found) {
          polling.delete(name);
          onResolved();
          return;
        }
        if (Date.now() - started >= GLOBAL_POLL_TIMEOUT_MS) {
          // Release the name as well as giving up, or the polling.has() guard above
          // would shadow every future resolveGlobal() for it — a global appearing
          // just past the timeout could never be picked up without a reload.
          polling.delete(name);
          console.warn(
            "[dc-runtime] x-import: global",
            JSON.stringify(name),
            "never appeared on window after " + GLOBAL_POLL_TIMEOUT_MS + "ms"
          );
          return;
        }
        setTimeout(tick, GLOBAL_POLL_INTERVAL_MS);
      };
      setTimeout(tick, GLOBAL_POLL_INTERVAL_MS);
    }
    function resolveGlobal(url, name) {
      const isCE = isCustomElementName(name);
      if (!url) {
        if (isCE) {
          if (customElements.get(name)) return name;
          waitForGlobal(name);
          return null;
        }
        const g2 = resolveDottedPath(window, name);
        if (isRenderableType(g2)) return g2;
        waitForGlobal(name);
        return null;
      }
      const entry = cache.get(url);
      if (!entry) return null;
      if (isCE && customElements.get(name)) return name;
      const g = entry.globals[name] ?? resolveDottedPath(window, name);
      if (isRenderableType(g)) return g;
      if (name.includes(".")) return null;
      const key = url + "\0global\0" + name;
      if (!reportedMissing.has(key)) {
        reportedMissing.set(key, null);
        if (isCE && !customElements.get(name)) {
          console.warn(
            "[dc-runtime] x-import:",
            url,
            "loaded but no custom element",
            JSON.stringify(name),
            "is registered and window." + name + " is not a function \u2014 rendering <" + name + "> as an unknown element."
          );
        }
      }
      return name;
    }
    function getError(url, name) {
      const entry = cache.get(url);
      if (entry?.error) return entry.error;
      return reportedMissing.get(url + "\0" + name) || null;
    }
    return { load, resolve: resolve2, resolveGlobal, getError };
  }
  function isElementClass(g) {
    try {
      return typeof g === "function" && typeof HTMLElement !== "undefined" && g.prototype instanceof HTMLElement;
    } catch {
      return false;
    }
  }

  // src/atomics.ts
  var ATOMIC_CSS = (
    // layout
    ".fx{display:flex}.col{display:flex;flex-direction:column}.grid{display:grid}.ac{align-items:center}.jc{justify-content:center}.jb{justify-content:space-between}.f1{flex:1}.noshrink{flex-shrink:0}.wrap{flex-wrap:wrap}.fw5{font-weight:500}.fw6{font-weight:600}.fw7{font-weight:700}.fw8{font-weight:800}.fs11{font-size:11px}.fs12{font-size:12px}.fs13{font-size:13px}.fs14{font-size:14px}.fs15{font-size:15px}.fs16{font-size:16px}.fs20{font-size:20px}.fs22{font-size:22px}.upper{text-transform:uppercase}.tc{text-align:center}.nowrap{white-space:nowrap}.gap8{gap:8px}.gap10{gap:10px}.gap12{gap:12px}.gap16{gap:16px}.gap24{gap:24px}.m0{margin:0}.mt8{margin-top:8px}.mt12{margin-top:12px}.mt16{margin-top:16px}.mb8{margin-bottom:8px}.mb12{margin-bottom:12px}.mb16{margin-bottom:16px}.posrel{position:relative}.posabs{position:absolute}.round{border-radius:50%}.ohide{overflow:hidden}.bbox{box-sizing:border-box}.pointer{cursor:pointer}.w100{width:100%}.b0{border:none}"
  );

  // src/helmet.ts
  var DESIGN_DOC_MODE_RE = /<meta\b[^>]*\bname\s*=\s*["']design_doc_mode["'][^>]*\b(?:content|value)\s*=\s*["'](\w+)["']/i;
  var CANVAS_BG_LIGHT = "#f0eee6";
  var CANVAS_BG_DARK = "#2e2c26";
  function createHelmetManager(doc, isStreaming) {
    const mounted = /* @__PURE__ */ new Set();
    const live = /* @__PURE__ */ new Map();
    let designDocMode = null;
    let canvasStyleEl = null;
    let appTheme = "light";
    try {
      const ds = doc.documentElement.dataset.theme;
      appTheme = ds === "dark" || ds === "light" ? ds : new URLSearchParams(doc.defaultView?.location.search ?? "").get(
        "theme"
      ) === "dark" ? "dark" : "light";
    } catch {
    }
    function applyCanvasBg() {
      if (!canvasStyleEl) return;
      const bg = appTheme === "dark" ? CANVAS_BG_DARK : CANVAS_BG_LIGHT;
      canvasStyleEl.textContent = `html,body{background:${bg}}#dc-root>.sc-host{position:relative}`;
    }
    function postDesignMode(mode) {
      if (window.parent === window) return;
      try {
        window.parent.postMessage({ type: "__dc_design_mode", mode }, "*");
      } catch {
      }
    }
    function setDesignDocMode(mode) {
      if (mode === designDocMode) return;
      designDocMode = mode;
      postDesignMode(mode);
      if (mode === "canvas") {
        doc.documentElement.setAttribute("data-dc-canvas", "");
        canvasStyleEl = doc.createElement("style");
        canvasStyleEl.setAttribute("data-dc-canvas", "");
        applyCanvasBg();
        doc.head.appendChild(canvasStyleEl);
      } else {
        doc.documentElement.removeAttribute("data-dc-canvas");
        canvasStyleEl?.remove();
        canvasStyleEl = null;
      }
    }
    window.addEventListener("message", (e) => {
      // The theme/probe protocol is with the embedding parent and nothing else.
      // The payloads carry no secrets (a theme name, a mode echo), but there is no
      // reason for any other window to drive them; when not embedded at all, a
      // self-addressed message changes nothing anyway.
      if (window.parent !== window && e.source !== window.parent) return;
      const type = e.data && e.data.type;
      if (type === "__dc_theme") {
        const t = e.data.theme;
        if (t === "light" || t === "dark") {
          appTheme = t;
          applyCanvasBg();
        }
        return;
      }
      if (!designDocMode || type !== "__dc_probe") return;
      postDesignMode(designDocMode);
    });
    function compile(node) {
      const raw = [...node.children];
      const helmetClosed = node.nextSibling != null || node.parentNode?.nextSibling != null;
      if (node.hasAttribute("data-dc-atomics") && !mounted.has("__dc-atomics")) {
        mounted.add("__dc-atomics");
        const el = doc.createElement("style");
        el.id = "__dc-atomics";
        el.textContent = ATOMIC_CSS;
        doc.head.appendChild(el);
      }
      return (_vals, ctx) => {
        const name = ctx && ctx.__name || "";
        const streaming = !!(name && isStreaming(name));
        for (let i = 0; i < raw.length; i++) {
          const child = raw[i];
          const tag = child.tagName;
          const mayBePartial = streaming && !helmetClosed && i === raw.length - 1;
          if (tag === "SCRIPT") {
            if (mayBePartial) continue;
            const key = "SCRIPT|" + (child.getAttribute("src") || child.textContent || "");
            if (mounted.has(key)) continue;
            mounted.add(key);
            const el = doc.createElement("script");
            for (const { name: an, value } of [...child.attributes])
              el.setAttribute(an, value);
            if (child.textContent) el.textContent = child.textContent;
            doc.head.appendChild(el);
          } else if (tag === "LINK" || tag === "META") {
            if (mayBePartial) continue;
            const key = tag + "|" + (child.getAttribute("href") || child.getAttribute("src") || child.outerHTML);
            if (mounted.has(key)) continue;
            mounted.add(key);
            if (tag === "LINK") {
              const rel = (child.getAttribute("rel") || "").toLowerCase().split(/\s+/);
              const href = (child.getAttribute("href") || "").trim();
              const res = window.__resources;
              const pre = res && rel.includes("stylesheet") && !rel.includes("alternate") ? res[href] : void 0;
              const blob = typeof pre === "string" && pre ? bundledBlob(pre) : null;
              if (blob) {
                const el = doc.createElement("style");
                if (child.hasAttribute("disabled")) {
                  el.setAttribute("media", "not all");
                } else if (child.getAttribute("media")) {
                  el.setAttribute("media", child.getAttribute("media"));
                }
                if (child.getAttribute("title"))
                  el.setAttribute("title", child.getAttribute("title"));
                void blob.text().then((css) => {
                  el.textContent = css;
                });
                doc.head.appendChild(el);
                continue;
              }
            }
            doc.head.appendChild(child.cloneNode(true));
          } else {
            const key = name + "|" + i;
            let el = live.get(key);
            if (!el || el.tagName !== tag) {
              if (el) el.remove();
              el = doc.createElement(tag.toLowerCase());
              live.set(key, el);
              doc.head.appendChild(el);
            }
            for (const { name: an, value } of [...child.attributes]) {
              if (el.getAttribute(an) !== value) el.setAttribute(an, value);
            }
            if (el.textContent !== child.textContent)
              el.textContent = child.textContent;
          }
        }
        return null;
      };
    }
    return { compile, setDesignDocMode };
  }

  // src/pseudo.ts
  function scanUnquotedUrl(css, i) {
    if (css[i] !== "u" && css[i] !== "U" || css.slice(i, i + 4).toLowerCase() !== "url(" || /[a-z0-9_-]/i.test(css[i - 1] ?? "")) {
      return -1;
    }
    let j = i + 4;
    while (j < css.length && /\s/.test(css[j])) j++;
    if (css[j] === '"' || css[j] === "'") return -1;
    while (j < css.length && css[j] !== ")") {
      if (css[j] === "\\") j++;
      j++;
    }
    return j < css.length ? j + 1 : css.length;
  }
  function stripComments(css) {
    let out = "";
    let quote = "";
    for (let i = 0; i < css.length; i++) {
      const c = css[i];
      if (quote) {
        if (c === "\\") {
          out += c + (css[i + 1] ?? "");
          i++;
          continue;
        }
        if (c === quote) quote = "";
        out += c;
      } else if (c === "'" || c === '"') {
        quote = c;
        out += c;
      } else if (c === "/" && css[i + 1] === "*") {
        const end = css.indexOf("*/", i + 2);
        i = end === -1 ? css.length : end + 1;
        out += " ";
      } else {
        const end = scanUnquotedUrl(css, i);
        if (end === -1) out += c;
        else {
          out += css.slice(i, end);
          i = end - 1;
        }
      }
    }
    return out;
  }
  function importantify(css) {
    css = stripComments(css);
    const decls = [];
    let start = 0;
    let depth = 0;
    let quote = "";
    for (let i = 0; i < css.length; i++) {
      const c = css[i];
      if (quote) {
        if (c === "\\") i++;
        else if (c === quote) quote = "";
      } else if (c === "'" || c === '"') quote = c;
      else if (c === "(") depth++;
      else if (c === ")") depth = Math.max(0, depth - 1);
      else if (c === ";" && depth === 0) {
        decls.push(css.slice(start, i));
        start = i + 1;
      } else {
        const end = scanUnquotedUrl(css, i);
        if (end !== -1) i = end - 1;
      }
    }
    decls.push(css.slice(start));
    return decls.map((d) => d.trim()).filter(Boolean).map((d) => /!\s*important$/i.test(d) ? d : d + " !important").join(";");
  }
  function createPseudoSheet(doc) {
    let el = null;
    const cache = /* @__PURE__ */ new Map();
    let n = 0;
    return (pseudo, css) => {
      const k = pseudo + "|" + css;
      const hit = cache.get(k);
      if (hit) return hit;
      if (!el) {
        el = doc.createElement("style");
        doc.head.appendChild(el);
      }
      const cls = "scp" + (n++).toString(36);
      const isPseudoElement = pseudo === "before" || pseudo === "after";
      const sel = isPseudoElement ? "." + cls + "::" + pseudo : "." + cls + ":" + pseudo;
      el.sheet.insertRule(
        sel + "{" + (isPseudoElement ? css : importantify(css)) + "}",
        el.sheet.cssRules.length
      );
      cache.set(k, cls);
      return cls;
    };
  }

  // src/registry.ts
  function createRegistry() {
    const entries = /* @__PURE__ */ Object.create(null);
    function get(name) {
      return entries[name] || (entries[name] = {
        html: "",
        tpl: null,
        Logic: null,
        jsStreaming: false,
        htmlStreaming: false,
        ver: 0,
        subs: /* @__PURE__ */ new Set(),
        fetched: false
      });
    }
    function bump(name) {
      const r = get(name);
      r.ver++;
      for (const fn of r.subs) fn();
    }
    return {
      entries,
      get,
      bump,
      bumpAll() {
        for (const n in entries) bump(n);
      }
    };
  }

  // src/runtime.ts
  var COMPONENT_DIR = ".";
  function createRuntime(doc = document) {
    const registry = createRegistry();
    const pseudoClass = createPseudoSheet(doc);
    const helmet = createHelmetManager(
      doc,
      (name) => registry.get(name).htmlStreaming
    );
    const external = createExternalModules(() => registry.bumpAll());
    const factory = createComponentFactory(registry, ensureFetched);
    const host = {
      component: (name) => factory.getDC(name),
      placeholder: (props) => h(Placeholder, props),
      helmet: (node) => helmet.compile(node),
      loadExternal: (kind, url, after) => external.load(kind, url, after),
      resolveExternal: (url, name) => external.resolve(url, name),
      resolveExternalGlobal: (url, name) => external.resolveGlobal(url, name),
      resolveExternalError: (url, name) => external.getError(url, name),
      pseudoClass
    };
    function ensureFetched(name) {
      const r = registry.get(name);
      if (r.fetched) return;
      r.fetched = true;
      const url = COMPONENT_DIR + "/" + encodeURIComponent(name) + ".dc.html";
      const res = window.__resources;
      const pre = res ? res[url] : void 0;
      const target = typeof pre === "string" && pre ? pre : url;
      const blob = bundledBlob(target);
      (blob ? blob.text() : fetch(target).then((res2) => {
        if (!res2.ok) {
          console.error(
            '[dc-runtime] sibling fetch for "' + name + '" failed:',
            url,
            "returned",
            res2.status,
            "\u2014 the reference renders as an empty placeholder."
          );
          return "";
        }
        return res2.text();
      })).then((t) => {
        if (!t) return;
        const parsed = parseDcText(t);
        if (!parsed) {
          console.error(
            '[dc-runtime] sibling fetch for "' + name + '":',
            url,
            "has no <x-dc> block \u2014 not a Design Component."
          );
          return;
        }
        if (parsed.props) r.propsMeta = parsed.props;
        if (parsed.preview) r.preview = parsed.preview;
        if (parsed.template && !r.html) updateHtml(name, parsed.template);
        if (parsed.js && !r.Logic) updateJs(name, parsed.js);
      }).catch(
        (e) => console.error(
          '[dc-runtime] sibling fetch for "' + name + '" threw:',
          url,
          e
        )
      );
    }
    let rootName = null;
    function updateHtml(name, html) {
      const r = registry.get(name);
      r.html = html;
      if (name === rootName) {
        const mode = DESIGN_DOC_MODE_RE.exec(html)?.[1] ?? null;
        if (mode || !r.htmlStreaming) helmet.setDesignDocMode(mode);
      }
      try {
        r.tpl = compileTemplate(html, host);
      } catch (e) {
        console.error("[dc-runtime] template compile FAILED for", name, e);
      }
      registry.bump(name);
    }
    function updateJs(name, src) {
      const r = registry.get(name);
      const seq = r.jsSeq = (r.jsSeq || 0) + 1;
      try {
        const Cls = evalDcLogic(src);
        if (r.jsSeq !== seq) return;
        if (typeof Cls !== "function") {
          r.logicError = name + ".dc.html: <script data-dc-script> must define `class Component extends DCLogic`";
        } else {
          r.logicError = null;
          r.Logic = Cls;
        }
      } catch (e) {
        if (r.jsSeq !== seq) return;
        console.error(
          "[dc-runtime] logic class eval FAILED for",
          name,
          "\u2014 the template renders with props only.",
          e
        );
        r.logicError = name + ": " + (e instanceof Error && e.message ? e.message : String(e));
      }
      registry.bump(name);
    }
    function setStreaming(name, kind, on) {
      const r = registry.get(name);
      if (kind === "html") r.htmlStreaming = !!on;
      else r.jsStreaming = !!on;
      let any = false;
      for (const n in registry.entries) {
        const e = registry.entries[n];
        if (e && (e.htmlStreaming || e.jsStreaming)) {
          any = true;
          break;
        }
      }
      doc.documentElement.classList.toggle("sc-dc-streaming", any);
      registry.bump(name);
    }
    function dcUpdate(name, kind, content, streaming) {
      if (streaming) registry.get(name).fetched = true;
      if (kind === "html") {
        setStreaming(name, "html", !!streaming);
        updateHtml(name, content);
      } else if (kind === "js") {
        setStreaming(name, "js", !!streaming);
        if (!streaming) updateJs(name, content);
      } else if (kind === "props") {
        const { props, preview } = parseDataProps(content);
        const r = registry.get(name);
        r.propsMeta = props ?? void 0;
        r.preview = preview;
        registry.bump(name);
      }
    }
    function setProps(name, overrides) {
      registry.get(name).propOverrides = overrides && typeof overrides === "object" ? { ...overrides } : null;
      registry.bump(name);
    }
    function adoptParsed(name, parsed) {
      if (!parsed) return;
      const r = registry.get(name);
      if (parsed.props) r.propsMeta = parsed.props;
      if (parsed.preview) r.preview = parsed.preview;
      if (parsed.template) updateHtml(name, parsed.template);
      if (parsed.js) updateJs(name, parsed.js);
    }
    return {
      registry,
      getDC: factory.getDC,
      updateHtml,
      updateJs,
      dcUpdate,
      setProps,
      adoptParsed,
      setRootName: (name) => {
        rootName = name;
      },
      markFetched: (name) => {
        registry.get(name).fetched = true;
      },
      annotatedTemplate: (name) => {
        const r = registry.get(name);
        return r.tpl && r.tpl.__annotated || null;
      },
      templateSource: (name) => registry.get(name).html || null,
      StreamableLogic
    };
  }

  // src/stream-state.ts
  function createStreamTracker(staleMs = 6e4, now = Date.now) {
    const since = /* @__PURE__ */ new Map();
    const liveOne = (n) => {
      const t = since.get(n);
      if (t === void 0) return false;
      if (now() - t > staleMs) {
        since.delete(n);
        return false;
      }
      return true;
    };
    return {
      push(name, streaming, viewportKey) {
        if (viewportKey === "dc-model") return;
        if (streaming) since.set(name, now());
        else since.delete(name);
      },
      live(name) {
        if (name !== void 0) return liveOne(name);
        for (const n of [...since.keys()]) if (liveOne(n)) return true;
        return false;
      }
    };
  }

  // src/index.ts
  function hideRawTemplate() {
    const s = document.createElement("style");
    s.textContent = "x-dc{display:none!important}";
    document.head.appendChild(s);
  }
  function loadScript(src, integrity) {
    return new Promise((resolve2, reject) => {
      //! nosemgrep: create-script-element
      const s = document.createElement("script");
      s.src = src;
      if (integrity) {
        s.integrity = integrity;
        s.crossOrigin = "anonymous";
      }
      s.async = false;
      s.onload = () => resolve2();
      s.onerror = () => reject(new Error(`failed to load ${src}`));
      document.head.appendChild(s);
    });
  }
  function loadReactUmd() {
    const w = window;
    if (w.React && w.ReactDOM) return Promise.resolve();
    const react = cdnScriptFor(REACT_URL, REACT_SRI);
    const reactDom = cdnScriptFor(REACT_DOM_URL, REACT_DOM_SRI);
    return Promise.all([
      loadScript(react.src, react.integrity),
      loadScript(reactDom.src, reactDom.integrity)
    ]).then(() => void 0);
  }
  function init() {
    const runtime = createRuntime(document);
    let rootName = "Root";
    const baseCss = document.createElement("style");
    baseCss.textContent = BASE_CSS;
    document.head.prepend(baseCss);
    const notifyHost = () => {
      if (window.parent === window) return;
      const r = runtime.registry.entries[rootName];
      try {
        window.parent.postMessage(
          {
            type: "__dc_booted",
            rootName,
            propsMeta: r && r.propsMeta || null,
            preview: r && r.preview || null
          },
          "*"
        );
      } catch {
      }
    };
    const streams = createStreamTracker();
    const api = {
      __dcUpdate: (name, kind, content, streaming, viewportKey) => {
        streams.push(name, streaming, viewportKey);
        runtime.dcUpdate(name, kind, content, streaming);
        if (name === rootName && !streaming && kind === "props") notifyHost();
      },
      __dcStreaming: (name) => streams.live(name),
      __dcSetProps: (name, overrides) => runtime.setProps(name, overrides),
      /** Name of the component currently mounted as the page root — DC tools
       *  push their template-stream here when targeting "the open page". */
      __dcRootName: () => rootName,
      /** Editor bridge — the encoded, `data-dc-tpl`-annotated template source.
       *  The host editor parses this into its own template DOM so it can map a
       *  rendered node (carrying the same `data-dc-tpl`) back to the source
       *  node that emitted it. Returns the encoded form (`sc-camel-*` attrs,
       *  `<sc-raw-*>`/`<sc-helmet>` tags); the editor decodes on serialize. */
      __dcAnnotatedTemplate: (name) => runtime.annotatedTemplate(name),
      /** Editor bridge — the *original* (decoded) template source. */
      __dcTemplateSource: (name) => runtime.templateSource(name),
      __dcBoot: () => {
        rootName = boot(runtime, document) ?? rootName;
        notifyHost();
      },
      __dcRegistry: runtime.registry.entries,
      getDC: (name) => runtime.getDC(name),
      // `DCLogic` is the documented base class name; `StreamableLogic` is the
      // implementation alias kept for any project that already references it.
      DCLogic: runtime.StreamableLogic,
      StreamableLogic: runtime.StreamableLogic
    };
    Object.assign(window, api);
    window.__dcContentKeyed = true;
    if (document.readyState !== "loading") api.__dcBoot();
    else document.addEventListener("DOMContentLoaded", () => api.__dcBoot());
  }
  hideRawTemplate();
  loadReactUmd().then(init).catch((err) => {
    console.error("[dc] failed to load React or boot:", err);
    throw err;
  });
})();
