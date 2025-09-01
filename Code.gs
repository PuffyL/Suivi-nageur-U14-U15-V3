/**
 * Backend Google Apps Script pour recevoir les données et les écrire dans le Google Sheets.
 * Déploie en tant que Web App : Exécuter en tant que « Moi », accès à « Tout le monde ayant le lien ».
 * Feuille attendue : onglet 'Données' avec en-têtes suivants :
 *  Timestamp | Nom | Équipe | Date | Type séance | Durée (min) | RPE | Charge | Sommeil (h) |
 *  Fatigue (0-5) | Courbatures (0-5) | Stress (0-5) | Humeur (0-5) | Score bien-être (%) | Douleurs | Commentaires
 */

const CONFIG = {
  SPREADSHEET_ID: null, // (optionnel) si null, utilisera le classeur courant
  SHEET_NAME: "Données",
  ALLOW_ORIGINS: ["*"], // ou remplace par ["https://ton-domaine.fr"]
};

function _getSheet(){
  const ss = CONFIG.SPREADSHEET_ID
    ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh){
    sh = ss.insertSheet(CONFIG.SHEET_NAME);
    sh.appendRow([
      "Timestamp","Nom","Équipe","Date","Type séance","Durée (min)","RPE","Charge",
      "Sommeil (h)","Fatigue (0-5)","Courbatures (0-5)","Stress (0-5)","Humeur (0-5)",
      "Score bien-être (%)","Douleurs","Commentaires"
    ]);
  }
  return sh;
}

function doOptions(e){
  return _cors(JsonOutput({ status: "ok" }));
}

function doGet(e){
  return _cors(JsonOutput({ status: "ok" }));
}

function doPost(e){
  try{
    const dataStr = e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(dataStr);

    const sh = _getSheet();
    const row = [
      new Date(),
      data.nom || "",
      data.equipe || "",
      data.date || "",
      data.typeSeance || "",
      Number(data.dureeMin) || 0,
      Number(data.rpe) || 0,
      Number(data.charge) || 0,
      Number(data.sleepHours) || 0,
      Number(data.fatigue) || 0,
      Number(data.soreness) || 0,
      Number(data.stress) || 0,
      Number(data.mood) || 0,
      Number(data.wellnessScore) || 0,
      data.pains || "",
      data.commentaires || ""
    ];
    sh.appendRow(row);

    return _cors(JsonOutput({ status: "ok" }));
  } catch(err){
    return _cors(JsonOutput({ status: "error", error: String(err) }), 500);
  }
}

/** Utilitaires sortie JSON + CORS */
function JsonOutput(obj){
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function _cors(output, statusCode){
  const res = output || ContentService.createTextOutput("");
  const headers = {
    "Access-Control-Allow-Origin": CONFIG.ALLOW_ORIGINS.join(",") || "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
  const response = HtmlService.createHtmlOutput(res.getContent());
  Object.keys(headers).forEach(k => response.addMetaTag(k, headers[k]));
  const blob = Utilities.newBlob(response.getContent(), "application/json", "x.json");
  const final = ContentService.createTextOutput(blob.getDataAsString())
    .setMimeType(ContentService.MimeType.JSON);
  if (statusCode){ /* Apps Script ne permet pas de setStatusCode directement */ }
  return final;
}
