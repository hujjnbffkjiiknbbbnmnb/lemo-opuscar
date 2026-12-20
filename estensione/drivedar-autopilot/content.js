/* DriveDar Auto-Pilot, versione 0.1
   Regole di sicurezza (non cambiano mai):
   - non preme MAI Invia, Conferma, Avanti o altri pulsanti della pagina;
   - non scrive nei campi password, nei codici (OTP, SPID, CIE) né nei campi nascosti;
   - i dati restano solo in questo pannello, in memoria: si cancellano con "Svuota" o dopo 20 minuti. */
(() => {
  if (window.top !== window || document.getElementById("dd-autopilot-host")) return;

  const CAMPI = [
    { k: "nome", et: "Nome", rx: /(^|\s)nome(\s|$)/, no: /cognome|utente|comune|file|societ|ragione|nato|padre|madre/ },
    { k: "cognome", et: "Cognome", rx: /cognome/ },
    { k: "cf", et: "Codice fiscale", rx: /codice\s*fiscale|\bcf\b/ },
    { k: "nasc", et: "Data di nascita", rx: /data.{0,15}nascita|nato\s*il|nascita.{0,5}data/, data: true },
    { k: "nascC", et: "Comune di nascita", rx: /(comune|luogo|citta).{0,15}nascita|nato\s*a\b/ },
    { k: "via", et: "Residenza", rx: /indirizzo|(^|\s)via(\s|$)|residenza.{0,10}(via|indirizzo)/, no: /email|mail|pec|web/ },
    { k: "com", et: "Comune", rx: /comune.{0,15}residenza|residenza.{0,15}comune|(^|\s)comune(\s|$)|(^|\s)citta(\s|$)/, no: /nascita/ },
    { k: "cap", et: "CAP", rx: /(^|\s)cap(\s|$)|codice\s*postale/ },
    { k: "tel", et: "Telefono", rx: /telefono|cellulare|\btel\b/ }
  ];
  const ETICHETTE = { "nome": "nome", "cognome": "cognome", "codice fiscale": "cf", "data di nascita": "nasc",
    "comune di nascita": "nascC", "residenza": "via", "comune": "com", "cap": "cap", "telefono": "tel" };

  let dati = {};            // k -> valore
  let ultimo = null;        // ultimo campo toccato dall'utente nella pagina
  let timer = null;

  const host = document.createElement("div");
  host.id = "dd-autopilot-host";
  host.style.cssText = "all:initial;position:fixed;z-index:2147483647;right:0;top:80px;font-family:system-ui,-apple-system,Segoe UI,sans-serif";
  const sh = host.attachShadow({ mode: "open" });
  sh.innerHTML = `
  <style>
    *{box-sizing:border-box;font-family:inherit}
    .tab{display:block;background:#12294F;color:#FFD60A;border:0;border-radius:14px 0 0 14px;padding:12px 10px;font-weight:800;font-size:14px;cursor:pointer;writing-mode:vertical-rl;box-shadow:0 6px 20px rgba(0,0,0,.3)}
    .pan{display:none;width:340px;max-height:86vh;overflow:auto;background:#fff;color:#12294F;border-radius:16px 0 0 16px;box-shadow:0 10px 40px rgba(0,0,0,.35);padding:14px}
    .open .pan{display:block}.open .tab{display:none}
    h3{margin:0 0 4px;font-size:17px}p{margin:6px 0;font-size:13.5px;line-height:1.4}
    .sicuro{background:#FFF4C2;border-radius:10px;padding:8px 10px;font-size:12.5px}
    textarea{width:100%;height:90px;border:2px solid #CBD5E6;border-radius:10px;padding:8px;font-size:13px;resize:vertical}
    button.b{border:0;border-radius:10px;padding:10px 12px;font-weight:800;font-size:14px;cursor:pointer;background:#12294F;color:#FFD60A;width:100%;margin-top:8px}
    button.g{background:#E7EDF7;color:#12294F}
    button.x{float:right;background:none;border:0;font-size:22px;cursor:pointer;color:#12294F}
    .r{display:flex;gap:6px;align-items:center;border-top:1px solid #E7EDF7;padding:7px 0;font-size:13.5px}
    .r b{width:92px;flex:none;font-size:12.5px;color:#4A5B7A}.r span{flex:1;word-break:break-word}
    .r button{border:0;border-radius:8px;background:#FFD60A;color:#12294F;font-weight:800;padding:6px 9px;cursor:pointer}
    .msg{font-weight:800;font-size:13px;min-height:18px;margin-top:6px}
  </style>
  <button class="tab" id="t">DriveDar</button>
  <div class="pan">
    <button class="x" id="c" aria-label="Chiudi">×</button>
    <h3>DriveDar · compilazione assistita</h3>
    <div class="sicuro">Controlla tu ogni campo e premi tu «Invia». Io non premo mai nessun pulsante e non tocco password o codici.</div>
    <p><b>1.</b> In DriveDar Gestione apri la pratica e tocca «Copia tutta la scheda». <b>2.</b> Incolla qui sotto.</p>
    <textarea id="in" placeholder="Nome: ...&#10;Cognome: ...&#10;Codice fiscale: ..."></textarea>
    <button class="b g" id="inc">Incolla dagli appunti</button>
    <button class="b" id="uso">Usa questi dati</button>
    <div id="lista"></div>
    <div id="az" style="display:none">
      <p><b>3.</b> Tocca un campo del Portale, poi «Inserisci» accanto al dato. Oppure:</p>
      <button class="b" id="auto">Compila i campi che riconosco</button>
      <button class="b g" id="salva">Salva la cartella sul PC</button>
      <button class="b g" id="vuota">Svuota tutto</button>
    </div>
    <div class="msg" id="m"></div>
  </div>`;
  document.documentElement.appendChild(host);
  const $ = (s) => sh.querySelector(s);
  const msg = (t) => { $("#m").textContent = t; };

  // la classe "open" sta sul contenitore interno: sposto il contenuto dello shadow in un wrapper
  const wrap = document.createElement("div");
  while (sh.childNodes.length) wrap.appendChild(sh.childNodes[0]);
  sh.appendChild(wrap);
  $("#t").onclick = () => wrap.classList.add("open");
  $("#c").onclick = () => wrap.classList.remove("open");

  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

  function leggi(testo) {
    const o = {};
    String(testo || "").split(/\r?\n/).slice(0, 30).forEach((r) => {
      const i = r.indexOf(":"); if (i < 1) return;
      const k = ETICHETTE[norm(r.slice(0, i))]; const v = r.slice(i + 1).trim().slice(0, 120);
      if (k && v) o[k] = v;
    });
    if (o.cf) o.cf = o.cf.replace(/\s/g, "").toUpperCase();
    return o;
  }

  function disegna() {
    const L = CAMPI.filter((c) => dati[c.k]);
    $("#lista").innerHTML = L.map((c) => `<div class="r"><b>${c.et}</b><span></span><button data-k="${c.k}">Inserisci</button></div>`).join("");
    $("#lista").querySelectorAll(".r").forEach((r, i) => { r.querySelector("span").textContent = dati[L[i].k]; });
    $("#lista").querySelectorAll("button").forEach((b) => b.onclick = () => inserisci(ultimo, b.dataset.k, true));
    $("#az").style.display = L.length ? "block" : "none";
    clearTimeout(timer); if (L.length) timer = setTimeout(svuota, 20 * 60 * 1000);
  }

  function svuota() { dati = {}; $("#in").value = ""; disegna(); msg("Dati cancellati."); }

  const vietato = (el) => {
    if (!el || !el.tagName) return true;
    const t = (el.type || "").toLowerCase(), tag = el.tagName.toLowerCase();
    if (!["input", "textarea", "select"].includes(tag)) return true;
    if (["password", "hidden", "file", "checkbox", "radio", "submit", "button", "image", "reset"].includes(t)) return true;
    if (el.disabled || el.readOnly) return true;
    const id = etichetta(el);
    return /password|passwd|otp|spid|\bcie\b|\bpin\b|token|captcha|codice di (conferma|verifica|sicurezza)|one time|monouso/.test(id);
  };

  function etichetta(el) {
    const p = [];
    if (el.id) { const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l) p.push(l.textContent); }
    const lc = el.closest("label"); if (lc) p.push(lc.textContent);
    p.push(el.getAttribute("aria-label"), el.placeholder, el.name, el.id);
    const lb = el.getAttribute("aria-labelledby"); if (lb) lb.split(/\s+/).forEach((i) => { const n = document.getElementById(i); if (n) p.push(n.textContent); });
    return norm(p.join(" "));
  }

  function scrivi(el, v) {
    const tag = el.tagName.toLowerCase();
    if (tag === "select") {
      const o = [...el.options].find((x) => norm(x.text) === norm(v) || norm(x.value) === norm(v));
      if (!o) return false; el.value = o.value;
    } else {
      const proto = tag === "textarea" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
    }
    ["input", "change", "blur"].forEach((e) => el.dispatchEvent(new Event(e, { bubbles: true })));
    el.style.outline = "3px solid #FFD60A"; el.style.outlineOffset = "1px";
    return true;
  }

  function valorePer(c, el) {
    let v = dati[c.k]; if (!v) return null;
    if (c.data && (el.type || "").toLowerCase() === "date") { const m = v.match(/^(\d{2})\/(\d{2})\/(\d{4})$/); if (!m) return null; v = `${m[3]}-${m[2]}-${m[1]}`; }
    return v;
  }

  function inserisci(el, k, singolo) {
    if (vietato(el)) { if (singolo) msg("Prima tocca il campo del Portale da riempire."); return false; }
    const c = CAMPI.find((x) => x.k === k); const v = valorePer(c, el);
    if (v === null) { msg("Questo dato non ha il formato giusto per quel campo."); return false; }
    if (!scrivi(el, v)) { msg("Quel campo non accetta questo valore."); return false; }
    if (singolo) msg("Inserito: " + c.et + ". Controllalo."); return true;
  }

  function auto() {
    const campi = [...document.querySelectorAll("input,textarea,select")].filter((e) => !vietato(e) && e.offsetParent !== null && !e.value);
    let n = 0; const usati = new Set();
    campi.forEach((el) => {
      const et = etichetta(el);
      const c = CAMPI.find((x) => !usati.has(x.k) && dati[x.k] && x.rx.test(et) && !(x.no && x.no.test(et)));
      if (c && inserisci(el, c.k, false)) { usati.add(c.k); n++; }
    });
    msg(n ? `Compilati ${n} campi (evidenziati in giallo). Controllali tutti.` : "Non ho riconosciuto campi da compilare in questa pagina. Usa «Inserisci».");
  }

  document.addEventListener("focusin", (e) => {
    const t = e.composedPath ? e.composedPath()[0] : e.target;
    if (t && t !== host && !vietato(t)) ultimo = t;
  }, true);

  $("#inc").onclick = async () => {
    try { $("#in").value = await navigator.clipboard.readText(); msg("Incollato. Ora tocca «Usa questi dati»."); }
    catch (e) { msg("Il browser non permette l'incolla automatica: incolla a mano (Ctrl+V) nella casella."); }
  };
  $("#uso").onclick = () => {
    dati = leggi($("#in").value);
    if (!Object.keys(dati).length) { msg("Non trovo dati. Copia la scheda da DriveDar Gestione."); return disegna(); }
    $("#in").value = ""; disegna(); msg("Dati pronti.");
  };
  $("#auto").onclick = auto;
  $("#vuota").onclick = svuota;
  $("#salva").onclick = () => {
    const txt = CAMPI.filter((c) => dati[c.k]).map((c) => c.et + ": " + dati[c.k]).join("\n");
    chrome.runtime.sendMessage({ type: "salva-scheda", nome: dati.nome, cognome: dati.cognome, pratica: "Rinnovo patente", testo: txt }, (r) => {
      msg(r && r.ok ? "Salvata nei Download: " + r.file : "Non sono riuscito a salvare" + (r && r.errore ? ": " + r.errore : "."));
    });
  };
})();
