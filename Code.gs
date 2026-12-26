// Emails subscribers about new articles. Runs on Google Apps Script, not on your website.
const PROJECT = "kumple-9334d";
const SITE_URL = "https://kumple-9334d.web.app"; // change to your live website address
const BASE = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents";

function api(url, body) {
  const options = { headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken(), "x-goog-user-project": PROJECT } };
  if (body) Object.assign(options, { method: "post", contentType: "application/json", payload: JSON.stringify(body) });
  return JSON.parse(UrlFetchApp.fetch(url, options).getContentText());
}
function latestPosts() {
  const query = { structuredQuery: { from: [{ collectionId: "blogs" }], orderBy: [{ field: { fieldPath: "date" }, direction: "DESCENDING" }], limit: 20 } };
  return api(BASE + ":runQuery", query).filter(r => r.document).map(r => ({
    id: r.document.name.split("/").pop(),
    title: (r.document.fields.title || {}).stringValue || "New article"
  }));
}
function subscribers() {
  let list = [], token = "";
  do {
    const page = api(BASE + "/subscribers?pageSize=300&pageToken=" + encodeURIComponent(token));
    list = list.concat((page.documents || []).map(d => (d.fields.email || {}).stringValue).filter(Boolean));
    token = page.nextPageToken || "";
  } while (token);
  return list.sort();
}
// Run once by hand: skips old articles and starts the 5-minute check
function setup() {
  const props = PropertiesService.getScriptProperties();
  latestPosts().forEach(p => props.setProperty("p_" + p.id, "done"));
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("notify").timeBased().everyMinutes(5).create();
}
function notify() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const props = PropertiesService.getScriptProperties();
    const pending = latestPosts().reverse().filter(p => props.getProperty("p_" + p.id) !== "done");
    if (!pending.length) return;
    const emails = subscribers();
    for (const post of pending) {
      const key = "p_" + post.id, last = props.getProperty(key) || "";
      for (const email of emails.filter(e => e > last)) {
        if (MailApp.getRemainingDailyQuota() < 1) return; // continues tomorrow
        try {
          MailApp.sendEmail({ to: email, name: "कुंपळ न्यूज", subject: "नवीन बातमी: " + post.title,
            body: post.title + "\n\n" + SITE_URL + "/view-post.html?id=" + post.id + "\n\nTo unsubscribe, reply to this email." });
        } catch (e) { console.warn(email + ": " + e.message); }
        props.setProperty(key, email);
      }
      props.setProperty(key, "done");
    }
  } finally { lock.releaseLock(); }
}
