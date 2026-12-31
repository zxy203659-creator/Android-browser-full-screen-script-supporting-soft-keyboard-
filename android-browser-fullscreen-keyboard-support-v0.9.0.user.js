// ==UserScript==
// @name         Android Browser Fullscreen Script (On-Screen Keyboard Support)
// @namespace    https://github.com/zxy203659-creator/Android-tablet-one-click-full-screen-script
// @version      0.10.0
// @description  Multilingual fullscreen control with Android on-screen keyboard-aware chat fitting.
// @match        *://*/*
// @run-at       document-idle
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @license      Unlicense
// @homepageURL  https://github.com/zxy203659-creator/android-fullscreen-keyboard
// @updateURL    https://raw.githubusercontent.com/zxy203659-creator/android-fullscreen-keyboard/Default-branch/android-fullscreen-keyboard.user.js
// @downloadURL  https://raw.githubusercontent.com/zxy203659-creator/android-fullscreen-keyboard/Default-branch/android-fullscreen-keyboard.user.js
// ==/UserScript==

(function () {
  "use strict";
  if (window.top !== window.self) return;

  const KEY = "tm-fullscreen-chat-fit-settings";
  const RESTORE_KEY = "tm-fullscreen-restore";
  const OFF_KEY = "tm-fullscreen-avoid-off";
  const DEFAULT_FOLDER = "Unsorted";
  const MIN_KEYBOARD = 100;
  const GAP = 8;
  // [label, native, move, shrink]
  const kbText = {
    en: ["Keyboard mode", "Native resize (new)", "Move input only", "Shrink page (old)"],
    "zh-CN": ["键盘适配方式", "浏览器原生适配（新）", "只移动输入框", "压缩页面（旧版）"],
    "zh-TW": ["鍵盤適配方式", "瀏覽器原生適配（新）", "只移動輸入框", "壓縮頁面（舊版）"],
    fr: ["Mode clavier", "Redimensionnement natif (nouveau)", "Déplacer la saisie", "Réduire la page (ancien)"],
    ru: ["Режим клавиатуры", "Встроенная подстройка (новый)", "Только сдвинуть поле", "Сжать страницу (старый)"],
    es: ["Modo de teclado", "Ajuste nativo (nuevo)", "Mover solo el campo", "Reducir la página (antiguo)"],
    ar: ["وضع لوحة المفاتيح", "تغيير الحجم الأصلي (جديد)", "تحريك حقل الإدخال فقط", "تصغير الصفحة (قديم)"]
  };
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
      siteManagement: "Website management",
      allWebsites: "Enable fullscreen on all websites",
      addCurrentSite: "Add this website",
      website: "Website",
      addWebsite: "Add website",
      importWebsites: "Import websites",
      folder: "Folder",
      createFolder: "Create folder",
      deleteFolder: "Delete selected folder",
      removeSite: "Remove website",
      selectFolder: "Choose a folder",
      addSitePrompt: "Enter a website URL or domain:",
      importSitesPrompt: "Paste website URLs or domains, one per line:",
      folderPrompt: "Enter a folder name:",
      siteAdded: "Website list updated.",
      invalidSite: "No valid website addresses were found.",
      siteDisabled: "Fullscreen is disabled for this website. Add it in Website management.",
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
      siteManagement: "网站管理",
      allWebsites: "在所有网站启用全屏",
      addCurrentSite: "添加当前网站",
      website: "网站",
      addWebsite: "添加网站",
      importWebsites: "导入网站",
      folder: "文件夹",
      createFolder: "创建文件夹",
      deleteFolder: "删除所选文件夹",
      removeSite: "移除网站",
      selectFolder: "选择文件夹",
      addSitePrompt: "输入网站网址或域名：",
      importSitesPrompt: "粘贴网站网址或域名，每行一个：",
      folderPrompt: "输入文件夹名称：",
      siteAdded: "网站列表已更新。",
      invalidSite: "没有找到有效的网站地址。",
      siteDisabled: "此网站未启用全屏。请在“网站管理”中添加。",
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
      siteManagement: "網站管理",
      allWebsites: "在所有網站啟用全螢幕",
      addCurrentSite: "新增目前網站",
      website: "網站",
      addWebsite: "新增網站",
      importWebsites: "匯入網站",
      folder: "資料夾",
      createFolder: "建立資料夾",
      deleteFolder: "刪除所選資料夾",
      removeSite: "移除網站",
      selectFolder: "選擇資料夾",
      addSitePrompt: "輸入網站網址或網域：",
      importSitesPrompt: "貼上網站網址或網域，每行一個：",
      folderPrompt: "輸入資料夾名稱：",
      siteAdded: "網站清單已更新。",
      invalidSite: "找不到有效的網站地址。",
      siteDisabled: "此網站未啟用全螢幕。請在「網站管理」中新增。",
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
      siteManagement: "Gestion des sites",
      allWebsites: "Activer le plein écran sur tous les sites",
      addCurrentSite: "Ajouter ce site",
      website: "Site web",
      addWebsite: "Ajouter un site",
      importWebsites: "Importer des sites",
      folder: "Dossier",
      createFolder: "Créer un dossier",
      deleteFolder: "Supprimer le dossier sélectionné",
      removeSite: "Supprimer le site",
      selectFolder: "Choisir un dossier",
      addSitePrompt: "Saisissez une URL ou un domaine :",
      importSitesPrompt: "Collez des URL ou domaines, un par ligne :",
      folderPrompt: "Saisissez le nom du dossier :",
      siteAdded: "Liste des sites mise à jour.",
      invalidSite: "Aucune adresse de site valide trouvée.",
      siteDisabled: "Le plein écran est désactivé pour ce site. Ajoutez-le dans Gestion des sites.",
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
      siteManagement: "Управление сайтами",
      allWebsites: "Включить полноэкранный режим на всех сайтах",
      addCurrentSite: "Добавить этот сайт",
      website: "Веб-сайт",
      addWebsite: "Добавить сайт",
      importWebsites: "Импортировать сайты",
      folder: "Папка",
      createFolder: "Создать папку",
      deleteFolder: "Удалить выбранную папку",
      removeSite: "Удалить сайт",
      selectFolder: "Выберите папку",
      addSitePrompt: "Введите URL или домен сайта:",
      importSitesPrompt: "Вставьте URL или домены, по одному в строке:",
      folderPrompt: "Введите название папки:",
      siteAdded: "Список сайтов обновлён.",
      invalidSite: "Не найдено допустимых адресов сайтов.",
      siteDisabled: "Полноэкранный режим для этого сайта отключён. Добавьте его в разделе «Управление сайтами».",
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
      siteManagement: "Gestión de sitios",
      allWebsites: "Activar pantalla completa en todos los sitios",
      addCurrentSite: "Añadir este sitio",
      website: "Sitio web",
      addWebsite: "Añadir sitio",
      importWebsites: "Importar sitios",
      folder: "Carpeta",
      createFolder: "Crear carpeta",
      deleteFolder: "Eliminar carpeta seleccionada",
      removeSite: "Eliminar sitio",
      selectFolder: "Elige una carpeta",
      addSitePrompt: "Introduce una URL o dominio:",
      importSitesPrompt: "Pega las URL o dominios, uno por línea:",
      folderPrompt: "Introduce el nombre de la carpeta:",
      siteAdded: "Lista de sitios actualizada.",
      invalidSite: "No se encontraron direcciones de sitios válidas.",
      siteDisabled: "La pantalla completa está desactivada en este sitio. Añádelo en Gestión de sitios.",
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
      siteManagement: "إدارة المواقع",
      allWebsites: "تفعيل ملء الشاشة على جميع المواقع",
      addCurrentSite: "إضافة هذا الموقع",
      website: "موقع ويب",
      addWebsite: "إضافة موقع",
      importWebsites: "استيراد المواقع",
      folder: "مجلد",
      createFolder: "إنشاء مجلد",
      deleteFolder: "حذف المجلد المحدد",
      removeSite: "إزالة الموقع",
      selectFolder: "اختر مجلداً",
      addSitePrompt: "أدخل رابط الموقع أو نطاقه:",
      importSitesPrompt: "ألصق روابط المواقع أو نطاقاتها، رابطاً في كل سطر:",
      folderPrompt: "أدخل اسم المجلد:",
      siteAdded: "تم تحديث قائمة المواقع.",
      invalidSite: "لم يتم العثور على عناوين مواقع صالحة.",
      siteDisabled: "ملء الشاشة معطّل لهذا الموقع. أضِفه من إدارة المواقع.",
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

  function normalizeWebsite(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const input = value.trim();
      const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : `https://${input}`);
      if (!["http:", "https:"].includes(url.protocol) || !url.hostname ||
        url.username || url.password) return null;
      return url.hostname.toLowerCase().replace(/\.$/, "");
    } catch {
      return null;
    }
  }

  function normalize(c) {
    const folders = [...new Set([
      DEFAULT_FOLDER,
      ...(Array.isArray(c.folders) ? c.folders : [])
        .filter((folder) => typeof folder === "string")
        .map((folder) => folder.trim().slice(0, 40))
        .filter(Boolean)
    ])];
    const sites = [];
    for (const entry of Array.isArray(c.sites) ? c.sites : []) {
      const host = normalizeWebsite(entry?.host);
      if (!host || sites.some((site) => site.host === host)) continue;
      sites.push({
        host,
        folder: folders.includes(entry.folder) ? entry.folder : DEFAULT_FOLDER
      });
    }
    return {
      size: num(c.size, 30, 80, 46),
      opacity: num(c.opacity, 0.2, 1, 0.94),
      mode: c.mode === "text" ? "text" : "icon",
      language: c.language === "zh" ? "zh-CN" :
        (Object.prototype.hasOwnProperty.call(text, c.language) ? c.language : "en"),
      rx: num(c.rx ?? (Number.isFinite(c.x) ? c.x / innerWidth : null), 0, 1, 0.95),
      ry: num(c.ry ?? (Number.isFinite(c.y) ? c.y / innerHeight : null), 0, 1, 0.5),
      restoreFullscreen: c.restoreFullscreen === true,
      allSites: c.allSites !== false,
      kbMode: ["move", "shrink"].includes(c.kbMode) ? c.kbMode : "native",
      folders,
      sites
    };
  }

  let cfg = normalize(readSaved());

  function siteEnabled(host = location.hostname) {
    if (cfg.allSites) return true;
    const current = host.toLowerCase().replace(/\.$/, "");
    return cfg.sites.some(({ host: allowed }) =>
      current === allowed || current.endsWith(`.${allowed}`));
  }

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
    select{flex:1;min-width:0}
    #site-list{margin-top:10px;border-top:1px solid #fff3}
    .site-row{display:flex;align-items:center;gap:6px;padding:6px 0;border-bottom:1px solid #fff2}
    .site-row span{flex:1;overflow-wrap:anywhere}
    .site-row select{max-width:105px}
    #site-list button{width:auto;min-width:34px;margin:0;padding:4px}
    #site-manager input[type=text]{box-sizing:border-box;width:100%;padding:8px;border:1px solid #fff3;border-radius:8px;background:#fff1;color:#fff;font:inherit}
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
  const kbMode = el("select", {}, ...["native", "move", "shrink"].map((value) => el("option", { value })));
  const kbModeLabel = el("span");
  const avoid = el("input", { type: "checkbox" });
  const allSites = el("input", { type: "checkbox" });
  const siteFolder = el("select");
  const siteInput = el("input", { type: "text", autocomplete: "url" });
  const siteList = el("div", { id: "site-list" });
  const action = (textContent, onclick) => el("button", { type: "button", textContent, onclick });
  const title = el("strong");
  const sizeLabel = el("span");
  const opacityLabel = el("span");
  const styleLabel = el("span");
  const languageLabel = el("span");
  const restoreLabel = el("span");
  const keyboardAvoidanceLabel = el("span");
  const allSitesLabel = el("span");
  const siteManagementTitle = el("strong");
  const websiteLabel = el("span");
  const folderLabel = el("span");
  const resetAction = action("", () => { cfg.rx = 0.95; cfg.ry = 0.5; save(); render(); });
  const addCurrentSiteAction = action("", () => {
    if (!addWebsite(location.hostname)) return;
    save();
    sync();
    setOverlay();
    schedule();
    alert(text[cfg.language].siteAdded);
  });
  const addWebsiteAction = action("", () => {
    const website = siteInput.value.trim() || prompt(text[cfg.language].addSitePrompt);
    if (!website || !addWebsite(website)) {
      if (website) alert(text[cfg.language].invalidSite);
      return;
    }
    siteInput.value = "";
    save();
    sync();
    setOverlay();
    schedule();
    alert(text[cfg.language].siteAdded);
  });
  const importWebsitesAction = action("", () => {
    const websites = prompt(text[cfg.language].importSitesPrompt);
    if (!websites) return;
    const added = websites.split(/\r?\n/).map((value) => addWebsite(value)).filter(Boolean).length;
    if (!added) {
      alert(text[cfg.language].invalidSite);
      return;
    }
    save();
    sync();
    setOverlay();
    schedule();
    alert(text[cfg.language].siteAdded);
  });
  const createFolderAction = action("", () => {
    const folder = prompt(text[cfg.language].folderPrompt)?.trim().slice(0, 40);
    if (!folder || cfg.folders.some((name) => name.toLowerCase() === folder.toLowerCase())) return;
    cfg.folders.push(folder);
    save();
    sync();
    siteFolder.value = folder;
    deleteFolderAction.disabled = false;
  });
  const deleteFolderAction = action("", () => {
    const folder = siteFolder.value;
    if (!folder || folder === DEFAULT_FOLDER) return;
    cfg.folders = cfg.folders.filter((name) => name !== folder);
    cfg.sites.forEach((site) => { if (site.folder === folder) site.folder = DEFAULT_FOLDER; });
    save();
    sync();
  });
  const siteManager = el("section", { id: "site-manager" },
    siteManagementTitle,
    el("label", {}, allSites, allSitesLabel),
    el("label", {}, folderLabel, siteFolder),
    el("label", {}, websiteLabel, siteInput),
    addCurrentSiteAction,
    addWebsiteAction,
    importWebsitesAction,
    createFolderAction,
    deleteFolderAction,
    siteList
  );
  const copyAction = action("", async () => {
    const x = Math.round(cfg.rx * innerWidth), y = Math.round(cfg.ry * innerHeight);
    const code = btoa(JSON.stringify({ ...cfg, x, y }));
    try { await navigator.clipboard.writeText(code); alert(text[cfg.language].copySuccess); }
    catch { prompt(text[cfg.language].copyPrompt, code); }
  });
  const importAction = action("", () => {
    const code = prompt(text[cfg.language].importPrompt);
    if (!code) return;
    try {
      cfg = normalize(JSON.parse(atob(code.trim())));
      save();
      sync();
      setOverlay();
      schedule();
      render();
    }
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
    el("label", {}, kbModeLabel, kbMode),
    siteManager,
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
    siteManagementTitle.textContent = strings.siteManagement;
    const [kbTitle, ...kbNames] = kbText[cfg.language] || kbText.en;
    kbModeLabel.textContent = kbTitle;
    kbNames.forEach((name, i) => { kbMode.options[i].textContent = name; });
    allSitesLabel.textContent = strings.allWebsites;
    websiteLabel.textContent = strings.website;
    folderLabel.textContent = strings.folder;
    siteInput.placeholder = strings.website;
    siteInput.setAttribute("aria-label", strings.website);
    mode.options[0].textContent = strings.icon;
    mode.options[1].textContent = strings.text;
    resetAction.textContent = strings.reset;
    copyAction.textContent = strings.copy;
    importAction.textContent = strings.import;
    closeAction.textContent = strings.close;
    addCurrentSiteAction.textContent = strings.addCurrentSite;
    addWebsiteAction.textContent = strings.addWebsite;
    importWebsitesAction.textContent = strings.importWebsites;
    createFolderAction.textContent = strings.createFolder;
    deleteFolderAction.textContent = strings.deleteFolder;
  }

  function addWebsite(value) {
    const host = normalizeWebsite(value);
    if (!host) return false;
    const folder = cfg.folders.includes(siteFolder.value) ? siteFolder.value : DEFAULT_FOLDER;
    const existing = cfg.sites.find((site) => site.host === host);
    if (existing) existing.folder = folder;
    else cfg.sites.push({ host, folder });
    return true;
  }

  function renderSites() {
    const selectedFolder = siteFolder.value;
    siteFolder.replaceChildren(...cfg.folders.map((name) =>
      el("option", { value: name, textContent: name })));
    siteFolder.value = cfg.folders.includes(selectedFolder) ? selectedFolder : DEFAULT_FOLDER;
    siteList.replaceChildren(...cfg.sites.map((site) => {
      const folder = el("select", {},
        ...cfg.folders.map((name) => el("option", { value: name, textContent: name })));
      folder.value = site.folder;
      folder.onchange = () => {
        site.folder = folder.value;
        save();
      };
      const remove = action("×", () => {
        cfg.sites = cfg.sites.filter((entry) => entry !== site);
        save();
        sync();
        setOverlay();
        schedule();
      });
      remove.setAttribute("aria-label", `${text[cfg.language].removeSite}: ${site.host}`);
      remove.title = text[cfg.language].removeSite;
      return el("div", { className: "site-row" },
        el("span", { textContent: site.host }),
        folder,
        remove
      );
    }));
  }

  function sync() {
    localize();
    size.value = cfg.size;
    opacity.value = cfg.opacity;
    mode.value = cfg.mode;
    language.value = cfg.language;
    restore.checked = cfg.restoreFullscreen;
    kbMode.value = cfg.kbMode;
    avoid.checked = !avoidOff;
    allSites.checked = cfg.allSites;
    renderSites();
    deleteFolderAction.disabled = siteFolder.value === DEFAULT_FOLDER;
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

    for (const node of cfg.kbMode === "shrink" ? [...chain].reverse() : []) {
      const r = node.getBoundingClientRect();
      if (r.height < innerHeight * 0.6 || r.bottom <= kb.top || kb.top - r.top < 150) continue;
      const stuck = chain.filter((n) => n.scrollHeight - n.scrollTop - n.clientHeight < 4);
      const lists = [...node.querySelectorAll("*")].filter((n) =>
        n.scrollTop > 0 && n.scrollHeight - n.scrollTop - n.clientHeight < 4);
      const panes = [...node.querySelectorAll("*")].filter((n) =>
        n !== editor && n.clientHeight >= 150 && scrollable(n));
      const mark = undo.length;
      let ok = attempt(() => {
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
      if (ok && panes.some((n) => n.clientHeight < 100)) {
        revert(mark);
        ok = false;
      }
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
    setOverlay();
    const kb = keyboardState();
    const editor = deepActive();
    if (!document.fullscreenElement || !siteEnabled() || avoidOff || !kb || !isEditable(editor)) {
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
  let viewportMeta = null;
  // Ask the browser to shrink the layout itself when the keyboard opens.
  function setNativeResize(want) {
    if (!want) {
      if (!viewportMeta) return;
      const { node, original, applied } = viewportMeta;
      if (original === null) node.remove();
      else if (node.content === applied) node.content = original;
      viewportMeta = null;
      return;
    }
    let node = [...document.querySelectorAll('meta[name="viewport"]')].pop();
    if (viewportMeta && viewportMeta.node === node && node.content === viewportMeta.applied) return;
    const created = !node;
    if (created) {
      node = el("meta", { name: "viewport", content: "width=device-width, initial-scale=1" });
      (document.head || html).append(node);
    }
    const original = created ? null : node.content;
    const parts = node.content.split(",").map((part) => part.trim())
      .filter((part) => part && !part.startsWith("interactive-widget"));
    node.content = [...parts, "interactive-widget=resizes-content"].join(", ");
    viewportMeta = { node, original, applied: node.content };
  }

  function setOverlay() {
    const active = Boolean(document.fullscreenElement) && siteEnabled() && !avoidOff;
    setNativeResize(active && cfg.kbMode === "native");
    if (!vk) return;
    const want = active && cfg.kbMode !== "native";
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
      if (!siteEnabled() || event.composedPath().includes(root)) return;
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
    if (!siteEnabled()) {
      alert(text[cfg.language].siteDisabled);
      return;
    }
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
  kbMode.onchange = () => {
    cfg.kbMode = kbMode.value;
    save();
    revert();
    restoreScroll();
    fitted = null;
    setOverlay();
    schedule();
  };
  siteFolder.onchange = () => { deleteFolderAction.disabled = siteFolder.value === DEFAULT_FOLDER; };
  allSites.onchange = () => {
    cfg.allSites = allSites.checked;
    save();
    setOverlay();
    schedule();
  };
  siteInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") addWebsiteAction.click();
  });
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
