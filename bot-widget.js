/* ==========================================================================
   FARMAIA — AGENTE DE SOPORTE 24/7 + INSTALADOR PWA (LABStudio.pna)
   ========================================================================== */
(function () {
  if (window.__labAgent247Loaded) return;
  window.__labAgent247Loaded = true;

  const CFG = {"name": "FarmaIA", "accent": "#0D9488", "accent2": "#0F766E", "wa": "https://wa.me/5493435344597?text=Hola%2C%20necesito%20ayuda%20con%20FarmaIA", "welcome": "¡Hola! Soy el Agente 24/7 de FarmaIA. Preguntame sobre copagos por obra social, interacciones medicamentosas, trazabilidad ANMAT o instalación de la App.", "chips": ["Cálculo de copagos", "Interacciones y alergias", "Trazabilidad ANMAT", "¿Cómo instalo la App?"], "fallback": "Podés abrir el Agente Farmacéutico, revisar la Guía Completa o escribirnos por WhatsApp (+54 9 3435 344597) o a labstudio.pna@gmail.com.", "kb": [{"k": ["copago", "obra social", "osde", "pami", "cobertura", "receta"], "a": "FarmaIA calcula el copago exacto por obra social y prepaga (OSDE, PAMI, IOMA, IOSPER y más) y permite validar recetas desde foto o texto en mostrador."}, {"k": ["interaccion", "alergia", "duplicidad", "generico", "vademecum"], "a": "Detecta interacciones medicamentosas, alergias cruzadas y duplicidad terapéutica al instante, además de comparar genéricos por monodroga."}, {"k": ["anmat", "trazabilidad", "stock", "producto"], "a": "Incluye soporte de consultas de trazabilidad ANMAT y vademécum. Como asistente clínico de mostrador no reemplaza tu sistema de facturación ni el inventario de droguería."}, {"k": ["instalar", "app", "pwa", "celular", "android", "iphone"], "a": "Tocá '📲 App' arriba en este chat para instalar FarmaIA en tu celular o mostrador y validar recetas sacándoles foto."}, {"k": ["precio", "plan", "gratis", "prueba", "contacto", "mail"], "a": "Podés empezar la prueba desde el Agente Farmacéutico o consultarnos por WhatsApp (+54 9 3435 344597) y labstudio.pna@gmail.com."}]};
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIOS = (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !window.MSStream;
  let deferredPrompt = window.__labDeferredPrompt || null;

  // 1. Service Worker (PWA)
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {});
    });
  }

  
  window.addEventListener("lab-pwa-ready", () => {
    if (window.__labDeferredPrompt) {
      deferredPrompt = window.__labDeferredPrompt;
      document.querySelectorAll("[data-install-pwa], #landingInstallPwaBtn, #installPwaBtn, #appInstallPwaBtn, #campoPwaBtn").forEach((b) => {
        if (b) b.style.display = "inline-flex";
      });
    }
  });
  if (window.__labDeferredPrompt) {
    deferredPrompt = window.__labDeferredPrompt;
  }
