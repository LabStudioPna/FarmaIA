/* ==========================================================================
   FARMAIA — PWA INSTALLER + SOPORTE RÁPIDO 24/7 (LABStudio.pna)
   ========================================================================== */
(function () {
  if (window.__labPwaWidgetLoaded) return;
  window.__labPwaWidgetLoaded = true;

  const BRAND = "FarmaIA";
  const ACCENT = "#0D9488";
  const WA_LINK = "https://wa.me/5493435344597?text=Hola%2C%20necesito%20ayuda%20con%20FarmaIA";
  const GUIA_URL = "./guia-completa.html";
  const TERMINOS_URL = "./terminos.html";
  const APP_URL = "./agente-farmacia.html";

  // 1. Registrar Service Worker para PWA instalable y caché offline
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // 2. Capturar evento de instalación PWA
  let deferredPrompt = null;
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    document.querySelectorAll("[data-install-pwa], #landingInstallPwaBtn, #installPwaBtn").forEach((b) => {
      b.style.display = "inline-flex";
    });
  });

  async function triggerInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (_) {}
      deferredPrompt = null;
      return;
    }
    if (isIOS) {
      alert("Para instalar " + BRAND + " en iPhone/iPad: tocá el botón Compartir en Safari y elegí \"Agregar a pantalla de inicio\".");
      return;
    }
    alert("Para instalar " + BRAND + " como App: abrí el menú del navegador (⋮) y tocá \"Instalar aplicación\" o \"Agregar a pantalla principal\".");
  }

  window.__triggerPwaInstall = triggerInstall;

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-install-pwa], #landingInstallPwaBtn, #installPwaBtn");
    if (btn) {
      e.preventDefault();
      triggerInstall();
    }
  });

  // 3. Widget flotante de ayuda rápida + instalación PWA
  const style = document.createElement("style");
  style.textContent = `
    .lab-fab-wrap{position:fixed;right:18px;bottom:18px;z-index:9990;font-family:Inter,system-ui,-apple-system,sans-serif}
    .lab-fab-btn{display:inline-flex;align-items:center;gap:8px;background:${ACCENT};color:#fff;border:none;border-radius:999px;padding:11px 16px;font-weight:700;font-size:13.5px;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,.28);transition:transform .15s}
    .lab-fab-btn:hover{transform:translateY(-2px)}
    .lab-fab-panel{position:fixed;right:18px;bottom:74px;width:min(340px,calc(100vw - 32px));background:#0F172A;color:#F1F5F9;border:1px solid rgba(255,255,255,.14);border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.45);padding:16px;display:none;z-index:9991}
    .lab-fab-panel.open{display:block}
    .lab-fab-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
    .lab-fab-title{font-weight:800;font-size:14.5px}
    .lab-fab-close{background:none;border:none;color:#94A3B8;font-size:18px;cursor:pointer;padding:2px 6px}
    .lab-fab-desc{font-size:12.5px;color:#94A3B8;margin-bottom:12px;line-height:1.5}
    .lab-fab-actions{display:grid;gap:8px}
    .lab-fab-link{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#F8FAFC;text-decoration:none;font-size:13px;font-weight:600;cursor:pointer;text-align:left}
    .lab-fab-link:hover{background:rgba(255,255,255,.12)}
    .lab-fab-link.primary{background:${ACCENT};border-color:transparent;color:#fff}
  `;
  document.head.appendChild(style);

  const wrap = document.createElement("div");
  wrap.className = "lab-fab-wrap";
  wrap.innerHTML = `
    <div class="lab-fab-panel" id="labFabPanel" role="dialog" aria-label="Ayuda rápida ${BRAND}">
      <div class="lab-fab-head">
        <span class="lab-fab-title">💬 Ayuda · ${BRAND}</span>
        <button type="button" class="lab-fab-close" id="labFabClose" aria-label="Cerrar">✕</button>
      </div>
      <div class="lab-fab-desc">Accesos rápidos a la app, guía completa, instalación PWA y soporte directo con LABStudio.pna.</div>
      <div class="lab-fab-actions">
        <a class="lab-fab-link primary" href="${WA_LINK}" target="_blank" rel="noopener"><span>💬 Escribir por WhatsApp</span><span>→</span></a>
        ${!isStandalone ? '<button type="button" class="lab-fab-link" id="labFabInstall"><span>📲 Instalar como App (PWA)</span><span>↓</span></button>' : ''}
        <a class="lab-fab-link" href="${GUIA_URL}"><span>📚 Guía Completa</span><span>→</span></a>
        <a class="lab-fab-link" href="${APP_URL}"><span>🚀 Abrir Aplicación</span><span>→</span></a>
        <a class="lab-fab-link" href="${TERMINOS_URL}"><span>🔒 Términos y Privacidad</span><span>→</span></a>
      </div>
    </div>
    <button type="button" class="lab-fab-btn" id="labFabToggle" aria-expanded="false">💬 Ayuda</button>
  `;
  document.body.appendChild(wrap);

  const panel = document.getElementById("labFabPanel");
  const toggle = document.getElementById("labFabToggle");
  const closeBtn = document.getElementById("labFabClose");
  const installBtn = document.getElementById("labFabInstall");
  function setOpen(v) {
    panel.classList.toggle("open", v);
    toggle.setAttribute("aria-expanded", String(v));
  }
  toggle.addEventListener("click", () => setOpen(!panel.classList.contains("open")));
  closeBtn.addEventListener("click", () => setOpen(false));
  if (installBtn) installBtn.addEventListener("click", triggerInstall);
})();
