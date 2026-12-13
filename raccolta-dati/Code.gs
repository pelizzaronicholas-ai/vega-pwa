// Google Apps Script: riceve i risultati e li scrive in un foglio nella cartella "VEGA_dati"
const FIELDS = ["v","uid","date","ammo","bcModel","dist","measuredMrad","predictedMrad","mv","tempC","pressureHpa","altM","scopeH","zeroM","humidity","rifle","barrelIn","optic","profileId"];
const PROFILE_FIELDS = ["v","uid","date","profileId","rifle","barrelIn","optic","scopeUnit","clickValue","ammo","bcModel","bc","mv","scopeH","zeroM","twistCm"];
const MAX_ROWS = 50000;

// Da eseguire una volta a mano dall'editor: crea cartella e foglio
function setup() {
  const folder = DriveApp.createFolder("VEGA_dati");
  const ss = SpreadsheetApp.create("risultati");
  DriveApp.getFileById(ss.getId()).moveTo(folder);
  ss.getSheets()[0].setName("risultati").appendRow(["ricevuto"].concat(FIELDS));
  ss.insertSheet("profili").appendRow(["ricevuto"].concat(PROFILE_FIELDS));
  PropertiesService.getScriptProperties().setProperty("SHEET_ID", ss.getId());
}

// Niente formule iniettate nel foglio
function clean(v) {
  if (typeof v === "number") return isFinite(v) ? v : "";
  if (typeof v !== "string") return "";
  return v.slice(0, 80).replace(/^[=+\-@]/, "'$&");
}

function doPost(e) {
  const out = ok => ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
  try {
    if (!e || !e.postData || e.postData.contents.length > 2000) return out(false);
    const r = JSON.parse(e.postData.contents);
    const profile = r.type === "profile";
    if (r.v !== 1 || typeof r.uid !== "string") return out(false);
    if (!profile && !(r.dist >= 10 && r.dist <= 2000 && r.measuredMrad >= -5 && r.measuredMrad <= 60)) return out(false);
    const lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      const sheet = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("SHEET_ID")).getSheetByName(profile ? "profili" : "risultati");
      if (sheet.getLastRow() > MAX_ROWS) return out(false);
      sheet.appendRow([new Date()].concat((profile ? PROFILE_FIELDS : FIELDS).map(k => clean(r[k]))));
    } finally {
      lock.releaseLock();
    }
    return out(true);
  } catch (err) {
    return out(false);
  }
}