window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    document.querySelectorAll("[data-install-pwa], #landingInstallPwaBtn, #installPwaBtn").forEach((b) => {
      b.style.display = "inline-flex";
    });
  });

  function openInstallModal() {
    let m = document.getElementById("lab-pwa-modal");
    if (!m) {
      m = document.createElement("div");
      m.id = "lab-pwa-modal";
      m.innerHTML = `<div class="lab-m-card">
        <div class="lab-m-head"><strong>📲 Instalar ${CFG.name} como App</strong><button type="button" id="labMClose" aria-label="Cerrar">✕</button></div>
        <div id="labMBody" style="font-size:13.5px;line-height:1.6;color:#CBD5E1;"></div>
      </div>`;
      document.body.appendChild(m);
      m.addEventListener("click", (e) => { if (e.target === m || e.target.id === "labMClose") m.classList.remove("open"); });
    }
    const body = document.getElementById("labMBody");
    if (isStandalone) {
      body.innerHTML = `<p style="color:#34D399;font-weight:700;">✓ Ya estás usando ${CFG.name} instalada como App.</p>`;
    } else if (isIOS) {
      body.innerHTML = `<p>En iPhone / iPad (Safari) instalala en 10 segundos:</p>
        <ol style="margin:8px 0 0 18px;"><li>Tocá el botón <strong>Compartir</strong> abajo en Safari.</li><li>Elegí <strong>"Agregar a inicio"</strong>.</li><li>Confirmá <strong>"Agregar"</strong> arriba a la derecha.</li></ol>`;
    } else {
      body.innerHTML = `<p>En Android (Chrome) o PC (Chrome / Edge) instalala en 1 toque:</p>
        <ol style="margin:8px 0 0 18px;"><li>Tocá el menú <strong>⋮</strong> o el ícono de instalar en la barra de direcciones.</li><li>Elegí <strong>"Instalar aplicación"</strong> o <strong>"Agregar a pantalla principal"</strong>.</li></ol>`;
    }
    m.classList.add("open");
  }

  async function triggerInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (_) {}
      deferredPrompt = null;
      return;
    }
    openInstallModal();
  }

  window.__triggerPwaInstall = triggerInstall;
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-install-pwa], #landingInstallPwaBtn, #installPwaBtn");
    if (btn) { e.preventDefault(); triggerInstall(); }
  });

  // 2. Smart 24/7 response engine (keyword-scored domain KB + instant fallback)
  function answerLocally(raw) {
    const q = (raw || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    let best = null;
    let bestScore = 0;
    for (const item of CFG.kb) {
      let sc = 0;
      for (const kw of item.k) {
        if (q.includes(kw)) sc += kw.length > 4 ? 3 : 2;
      }
      if (sc > bestScore) { bestScore = sc; best = item; }
    }
    if (best && bestScore >= 2) return best.a;
    return CFG.fallback;
  }

  // 3. Styles
  const style = document.createElement("style");
  style.textContent = `
    #lab-agent-btn{position:fixed;right:18px;bottom:18px;z-index:10050;display:inline-flex;align-items:center;gap:9px;padding:11px 16px;border-radius:999px;cursor:pointer;background:linear-gradient(135deg,${CFG.accent},${CFG.accent2});color:#fff;font-family:Inter,system-ui,sans-serif;font-size:13.5px;font-weight:700;border:1px solid rgba(255,255,255,.24);box-shadow:0 12px 30px rgba(0,0,0,.38);transition:transform .18s ease}
    #lab-agent-btn:hover{transform:translateY(-2px) scale(1.02)}
    #lab-agent-btn .dot{width:8px;height:8px;border-radius:50%;background:#4ADE80;box-shadow:0 0 0 3px rgba(74,222,128,.28)}
    #lab-agent-box{position:fixed;right:18px;bottom:74px;width:min(370px,calc(100vw - 28px));max-height:min(540px,calc(100vh - 104px));display:none;flex-direction:column;background:#0C131F;color:#F1F5F9;border:1px solid rgba(255,255,255,.14);border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.55);overflow:hidden;z-index:10051;font-family:Inter,system-ui,sans-serif}
    #lab-agent-box.open{display:flex}
    .lab-a-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:13px 15px;background:linear-gradient(135deg,${CFG.accent},${CFG.accent2});color:#fff}
    .lab-a-head strong{font-size:14px;display:block}
    .lab-a-head small{font-size:11px;opacity:.9}
    .lab-a-hbtns{display:flex;gap:6px;align-items:center}
    .lab-a-hbtn{background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.22);color:#fff;border-radius:8px;padding:5px 8px;font-size:11.5px;font-weight:700;cursor:pointer}
    .lab-a-feed{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#0B111C}
    .lab-msg{max-width:88%;padding:10px 12px;border-radius:12px;font-size:13px;line-height:1.5;white-space:pre-line}
    .lab-msg.bot{align-self:flex-start;background:#162033;border:1px solid rgba(255,255,255,.08);color:#E2E8F0}
    .lab-msg.user{align-self:flex-end;background:${CFG.accent};color:#fff}
    .lab-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px;background:#0B111C}
    .lab-chip{background:#162033;border:1px solid rgba(255,255,255,.14);color:#E2E8F0;border-radius:999px;padding:5px 10px;font-size:11.5px;cursor:pointer;transition:border-color .15s}
    .lab-chip:hover{border-color:${CFG.accent};color:#fff}
    .lab-a-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.1);background:#0F172A}
    .lab-a-form input{flex:1;background:#162033;border:1px solid rgba(255,255,255,.14);color:#F8FAFC;border-radius:10px;padding:9px 11px;font-size:13px;outline:none}
    .lab-a-form input:focus{border-color:${CFG.accent}}
    .lab-a-form button{background:${CFG.accent};color:#fff;border:none;border-radius:10px;padding:0 14px;font-weight:700;font-size:13px;cursor:pointer}
    .lab-a-foot{display:flex;justify-content:space-between;align-items:center;padding:8px 13px;background:#090F1A;border-top:1px solid rgba(255,255,255,.08);font-size:11.5px}
    .lab-a-foot a{color:#94A3B8;text-decoration:none;font-weight:600}
    .lab-a-foot a:hover{color:#fff}
    #lab-pwa-modal{position:fixed;inset:0;background:rgba(0,0,0,.65);display:none;place-items:center;z-index:10060;padding:16px}
    #lab-pwa-modal.open{display:grid}
    .lab-m-card{width:min(400px,100%);background:#0F172A;border:1px solid rgba(255,255,255,.16);border-radius:16px;padding:18px;color:#F8FAFC;font-family:Inter,system-ui,sans-serif}
    .lab-m-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
    .lab-m-head button{background:none;border:none;color:#94A3B8;font-size:18px;cursor:pointer}
  `;
  document.head.appendChild(style);

  // 4. DOM
  const launcher = document.createElement("button");
  launcher.id = "lab-agent-btn";
  launcher.type = "button";
  launcher.setAttribute("aria-expanded", "false");
  launcher.innerHTML = `<span class="dot" aria-hidden="true"></span><span>Agente 24/7</span>`;

  const box = document.createElement("div");
  box.id = "lab-agent-box";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Agente 24/7 " + CFG.name);
  box.innerHTML = `
    <div class="lab-a-head">
      <div><strong>🤖 Agente 24/7 · ${CFG.name}</strong><small>● En línea · Respuesta instantánea</small></div>
      <div class="lab-a-hbtns">
        ${!isStandalone ? '<button type="button" class="lab-a-hbtn" id="labAInstall" title="Instalar como App">📲 App</button>' : ''}
        <button type="button" class="lab-a-hbtn" id="labAClose" aria-label="Cerrar">✕</button>
      </div>
    </div>
    <div class="lab-a-feed" id="labAFeed"></div>
    <div class="lab-chips" id="labAChips"></div>
    <form class="lab-a-form" id="labAForm">
      <input type="text" id="labAInput" placeholder="Escribí tu consulta sobre ${CFG.name}..." autocomplete="off" />
      <button type="submit">Enviar</button>
    </form>
    <div class="lab-a-foot">
      <a href="${CFG.wa}" target="_blank" rel="noopener">💬 Hablar por WhatsApp</a>
      <a href="./guia-completa.html">📚 Guía</a>
      <a href="./terminos.html">🔒 Términos</a>
    </div>
  `;

  document.body.appendChild(box);
  document.body.appendChild(launcher);

  const feed = document.getElementById("labAFeed");
  const chipsEl = document.getElementById("labAChips");
  const input = document.getElementById("labAInput");

  function addMsg(text, who) {
    const div = document.createElement("div");
    div.className = "lab-msg " + who;
    div.textContent = text;
    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
  }

  addMsg(CFG.welcome, "bot");

  CFG.chips.forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lab-chip";
    b.textContent = c;
    b.addEventListener("click", () => handleAsk(c));
    chipsEl.appendChild(b);
  });

  function handleAsk(q) {
    const clean = (q || "").trim();
    if (!clean) return;
    addMsg(clean, "user");
    setTimeout(() => addMsg(answerLocally(clean), "bot"), 180);
  }

  document.getElementById("labAForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value;
    input.value = "";
    handleAsk(q);
  });

  function setOpen(open) {
    box.classList.toggle("open", open);
    launcher.setAttribute("aria-expanded", String(open));
    if (open) setTimeout(() => input.focus(), 60);
  }
  launcher.addEventListener("click", () => setOpen(!box.classList.contains("open")));
  document.getElementById("labAClose").addEventListener("click", () => setOpen(false));
  const inst = document.getElementById("labAInstall");
  if (inst) inst.addEventListener("click", triggerInstall);
})();
