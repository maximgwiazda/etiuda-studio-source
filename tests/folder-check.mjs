/* WHERE A CATALOG'S FOLDER LIVES: THE CLOUD CLIENT THAT KEEPS IT IN STEP, AND WHAT STUDIO SAYS OF A PROJECT THERE.
 *
 *     node tests/folder-check.mjs
 *
 *   fc1  a folder the OneDrive client keeps in step is "onedrive", a library it syncs beside its own folder "sharepoint",
 *        and a folder elsewhere neither, by the folders Windows names for that client (cloudOf over a planted environment);
 *        a OneDrive moved to a folder of another name is still OneDrive; the tenant's own folder, and a folder of the
 *        person's own named like the tenant, are not SharePoint; a second tenant's library is; Dropbox and Google Drive are
 *        named, and a Polish Drive folder is Google Drive
 *   fc12 rule 17 leg: Studio says, when a project folder itself is opened on a cloud path (cloudOf non-empty), that the
 *        catalog is safer on this computer's own disk; control: a local project has no warning
 *   fc13 unit leg: openProject direct unit check returns cloud
 *   fc8  every leg ran
 *
 * Node only, no window. What the words look like is checked by eye.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as S from "../src/studio.mjs";
import { loadPage } from "./page-stand-in.mjs";

const EXPECTED = 4;
let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}

async function main() {
  const LAB = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-folder-check-"));
  const home = "C:/Users/m";
  const env = { OneDriveCommercial: home + "/OneDrive - Acme", OneDrive: home + "/OneDrive - Acme", OneDriveConsumer: home + "/OneDrive" };
  const kinds = [home + "/OneDrive - Acme/Team", home + "/Acme/Support - Documents", home + "/OneDrive/Shared",
    "C:/Share/team", "D:/Elsewhere/OneDrive/a", "C:/Users/m/Acme-not/x"].map((p) => S.cloudOf(p, env) || "-");
  const moved = [S.cloudOf("D:/Cloud/team", { OneDrive: "D:/Cloud" }), S.cloudOf("E:/Work/team", { OneDriveCommercial: "E:/Work" })];
  const notLib = [home + "/Acme/notes", home + "/Acme", home + "/Acme/Budget"].map((p) => S.cloudOf(p, env) || "-");
  const others = [home + "/Dropbox/team", home + "/Dropbox (Acme)/x", "G:/My Drive/team", home + "/Google Drive/x",
    "D:/Mój dysk/team"].map((p) => S.cloudOf(p, env) || "-");
  const home2 = path.join(LAB, "home");
  for (const d of ["OneDrive - Acme", "OneDrive - Other Co", "Other Co/Site - Documents/x", "Other Co/notes"]) fs.mkdirSync(path.join(home2, d), { recursive: true });
  const env2 = { OneDriveCommercial: path.join(home2, "OneDrive - Acme") };
  const second = [S.cloudOf(path.join(home2, "Other Co", "Site - Documents", "x"), env2) || "-", S.cloudOf(path.join(home2, "Other Co", "notes"), env2) || "-"];
  check(kinds.join(",") === "onedrive,sharepoint,onedrive,-,onedrive,-" && moved.join(",") === "onedrive,onedrive"
        && notLib.join(",") === "-,-,-" && others.join(",") === "dropbox,dropbox,gdrive,gdrive,gdrive" && second.join(",") === "sharepoint,-",
    "fc1 OneDrive's own folder, a library it syncs beside it and a folder named OneDrive are synced, and the rest are not: "
    + kinds.join(",") + "; moved " + moved.join(",") + "; the tenant's own folders " + notLib.join(",") + "; Dropbox and Google"
    + " Drive " + others.join(",") + "; a second tenant's library and folder " + second.join(","));

  const made = await S.newProject(path.join(LAB, "projects"), "Folder check", [{ code: "en", name: "English" }]);
  const dir = made.dir;

  /* fc12: rule 17 leg: opening a project folder itself on a cloud path says the project should live on the local disk with only its team folder on Drive */
  const gdriveDir = path.join(LAB, "Google Drive", "Projects");
  fs.mkdirSync(gdriveDir, { recursive: true });
  const cloudMade = await S.newProject(gdriveDir, "Cloud Project", [{ code: "en", name: "English" }]);
  const cloudProjDir = cloudMade.dir;

  const pageApi = {
    open: async (d) => S.openProject(d),
  };
  const { page: P_cloud, node: node_cloud } = loadPage({ api: pageApi, uiLang: "en" });
  await P_cloud.openDir(cloudProjDir);
  const cloudHtmlEn = node_cloud("#main").innerHTML;
  P_cloud.S.section = "settings";
  P_cloud.paintProjectSettings();
  const settingsHtmlEn = node_cloud("#main").innerHTML;

  const { page: P_cloud_pl, node: node_cloud_pl } = loadPage({ api: pageApi, uiLang: "pl" });
  await P_cloud_pl.openDir(cloudProjDir);
  const cloudHtmlPl = node_cloud_pl("#main").innerHTML;

  /* Control: local project folder */
  const { page: P_local, node: node_local } = loadPage({ api: pageApi, uiLang: "en" });
  await P_local.openDir(dir);
  const localHtmlEn = node_local("#main").innerHTML;
  P_local.S.section = "settings";
  P_local.paintProjectSettings();
  const settingsLocalEn = node_local("#main").innerHTML;

  const enWarn = "This folder is inside Google Drive, and its syncing can lose what Studio writes here. The catalog is safer on this computer's own disk.";
  const plWarn = "Ten folder leży w usłudze Google Drive, a jej synchronizacja może zgubić to, co Studio tu zapisuje. Katalog jest bezpieczniejszy na dysku tego komputera.";

  /* The page writes the sentence through esc(), so its apostrophes arrive in the markup escaped. */
  const asHtml = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const hasCloudWarnEn = (cloudHtmlEn.includes(enWarn) || cloudHtmlEn.includes(asHtml(enWarn))) && /data-cloud-project/.test(cloudHtmlEn);
  const hasSettingsWarnEn = settingsHtmlEn.includes(enWarn) || settingsHtmlEn.includes(asHtml(enWarn));
  const hasCloudWarnPl = cloudHtmlPl.includes(plWarn) && /data-cloud-project/.test(cloudHtmlPl);
  const controlNoWarn = !localHtmlEn.includes(enWarn) && !localHtmlEn.includes(asHtml(enWarn)) && !/data-cloud-project/.test(localHtmlEn) && !settingsLocalEn.includes(enWarn) && !settingsLocalEn.includes(asHtml(enWarn));

  check(hasCloudWarnEn && hasSettingsWarnEn && hasCloudWarnPl && controlNoWarn,
    "fc12 Studio says, when a project folder itself is opened on a cloud path (cloudOf non-empty), that the catalog is safer on this computer's own disk: "
    + JSON.stringify([hasCloudWarnEn, hasSettingsWarnEn, hasCloudWarnPl, controlNoWarn]));

  /* fc13: unit leg: openProject returns cloud directly, and no English copy of the words (the page's T() is their one source) */
  const openDirectCloud = await S.openProject(cloudProjDir);
  const openDirectLocal = await S.openProject(dir);
  const unitOk = openDirectCloud.cloud === "gdrive" && !("cloudNotice" in openDirectCloud)
    && openDirectLocal.cloud === "" && !("cloudNotice" in openDirectLocal);
  check(unitOk, "fc13 openProject direct unit check: " + JSON.stringify([openDirectCloud.cloud, openDirectLocal.cloud]));

  check(asserted === EXPECTED - 1, "fc8 every leg ran: " + (asserted + 1) + " of " + EXPECTED);
}

main().then(() => {
  console.log("#counts checks=" + asserted + " skipped=0 failed=" + failed + " expected=" + EXPECTED);
  console.log(failed ? "RESULT: FAIL " + failed + " failed" : "RESULT: ok " + asserted + " check(s)");
  process.exit(failed ? 1 : 0);
}, (e) => { console.log("  FAIL " + (e && e.stack || e)); console.log("RESULT: FAIL the leg did not complete"); process.exit(1); });
