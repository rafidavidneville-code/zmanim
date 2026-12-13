
/* ---------- start ---------- */
booted = true;
noteSettings(false);
acctCheck();
acctChanged(true);
setInterval(() => { if ($('#v-today').classList.contains('on') && viewRd == null && $('#sheetBg').hidden && !(SKY && SKY.scrub != null)) renderToday(); }, 60000);
route();
refreshIfAllowed();
// your account: bring this device and the account together now, when you come back to the page, and every 10 minutes
if (ACCT.main) { cloudSync(true); vaPull().catch(() => {}); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (ACCT.main && acctTimer) { clearTimeout(acctTimer); acctTimer = 0; cloudSync(true); } return; }
  acctCheck();
  if (ACCT.main && (!SYNC.at || Date.now() - SYNC.at > 60000)) cloudSync(true); else ticksPoll();
  if (ACCT.main && (!VA || Date.now() - VA.at > 60000)) vaPull().then(() => refreshDaily()).catch(() => {});
  refreshDaily();
});
setInterval(() => { if (!document.hidden && ACCT.main) cloudSync(true); }, 600000);
setInterval(ticksPoll, 20000);
