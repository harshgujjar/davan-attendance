/* KIT:mail-log whole file */
/* My Money - Gmail auto-read, STARTER v9 (Google Apps Script). Copied from My Money -> Settings -> 📬 Gmail auto-read (the app fills in
   ACCT and KEY), pasted ONCE at script.google.com in that person's own Google login. This is the last paste: at every run it downloads the
   mail-reading code (money-mail-core.js) from My Money's own GitHub Pages and runs it, keeping the last good copy if the download fails.
   Fixes, new senders and the check timer (every 10 minutes, set in My Money's data) come by themselves.
   Run setup() once (Allow the permissions), then Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone)
   so 📬 Check mail now and ⬆️ Update mail script now can wake it; the link only works with a code made from the My Money key.
   Stop: Triggers (clock icon) -> delete. */
var ACCT = '__ACCT__', KEY = '__KEY__', TAXDIR = '__TAXDIR__', LV = 9;
var CORE = 'https://harshgujjar.github.io/davan-attendance/money-mail-core.js';

function setup() { timer_(10, true); run(); }

/* v9 (18-Dec-2026): Google asks for permissions by reading THIS text only - the downloaded code's Gmail / Drive calls are not seen, so v8 had
   no Gmail / Drive permission. These lines are never run; they only make setup() ask for: read Gmail, read Drive, internet, timers. */
function permissions_() { GmailApp.search('in:inbox', 0, 1); GmailApp.getMessageById('x').getAttachments(); DriveApp.getFolderById('x').getFiles(); DriveApp.getRootFolder(); UrlFetchApp.fetch('https://x'); ScriptApp.getProjectTriggers(); }

/* the 📬 / ⬆️ buttons open this web-app link with ?k=<code>; the code = SHA-256 of the key + "|mailnow" (first 24 hex) */
function code_() { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, KEY + '|mailnow').map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('').slice(0, 24); }
function doGet(e) {
  var ok = e && e.parameter && e.parameter.k === code_(), out = { ok: ok, lv: LV };
  if (ok) { var L = LockService.getScriptLock(); if (L.tryLock(60000)) { try { out.n = run(); out.ver = PropertiesService.getScriptProperties().getProperty('cv'); } catch (x) { out.err = String(x).slice(0, 200); } finally { L.releaseLock(); } } else out.busy = true; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function run() {
  var M = core_(), n = M.run();
  try { timer_(M.every(), false); } catch (e) {}
  return n;
}

/* the newest mail-reading code; the last good copy is kept in this script's properties (9 KB a piece) */
function core_() {
  var P = PropertiesService.getScriptProperties(), t = null;
  try { var r = UrlFetchApp.fetch(CORE + '?t=' + Date.now(), { muteHttpExceptions: true });
    if (r.getResponseCode() === 200) { t = r.getContentText(); if (t.indexOf('/*MM-MAIL-CORE*/') !== 0 || t.indexOf('return { run: run') < 0) t = null; } } catch (e) {}
  if (t) { var old = '', k = +P.getProperty('cn') || 0; for (var i = 0; i < k; i++) old += P.getProperty('c' + i) || '';
    if (old !== t) { var n = Math.ceil(t.length / 8000), o = { cn: String(n) }; for (var j = 0; j < n; j++) o['c' + j] = t.slice(j * 8000, (j + 1) * 8000); P.setProperties(o); } }
  else { var m = +P.getProperty('cn') || 0; t = ''; for (var q = 0; q < m; q++) t += P.getProperty('c' + q) || ''; }
  if (!t) throw new Error('mail code not downloaded yet - check the internet / run setup again');
  var M = new Function('ACCT', 'KEY', 'TAXDIR', 'LV', t)(ACCT, KEY, TAXDIR, LV);
  P.setProperty('cv', String(M.VER));
  return M;
}

/* the check timer: minutes from My Money's data (1, 5, 10, 15, 30 or whole hours); made again only when it changes */
function timer_(min, force) {
  var P = PropertiesService.getScriptProperties(), ok = [1, 5, 10, 15, 30], m = +min || 10;
  if (m < 60) { m = ok.filter(function (x) { return x >= m; })[0] || 30; } else m = Math.round(m / 60) * 60;
  if (!force && P.getProperty('every') === String(m) && ScriptApp.getProjectTriggers().length) return;
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  var b = ScriptApp.newTrigger('run').timeBased(); (m < 60 ? b.everyMinutes(m) : b.everyHours(m / 60)).create();
  P.setProperty('every', String(m));
}
