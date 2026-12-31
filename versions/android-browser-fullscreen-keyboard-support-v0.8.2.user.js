// ==UserScript==
// @name         Android Browser Fullscreen Script (On-Screen Keyboard Support)
// @namespace    https://github.com/zxy203659-creator/Android-tablet-one-click-full-screen-script
// @version      0.8.2
// @description  Multilingual fullscreen control with Android on-screen keyboard-aware chat fitting.
// @match        *://*/*
// @run-at       document-idle
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @license      Unlicense
// @homepageURL  https://github.com/zxy203659-creator/Android-tablet-one-click-full-screen-script
// @updateURL    https://raw.githubusercontent.com/zxy203659-creator/Android-tablet-one-click-full-screen-script/Default-branch/android-browser-fullscreen-keyboard-support-v0.8.2.user.js
// @downloadURL  https://raw.githubusercontent.com/zxy203659-creator/Android-tablet-one-click-full-screen-script/Default-branch/android-browser-fullscreen-keyboard-support-v0.8.2.user.js
// ==/UserScript==

(function () {
  "use strict";
  if (window.top !== window.self) return;

  const KEY = "tm-fullscreen-chat-fit-settings";
  const RESTORE_KEY = "tm-fullscreen-restore";
  const OFF_KEY = "tm-fullscreen-avoid-off";
  const MIN_KEYBOARD = 100;
  const GAP = 8;
  const text = {
    en: {
      title: "Fullscreen Button Settings",
      size: "Size",
      opacity: "Opacity",
      style: "Style",
      language: "Language",
      icon: "Icon",
      text: "Text",
      restore: "Restore fullscreen after reload on first page tap",
      keyboardAvoidance: "Enable keyboard avoidance on this site",
      reset: "Reset button position",
      copy: "Copy settings code",
      copySuccess: "Settings code copied.",
      copyPrompt: "Copy this settings code:",
      import: "Import settings code",
      importPrompt: "Paste a settings code:",
      invalidCode: "Invalid settings code.",
      close: "Close",
      enterFullscreen: "Enter fullscreen",
      exitFullscreen: "Exit fullscreen",
      enterLabel: "Fullscreen",
      exitLabel: "Exit",
      fullscreenFailed: "Could not change fullscreen: "
    },
    "zh-CN": {
      title: "全屏按钮设置",
      size: "大小",
      opacity: "透明度",
      style: "显示样式",
      language: "语言",
      icon: "图标",
      text: "文字",
      restore: "刷新后首次点击页面时恢复全屏",
      keyboardAvoidance: "在此网站启用键盘避让",
      reset: "重置按钮位置",
      copy: "复制设置码",
      copySuccess: "设置码已复制。",
      copyPrompt: "请复制此设置码：",
      import: "导入设置码",
      importPrompt: "粘贴设置码：",
      invalidCode: "设置码无效。",
      close: "关闭",
      enterFullscreen: "进入全屏",
      exitFullscreen: "退出全屏",
      enterLabel: "全屏",
      exitLabel: "退出",
      fullscreenFailed: "无法切换全屏："
    },
    "zh-TW": {
      title: "全螢幕按鈕設定",
      size: "大小",
      opacity: "不透明度",
      style: "顯示樣式",
      language: "語言",
      icon: "圖示",
      text: "文字",
      restore: "重新載入後首次點擊頁面時恢復全螢幕",
      keyboardAvoidance: "在此網站啟用鍵盤避讓",
      reset: "重設按鈕位置",
      copy: "複製設定碼",
      copySuccess: "設定碼已複製。",
      copyPrompt: "請複製此設定碼：",
      import: "匯入設定碼",
      importPrompt: "貼上設定碼：",
      invalidCode: "設定碼無效。",
      close: "關閉",
      enterFullscreen: "進入全螢幕",
      exitFullscreen: "結束全螢幕",
      enterLabel: "全螢幕",
      exitLabel: "結束",
      fullscreenFailed: "無法切換全螢幕："
    },
    fr: {
      title: "Paramètres du bouton plein écran",
      size: "Taille",
      opacity: "Opacité",
      style: "Style",
      language: "Langue",
      icon: "Icône",
      text: "Texte",
      restore: "Rétablir le plein écran après rechargement au premier clic sur la page",
      keyboardAvoidance: "Activer l'adaptation au clavier sur ce site",
      reset: "Réinitialiser la position du bouton",
      copy: "Copier le code des paramètres",
      copySuccess: "Code des paramètres copié.",
      copyPrompt: "Copiez ce code de paramètres :",
      import: "Importer un code de paramètres",
      importPrompt: "Collez un code de paramètres :",
      invalidCode: "Code de paramètres invalide.",
      close: "Fermer",
      enterFullscreen: "Passer en plein écran",
      exitFullscreen: "Quitter le plein écran",
      enterLabel: "Plein écran",
      exitLabel: "Quitter",
      fullscreenFailed: "Impossible de changer le mode plein écran :"
    },
    ru: {
      title: "Настройки кнопки полноэкранного режима",
      size: "Размер",
      opacity: "Прозрачность",
      style: "Стиль",
      language: "Язык",
      icon: "Значок",
      text: "Текст",
      restore: "Восстанавливать полноэкранный режим после перезагрузки при первом нажатии",
      keyboardAvoidance: "Включить адаптацию к клавиатуре на этом сайте",
      reset: "Сбросить положение кнопки",
      copy: "Копировать код настроек",
      copySuccess: "Код настроек скопирован.",
      copyPrompt: "Скопируйте этот код настроек:",
      import: "Импортировать код настроек",
      importPrompt: "Вставьте код настроек:",
      invalidCode: "Неверный код настроек.",
      close: "Закрыть",
      enterFullscreen: "Войти в полноэкранный режим",
      exitFullscreen: "Выйти из полноэкранного режима",
      enterLabel: "На весь экран",
      exitLabel: "Выйти",
      fullscreenFailed: "Не удалось изменить полноэкранный режим:"
    },
    es: {
      title: "Ajustes del botón de pantalla completa",
      size: "Tamaño",
      opacity: "Opacidad",
      style: "Estilo",
      language: "Idioma",
      icon: "Icono",
      text: "Texto",
      restore: "Restaurar pantalla completa tras recargar al tocar la página",
      keyboardAvoidance: "Activar el ajuste al teclado en este sitio",
      reset: "Restablecer la posición del botón",
      copy: "Copiar código de ajustes",
      copySuccess: "Código de ajustes copiado.",
      copyPrompt: "Copia este código de ajustes:",
      import: "Importar código de ajustes",
      importPrompt: "Pega un código de ajustes:",
      invalidCode: "El código de ajustes no es válido.",
      close: "Cerrar",
      enterFullscreen: "Entrar en pantalla completa",
      exitFullscreen: "Salir de pantalla completa",
      enterLabel: "Completa",
      exitLabel: "Salir",
      fullscreenFailed: "No se pudo cambiar a pantalla completa:"
    },
    ar: {
      title: "إعدادات زر ملء الشاشة",
      size: "الحجم",
      opacity: "الشفافية",
      style: "النمط",
      language: "اللغة",
      icon: "أيقونة",
      text: "نص",
      restore: "استعادة ملء الشاشة بعد إعادة التحميل عند أول نقرة على الصفحة",
      keyboardAvoidance: "تفعيل التكيّف مع لوحة المفاتيح لهذا الموقع",
      reset: "إعادة ضبط موضع الزر",
      copy: "نسخ رمز الإعدادات",
      copySuccess: "تم نسخ رمز الإعدادات.",
      copyPrompt: "انسخ رمز الإعدادات هذا:",
      import: "استيراد رمز الإعدادات",
      importPrompt: "ألصق رمز الإعدادات:",
      invalidCode: "رمز الإعدادات غير صالح.",
      close: "إغلاق",
      enterFullscreen: "الدخول إلى ملء الشاشة",
      exitFullscreen: "الخروج من ملء الشاشة",
      enterLabel: "ملء الشاشة",
      exitLabel: "خروج",
      fullscreenFailed: "تعذّر تغيير وضع ملء الشاشة:"
    }
  };
  const languageOptions = [
    ["en", "English"],
    ["zh-CN", "简体中文"],
    ["zh-TW", "繁體中文"],
    ["fr", "Français"],
    ["ru", "Русский"],
    ["es", "Español"],
    ["ar", "العربية"]
  ];
  const html = document.documentElement;
  const vv = window.visualViewport;
  const vk = navigator.virtualKeyboard;

  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
  const num = (v, lo, hi, d) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? clamp(Number(v), lo, hi) : d);
  const tryGet = (store, key) => { try { return window[store].getItem(key); } catch { return null; } };
  const trySet = (store, key, v) => {
    try { v === null ? window[store].removeItem(key) : window[store].setItem(key, v); } catch {}
  };

  function readSaved() {
    try {
      const gm = typeof GM_getValue === "function" ? GM_getValue(KEY, null) : null;
      return JSON.parse(gm || tryGet("localStorage", KEY) || "{}") || {};
    } catch { return {}; }
  }

  function normalize(c) {
    return {
      size: num(c.size, 30, 80, 46),
      opacity: num(c.opacity, 0.2, 1, 0.94),
      mode: c.mode === "text" ? "text" : "icon",
      language: c.language === "zh" ? "zh-CN" :
        (Object.prototype.hasOwnProperty.call(text, c.language) ? c.language : "en"),
      rx: num(c.rx ?? (Number.isFinite(c.x) ? c.x / innerWidth : null), 0, 1, 0.95),
      ry: num(c.ry ?? (Number.isFinite(c.y) ? c.y / innerHeight : null), 0, 1, 0.5),
      restoreFullscreen: c.restoreFullscreen === true
    };
  }

  let cfg = normalize(readSaved());

  function save() {
    const text = JSON.stringify(cfg);
    if (typeof GM_setValue === "function") GM_setValue(KEY, text);
    else trySet("localStorage", KEY, text);
  }

  let avoidOff = tryGet("localStorage", OFF_KEY) === "1";

  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const root = el("div", { id: "tm-fullscreen-chat-fit" });
  root.style.cssText = "all:initial;position:fixed;z-index:2147483647;left:0;top:0;";
  const shadow = root.attachShadow({ mode: "open" });
  const css = `
    #btn{position:fixed;display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;padding:0;
      background:#202124;color:#fff;box-shadow:0 3px 12px #0005;touch-action:none;user-select:none;-webkit-user-select:none}
    #panel{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);width:280px;max-width:90vw;max-height:75vh;
      overflow:auto;box-sizing:border-box;padding:14px;border-radius:14px;background:#202124;color:#fff;
      font:14px/1.5 system-ui,sans-serif;box-shadow:0 8px 30px #0008}
    #panel[hidden]{display:none}
    label{display:flex;align-items:center;gap:8px;margin:12px 0}
    input[type=range]{flex:1;min-width:0}
    select{flex:1}
    #panel button{width:100%;margin-top:8px;padding:8px;border:1px solid #fff3;border-radius:8px;background:#fff2;color:#fff;font:inherit}
  `;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    shadow.adoptedStyleSheets = [sheet];
  } catch {
    shadow.append(el("style", { textContent: css }));
  }

  const btn = el("button", { id: "btn", type: "button" });
  const size = el("input", { type: "range", min: 30, max: 80, step: 2 });
  const opacity = el("input", { type: "range", min: 0.2, max: 1, step: 0.05 });
  const mode = el("select", {}, el("option", { value: "icon" }), el("option", { value: "text" }));
  const language = el("select", {},
    ...languageOptions.map(([value, label]) => el("option", { value, textContent: label }))
  );
  const restore = el("input", { type: "checkbox" });
  const avoid = el("input", { type: "checkbox" });
  const action = (textContent, onclick) => el("button", { type: "button", textContent, onclick });
  const title = el("strong");
  const sizeLabel = el("span");
  const opacityLabel = el("span");
  const styleLabel = el("span");
  const languageLabel = el("span");
  const restoreLabel = el("span");
  const keyboardAvoidanceLabel = el("span");
  const resetAction = action("", () => { cfg.rx = 0.95; cfg.ry = 0.5; save(); render(); });
  const copyAction = action("", async () => {
    const x = Math.round(cfg.rx * innerWidth), y = Math.round(cfg.ry * innerHeight);
    const code = btoa(JSON.stringify({ ...cfg, x, y }));
    try { await navigator.clipboard.writeText(code); alert(text[cfg.language].copySuccess); }
    catch { prompt(text[cfg.language].copyPrompt, code); }
  });
  const importAction = action("", () => {
    const code = prompt(text[cfg.language].importPrompt);
    if (!code) return;
    try { cfg = normalize(JSON.parse(atob(code.trim()))); save(); sync(); render(); }
    catch { alert(text[cfg.language].invalidCode); }
  });
  const closeAction = action("", () => { panel.hidden = true; });
  const panel = el("div", { id: "panel", hidden: true },
    title,
    el("label", {}, sizeLabel, size),
    el("label", {}, opacityLabel, opacity),
    el("label", {}, styleLabel, mode),
    el("label", {}, languageLabel, language),
    el("label", {}, restore, restoreLabel),
    el("label", {}, avoid, keyboardAvoidanceLabel),
    resetAction,
    copyAction,
    importAction,
    closeAction
  );
  shadow.append(btn, panel);
  html.append(root);

  function localize() {
    const strings = text[cfg.language];
    const locale = cfg.language === "zh-CN" ? "zh-Hans" :
      cfg.language === "zh-TW" ? "zh-Hant" : cfg.language;
    panel.dir = cfg.language === "ar" ? "rtl" : "ltr";
    panel.lang = locale;
    btn.dir = panel.dir;
    btn.lang = locale;
    title.textContent = strings.title;
    sizeLabel.textContent = strings.size;
    opacityLabel.textContent = strings.opacity;
    styleLabel.textContent = strings.style;
    languageLabel.textContent = strings.language;
    restoreLabel.textContent = strings.restore;
    keyboardAvoidanceLabel.textContent = strings.keyboardAvoidance;
    mode.options[0].textContent = strings.icon;
    mode.options[1].textContent = strings.text;
    resetAction.textContent = strings.reset;
    copyAction.textContent = strings.copy;
    importAction.textContent = strings.import;
    closeAction.textContent = strings.close;
  }

  function sync() {
    localize();
    size.value = cfg.size;
    opacity.value = cfg.opacity;
    mode.value = cfg.mode;
    language.value = cfg.language;
    restore.checked = cfg.restoreFullscreen;
    avoid.checked = !avoidOff;
  }

  function icon(full) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    const path = document.createElementNS(ns, "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.style.cssText = `width:${cfg.size * 0.5}px;height:${cfg.size * 0.5}px;fill:none;stroke:currentColor;stroke-width:1.8`;
    path.setAttribute("d", full
      ? "M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"
      : "M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5");
    svg.append(path);
    return svg;
  }

  function keyboardState() {
    const rect = vk?.boundingRect;
    if (rect && rect.height >= MIN_KEYBOARD) {
      return { top: rect.top > 0 ? rect.top : innerHeight - rect.height, height: rect.height };
    }
    const bottom = vv ? vv.offsetTop + vv.height : innerHeight;
    const covered = innerHeight - bottom;
    if (covered >= MIN_KEYBOARD && (!vv || vv.scale < 1.05)) return { top: bottom, height: covered };
    return null;
  }

  function render() {
    const full = Boolean(document.fullscreenElement);
    const s = cfg.size;
    const kb = keyboardState();
    const strings = text[cfg.language];
    btn.style.width = btn.style.height = `${s}px`;
    btn.style.opacity = cfg.opacity;
    btn.style.left = `${clamp(cfg.rx * innerWidth - s / 2, GAP, innerWidth - s - GAP)}px`;
    btn.style.top = `${clamp(cfg.ry * innerHeight - s / 2, GAP, (kb ? kb.top : innerHeight) - s - GAP)}px`;
    btn.style.font = `${Math.round(s * 0.28)}px system-ui,sans-serif`;
    btn.setAttribute("aria-label", full ? strings.exitFullscreen : strings.enterFullscreen);
    btn.replaceChildren(cfg.mode === "text"
      ? (full ? strings.exitLabel : strings.enterLabel)
      : icon(full));
  }

  function deepActive() {
    let node = document.activeElement;
    while (node?.shadowRoot?.activeElement) node = node.shadowRoot.activeElement;
    return node;
  }

  function isEditable(node) {
    if (!(node instanceof HTMLElement) || node === root) return false;
    if (node.isContentEditable) return true;
    if (node instanceof HTMLTextAreaElement) return !node.disabled && !node.readOnly;
    return node instanceof HTMLInputElement && !node.disabled && !node.readOnly &&
      /^(text|search|email|url|tel|number|password)$/i.test(node.type);
  }

  const parentOf = (n) => n.parentElement || n.getRootNode()?.host || null;
  function ancestors(node) {
    const list = [];
    for (let n = parentOf(node); n && n !== html; n = parentOf(n)) list.push(n);
    return list;
  }

  function composerOf(editor) {
    const limit = Math.min(innerHeight * 0.4, Math.max(200, editor.getBoundingClientRect().height + 120));
    let box = editor;
    for (const node of ancestors(editor)) {
      if (node === document.body || node.getBoundingClientRect().height > limit) break;
      box = node;
    }
    return box;
  }

  let undo = [];
  let fitted = null;
  function setStyle(node, prop, value) {
    undo.push([node, prop, node.style.getPropertyValue(prop), node.style.getPropertyPriority(prop)]);
    node.style.setProperty(prop, value, "important");
    undo[undo.length - 1].push(node.style.getPropertyValue(prop));
  }

  let locked = [];
  const scrollable = (node) => /auto|scroll/.test(getComputedStyle(node).overflowY);
  function restoreScroll() {
    for (const [node, top, left] of locked) {
      node.scrollTop = top;
      node.scrollLeft = left;
    }
  }

  function revert(mark = 0) {
    while (undo.length > mark) {
      const [node, prop, value, priority, applied] = undo.pop();
      if (node.style.getPropertyValue(prop) !== applied) continue;
      value ? node.style.setProperty(prop, value, priority) : node.style.removeProperty(prop);
    }
  }

  function lifted(node, dy) {
    const current = getComputedStyle(node).translate;
    const [x = "0px", y = "0px", z] = !current || current === "none"
      ? []
      : current.split(/ (?![^(]*\))/);
    return `${x} calc(${y} + ${dy}px)${z ? ` ${z}` : ""}`;
  }

  function fit(editor, kb) {
    const box = composerOf(editor);
    const overlap = () => box.getBoundingClientRect().bottom + GAP - kb.top;
    if (overlap() <= 1) return;
    const chain = ancestors(editor);
    const attempt = (change) => {
      const mark = undo.length;
      change();
      const r = box.getBoundingClientRect();
      if (overlap() <= 1 && r.top >= -1) return true;
      revert(mark);
      return false;
    };

    for (const node of [...chain].reverse()) {
      const r = node.getBoundingClientRect();
      if (r.height < innerHeight * 0.6 || r.bottom <= kb.top || kb.top - r.top < 150) continue;
      const stuck = chain.filter((n) => n.scrollHeight - n.scrollTop - n.clientHeight < 4);
      const lists = [...node.querySelectorAll("*")].filter((n) =>
        n.scrollTop > 0 && n.scrollHeight - n.scrollTop - n.clientHeight < 4);
      const ok = attempt(() => {
        const h = `${Math.floor(kb.top - r.top)}px`;
        setStyle(node, "box-sizing", "border-box");
        setStyle(node, "height", h);
        setStyle(node, "min-height", "0px");
        setStyle(node, "max-height", h);
        const parent = node.parentElement && getComputedStyle(node.parentElement);
        if (parent && /flex/.test(parent.display) && /^column/.test(parent.flexDirection)) {
          setStyle(node, "flex-shrink", "0");
          setStyle(node, "flex-grow", "0");
        }
      });
      if (ok) {
        [...stuck, ...lists].filter(scrollable).forEach((n) => { n.scrollTop = n.scrollHeight; });
        return;
      }
    }

    for (const node of chain) {
      if (!/fixed|sticky/.test(getComputedStyle(node).position)) continue;
      const dy = Math.ceil(overlap());
      if (attempt(() => setStyle(node, "translate", lifted(node, -dy)))) return;
    }

    const scroller = chain.find((n) => n !== document.body &&
      /auto|scroll/.test(getComputedStyle(n).overflowY)) || document.scrollingElement;
    const pad = scroller === document.scrollingElement ? document.body : scroller;
    const before = scroller.scrollTop;
    const mark = undo.length;
    setStyle(pad, "padding-bottom", `${parseFloat(getComputedStyle(pad).paddingBottom) + kb.height}px`);
    scroller.scrollTop += Math.ceil(overlap());
    if (overlap() <= 1) return;
    revert(mark);
    scroller.scrollTop = before;

    setStyle(box, "translate", lifted(box, -Math.ceil(overlap())));
    if (getComputedStyle(box).position === "static") setStyle(box, "position", "relative");
    setStyle(box, "z-index", "2147483646");
  }

  let frame = 0;
  function update() {
    frame = 0;
    if (!root.isConnected) html.append(root);
    const kb = keyboardState();
    const editor = deepActive();
    if (!document.fullscreenElement || avoidOff || !kb || !isEditable(editor)) {
      revert();
      restoreScroll();
      locked = [];
      fitted = null;
    } else {
      const stillGood = fitted && fitted.editor === editor && Math.abs(fitted.top - kb.top) < 2 &&
        composerOf(editor).getBoundingClientRect().bottom <= kb.top + 1;
      if (!stillGood) {
        revert();
        restoreScroll();
        if (!fitted || fitted.editor !== editor) {
          locked = [...ancestors(editor), html].filter((node) => !scrollable(node))
            .map((node) => [node, node.scrollTop, node.scrollLeft]);
        }
        fit(editor, kb);
        fitted = { editor, top: kb.top };
      }
    }
    render();
  }

  const schedule = () => { frame ||= requestAnimationFrame(update); };

  let previousOverlay = null;
  function setOverlay() {
    if (!vk) return;
    const want = Boolean(document.fullscreenElement) && !avoidOff;
    if (want && previousOverlay === null) {
      previousOverlay = vk.overlaysContent;
      vk.overlaysContent = true;
    } else if (!want && previousOverlay !== null) {
      vk.overlaysContent = previousOverlay;
      previousOverlay = null;
    }
  }

  async function enter() {
    if (!html.requestFullscreen) throw new Error("Fullscreen API unavailable");
    await html.requestFullscreen({ navigationUI: "hide" });
  }

  let unloading = false;
  addEventListener("pagehide", () => { unloading = true; });
  addEventListener("pageshow", () => { unloading = false; });
  document.addEventListener("fullscreenchange", () => {
    if (!unloading) trySet("sessionStorage", RESTORE_KEY, document.fullscreenElement ? "1" : null);
    setOverlay();
    schedule();
  });

  if (cfg.restoreFullscreen && tryGet("sessionStorage", RESTORE_KEY) === "1") {
    const onTap = async (event) => {
      if (event.composedPath().includes(root)) return;
      try {
        if (!document.fullscreenElement) await enter();
        document.removeEventListener("click", onTap, true);
      } catch (error) { console.warn("[Fullscreen] Restore failed:", error); }
    };
    document.addEventListener("click", onTap, true);
  }

  let start = null, moved = false, held = false, timer = 0;
  btn.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const r = btn.getBoundingClientRect();
    start = { x: e.clientX, y: e.clientY, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    moved = held = false;
    btn.setPointerCapture(e.pointerId);
    timer = setTimeout(() => { held = true; sync(); panel.hidden = false; }, 500);
  });
  btn.addEventListener("pointermove", (e) => {
    if (!start || held) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < 8) return;
    moved = true;
    clearTimeout(timer);
    cfg.rx = clamp((start.cx + dx) / innerWidth, 0, 1);
    cfg.ry = clamp((start.cy + dy) / innerHeight, 0, 1);
    render();
  });
  const end = () => {
    clearTimeout(timer);
    if (moved) save();
    start = null;
  };
  btn.addEventListener("pointerup", end);
  btn.addEventListener("pointercancel", end);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
  btn.addEventListener("mousedown", (e) => e.preventDefault());
  btn.addEventListener("click", async () => {
    if (moved || held) { moved = held = false; return; }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await enter();
    } catch (error) { alert(`${text[cfg.language].fullscreenFailed} ${error.message}`); }
  });

  size.oninput = () => { cfg.size = Number(size.value); save(); render(); };
  opacity.oninput = () => { cfg.opacity = Number(opacity.value); save(); render(); };
  mode.onchange = () => { cfg.mode = mode.value; save(); render(); };
  language.onchange = () => { cfg.language = language.value; save(); sync(); render(); };
  restore.onchange = () => { cfg.restoreFullscreen = restore.checked; save(); };
  avoid.onchange = () => {
    avoidOff = !avoid.checked;
    trySet("localStorage", OFF_KEY, avoidOff ? "1" : null);
    setOverlay();
    schedule();
  };

  document.addEventListener("focusin", schedule, true);
  document.addEventListener("focusout", () => setTimeout(schedule, 100), true);
  document.addEventListener("input", schedule, true);
  addEventListener("resize", schedule);
  vv?.addEventListener("resize", schedule);
  vv?.addEventListener("scroll", schedule);
  vk?.addEventListener("geometrychange", schedule);

  sync();
  setOverlay();
  schedule();
})();
