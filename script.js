/* Renseigne l'URL déployée de votre Web App Apps Script */
const WEB_APP_URL = https://script.google.com/macros/s/AKfycby4a7qsGnEl8t7NIL_-ED8QO7kNOVPxkpRr3nb8GG-R5eWBHnKv9dYY32FitDvyM2cwIw/exec;

/* Helpers */
const $ = (q) => document.querySelector(q);
const toNum = (v, fallback=0) => {
  const x = parseFloat(v); return Number.isFinite(x) ? x : fallback;
};
const clamp = (x, min, max) => Math.min(Math.max(x, min), max);

/* Calculs */
function computeCharge(){
  const rpe = toNum($("#rpe").value);
  const dur = toNum($("#dureeMin").value);
  $("#charge").value = Math.round(rpe * dur);
}

function computeWellness(){
  const sleep   = toNum($("#sleepHours").value);          // h (0..∞)
  const fatigue = clamp(toNum($("#fatigue").value), 0, 5);
  const sore    = clamp(toNum($("#soreness").value), 0, 5);
  const stress  = clamp(toNum($("#stress").value), 0, 5);
  const mood    = clamp(toNum($("#mood").value), 0, 5);

  // Score 0..100. Barème simple : sommeil ramené /8h -> /5, plus inverses des charges négatives.
  const sleepScore5 = clamp((sleep / 8) * 5, 0, 5);
  const total5 = sleepScore5 + (5 - fatigue) + (5 - sore) + (5 - stress) + mood; // max 25
  const pct = Math.round((total5 / 25) * 100);
  $("#wellnessScore").value = pct;
}

function setStatus(msg, ok=false){
  const el = $("#status");
  el.textContent = msg;
  el.style.color = ok ? "#22c55e" : "#f59e0b";
}

/* Initialisation */
function init(){
  // Date du jour (locale)
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth()+1).padStart(2,"0");
  const dd = String(d.getDate()).padStart(2,"0");
  $("#date").value = `${yyyy}-${mm}-${dd}`;

  // Écoutes
  ["#rpe","#dureeMin"].forEach(id => $("#"+id.slice(1)).addEventListener("input", computeCharge));
  ["#sleepHours","#fatigue","#soreness","#stress","#mood"].forEach(id => $("#"+id.slice(1)).addEventListener("input", computeWellness));

  computeCharge();
  computeWellness();

  // PWA
  if ("serviceWorker" in navigator){
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  }
}

window.addEventListener("DOMContentLoaded", init);

/* Soumission */
document.addEventListener("submit", async (e) => {
  if (!(e.target && e.target.id === "suiviForm")) return;
  e.preventDefault();

  const payload = {
    timestamp: new Date().toISOString(),
    nom: $("#nom").value.trim(),
    equipe: $("#equipe").value.trim(),
    date: $("#date").value,
    typeSeance: $("#typeSeance").value.trim(),
    dureeMin: toNum($("#dureeMin").value),
    rpe: toNum($("#rpe").value),
    charge: toNum($("#charge").value),
    sleepHours: toNum($("#sleepHours").value),
    fatigue: toNum($("#fatigue").value),
    soreness: toNum($("#soreness").value),
    stress: toNum($("#stress").value),
    mood: toNum($("#mood").value),
    wellnessScore: toNum($("#wellnessScore").value),
    pains: $("#pains").value.trim(),
    commentaires: $("#commentaires").value.trim()
  };

  if (!WEB_APP_URL || WEB_APP_URL.includes("PASTE_YOUR")){
    setStatus("⚠️ Renseigne d'abord l'URL de ta Web App (script.js).", false);
    return;
  }

  try {
    setStatus("Envoi…", true);
    const res = await fetch(WEB_APP_URL, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(payload),
      redirect: "follow",
      mode: "cors"
    });
    const json = await res.json();
    if (json && json.status === "ok"){
      setStatus("✅ Données enregistrées !", true);
      e.target.reset();
      init(); // remettre date et recalc
    } else {
      throw new Error(json && json.error ? json.error : "Réponse inattendue");
    }
  } catch(err){
    console.error(err);
    setStatus("Erreur d'envoi : " + err.message, false);
  }
});
