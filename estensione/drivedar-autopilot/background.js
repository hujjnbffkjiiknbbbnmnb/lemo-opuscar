// Salva la scheda in una cartella dentro "Download/DriveDar/Cognome_Nome/...".
// Non legge nulla dalle pagine: riceve solo il testo che gli passa il pannello.
const pulisci = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^A-Za-z0-9 _-]/g, "").trim().replace(/\s+/g, "_").slice(0, 40) || "senza_nome";

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!msg || msg.type !== "salva-scheda") return;
  if (!sender.tab || !/^https:\/\/www\.ilportaledellautomobilista\.it\//.test(sender.tab.url || "")) return;
  const cartella = pulisci(msg.cognome) + "_" + pulisci(msg.nome);
  const tipo = pulisci(msg.pratica || "Rinnovo patente");
  const oggi = new Date().toISOString().slice(0, 10);
  const nomeFile = `DriveDar/${cartella}/${tipo}_${oggi}/scheda.txt`;
  const testo = String(msg.testo || "").slice(0, 5000);
  chrome.downloads.download({
    url: "data:text/plain;charset=utf-8," + encodeURIComponent(testo),
    filename: nomeFile,
    conflictAction: "uniquify",
    saveAs: false
  }, (id) => reply({ ok: !chrome.runtime.lastError && id !== undefined, file: nomeFile, errore: chrome.runtime.lastError && chrome.runtime.lastError.message }));
  return true;
});
