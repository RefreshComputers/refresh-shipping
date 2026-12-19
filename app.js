/* Refresh Computers – Shipping Labels app v1.7. Built from src/ship-app.html.
   Loaded by the ship.html launcher page. Contains no secrets: the staff key stays in this browser and carrier keys live only in the shipping API. */
(function () {
  var st = document.createElement("style"); st.id = "rs-app-css"; st.textContent = "\n  * { box-sizing: border-box; }\n  body { margin:0; font: 15px/1.4 Arial, Helvetica, sans-serif; background:#f4f5f7; color:#111; }\n  header { background:#0b3d6e; color:#fff; padding:10px 18px; display:flex; align-items:center; gap:14px; }\n  header h1 { font-size:19px; margin:0; flex:1; }\n  header .ver { font-size:12px; opacity:.8; cursor:help; }\n  header button { background:transparent; border:1px solid #fff8; color:#fff; padding:4px 10px; border-radius:4px; cursor:pointer; }\n  main { max-width:1000px; margin:0 auto; padding:14px 18px 60px; }\n  .card { background:#fff; border:1px solid #ddd; border-radius:8px; padding:14px 16px; margin:12px 0; }\n  .card h2 { font-size:16px; margin:0 0 10px; }\n  .row { display:flex; gap:10px; flex-wrap:wrap; align-items:flex-end; }\n  label { display:block; font-size:12px; color:#444; margin-bottom:3px; }\n  input, select { font:inherit; padding:6px 8px; border:1px solid #bbb; border-radius:4px; }\n  input.small { width:80px; } input.mid { width:160px; } input.wide { width:320px; }\n  button.primary { background:#0b6e3d; color:#fff; border:0; padding:9px 18px; border-radius:5px; font-size:15px; cursor:pointer; }\n  button.primary:disabled { background:#9bb; cursor:not-allowed; }\n  button.sec { background:#eef; border:1px solid #99b; padding:6px 12px; border-radius:5px; cursor:pointer; }\n  .banner { padding:9px 12px; border-radius:6px; margin:8px 0; }\n  .test { background:#fff3cd; border:1px solid #e0b100; }\n  .err { background:#fdecea; border:1px solid #b3261e; color:#7a1610; }\n  .warn { background:#fff3cd; border:1px solid #e0b100; }\n  .strong { background:#fdecea; border:2px solid #b3261e; }\n  .ok { background:#e8f5e9; border:1px solid #2e7d32; }\n  .info { background:#e8f0fe; border:1px solid #4a78c2; }\n  .src { display:inline-block; background:#e8f0fe; border:1px solid #4a78c2; border-radius:12px; padding:1px 9px; font-size:12px; }\n  table { border-collapse:collapse; width:100%; }\n  th, td { text-align:left; padding:6px 8px; border-bottom:1px solid #eee; }\n  tr.rec { background:#e8f5e9; } tr.sel { outline:2px solid #0b6e3d; }\n  .badge { background:#0b6e3d; color:#fff; border-radius:10px; padding:1px 8px; font-size:12px; margin-left:6px; }\n  .muted { color:#666; font-size:13px; }\n  pre.raw { background:#f7f7f7; border:1px solid #eee; padding:6px 8px; font-size:12px; white-space:pre-wrap; margin:6px 0 0; }\n  iframe.label { width:4.3in; height:6.4in; border:1px solid #999; background:#fff; }\n  .hidden { display:none !important; }\n  .grid { display:grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap:8px 12px; }\n  .grid .span2 { grid-column: span 2; } .grid input { width:100%; }\n  @media print { header, main > *:not(#printArea) { display:none !important; } }\n";
  document.head.appendChild(st);
  var boot = document.getElementById("rs-boot"); if (boot) boot.remove();
  var wrap = document.createElement("div"); wrap.innerHTML = "\n<header><h1>Refresh Computers – Shipping Labels</h1><span class=\"ver\" id=\"ver\"></span><button id=\"btnSettings\" type=\"button\">Settings</button></header>\n<main>\n  <div id=\"bootNotice\" class=\"banner warn hidden\"></div>\n  <div id=\"modeBanner\" class=\"banner test hidden\"></div>\n\n  <div class=\"card hidden\" id=\"settingsCard\">\n    <h2>Settings (this computer only)</h2>\n    <div class=\"row\">\n      <div><label>Shipping API address</label><input id=\"setApi\" class=\"wide\" ></div>\n      <div><label>Staff key</label><input id=\"setKey\" class=\"mid\" type=\"password\"></div>\n      <div><label>Your name (goes on the order note)</label><input id=\"setName\" class=\"mid\"></div>\n      <button class=\"sec\" id=\"btnSaveSettings\" type=\"button\">Save</button>\n    </div>\n    <p class=\"muted\" id=\"settingsStatus\"></p>\n  </div>\n\n  <div class=\"card\" id=\"formCard\">\n    <h2>1. Order and package</h2>\n    <div class=\"row\">\n      <div><label>Carrier</label><select id=\"carrier\"><option value=\"fedex\" selected>FedEx</option><option value=\"both\">Both – compare FedEx and USPS</option><option value=\"usps\">USPS (VIPparcel)</option></select></div>\n      <div><label>Order type</label><select id=\"source\"><option value=\"wp\">Website (WP) order #</option><option value=\"rs\">RepairShopr invoice #</option><option value=\"adhoc\">Ad Hoc</option></select></div>\n      <div id=\"numberBox\"><label>Order / invoice #</label><input id=\"number\" class=\"mid\" inputmode=\"numeric\"></div>\n    </div>\n    <div class=\"row\" style=\"margin-top:10px\">\n      <div><label>Weight (lb)</label><input id=\"weight\" class=\"small\" inputmode=\"decimal\"></div>\n      <div><label>Length (in)</label><input id=\"len\" class=\"small\" inputmode=\"decimal\"></div>\n      <div><label>Width (in)</label><input id=\"wid\" class=\"small\" inputmode=\"decimal\"></div>\n      <div><label>Height (in)</label><input id=\"hei\" class=\"small\" inputmode=\"decimal\"></div>\n      <label style=\"margin-left:8px\"><input type=\"checkbox\" id=\"includeFlat\"> also show USPS flat-rate boxes</label>\n      <button class=\"primary\" id=\"btnGo\" type=\"button\">Look up order and get rates</button>\n    </div>\n    <div class=\"row hidden\" id=\"adhocExtras\" style=\"margin-top:10px\">\n      <div><label>Reference / Note (optional, printed on the label)</label><input id=\"adhocRef\" class=\"wide\" maxlength=\"23\" placeholder=\"e.g. RMA 1234 or vendor name\"></div>\n      <div><label>Declared value / order total ($, optional)</label><input id=\"adhocTotal\" class=\"small\" inputmode=\"decimal\" placeholder=\"0\"></div>\n      <span class=\"muted\">No order or invoice needed. Insured / declared value only if over $1000.</span>\n    </div>\n    <div id=\"formMsg\"></div>\n  </div>\n\n  <div class=\"card hidden\" id=\"addrCard\">\n    <h2>2. Ship-to address <span class=\"src\" id=\"addrSource\"></span></h2>\n    <div id=\"orderInfo\" class=\"muted\"></div>\n    <div id=\"orderWarnings\"></div>\n    <div class=\"grid\" style=\"margin-top:8px\">\n      <div class=\"span2\"><label>Name</label><input id=\"a_name\"></div>\n      <div class=\"span2\"><label>Company</label><input id=\"a_company\"></div>\n      <div class=\"span2\"><label>Street</label><input id=\"a_street1\"></div>\n      <div class=\"span2\"><label>Apt / Suite / Unit</label><input id=\"a_street2\" placeholder=\"e.g. Suite 200 or Apt 4B\"></div>\n      <div><label>City</label><input id=\"a_city\"></div>\n      <div><label>State</label><input id=\"a_state\" maxlength=\"2\"></div>\n      <div><label>ZIP</label><input id=\"a_zip\"></div>\n      <div><label>Phone</label><input id=\"a_phone\"></div>\n    </div>\n    <pre class=\"raw hidden\" id=\"addrRaw\"></pre>\n    <div id=\"addrDirty\" class=\"banner warn hidden\">You changed the address, package or options. Click <b>Re-check address and rates</b> before buying.</div>\n    <div class=\"row\" style=\"margin-top:8px\"><button class=\"sec\" id=\"btnRerate\" type=\"button\">Re-check address and rates</button></div>\n  </div>\n\n  <div class=\"card hidden\" id=\"checkCard\">\n    <h2>3. Address check</h2>\n    <div id=\"validationBox\"></div>\n    <div id=\"suiteBox\"></div>\n    <div id=\"classBox\"></div>\n  </div>\n\n  <div class=\"card hidden\" id=\"ratesCard\">\n    <h2>4. Rates (cheapest first)</h2>\n    <div id=\"rateErrors\"></div>\n    <div id=\"recReason\" class=\"banner ok hidden\"></div>\n    <table><thead><tr><th></th><th>Carrier</th><th>Service</th><th>Delivery</th><th>Price</th></tr></thead><tbody id=\"rateRows\"></tbody></table>\n    <p class=\"muted\" id=\"insuredNote\"></p>\n  </div>\n\n  <div class=\"card hidden\" id=\"reviewCard\">\n    <h2>5. Review, then Buy</h2>\n    <div id=\"reviewText\"></div>\n    <div id=\"shipPriceBox\" style=\"margin-top:10px\"></div>\n    <div class=\"row\" style=\"margin-top:10px\"><button class=\"primary\" id=\"btnBuy\" type=\"button\" disabled>Buy label</button><span class=\"muted\" id=\"buyHint\"></span></div>\n    <div id=\"buyMsg\"></div>\n  </div>\n\n  <div class=\"card hidden\" id=\"labelCard\">\n    <h2>6. Label</h2>\n    <div id=\"labelInfo\"></div>\n    <div class=\"row\" style=\"margin:8px 0\"><button class=\"primary\" id=\"btnPrint\" type=\"button\">Print 4x6 label</button><button class=\"sec\" id=\"btnCopyTrk\" type=\"button\">Copy tracking number</button><a id=\"labelOpen\" class=\"sec\" target=\"_blank\" style=\"padding:6px 12px;text-decoration:none\">Open PDF</a><button class=\"sec\" id=\"btnNew\" type=\"button\">Start next label</button></div>\n    <div id=\"printArea\"><iframe class=\"label\" id=\"labelFrame\" title=\"Shipping label\"></iframe></div>\n  </div>\n</main>\n";
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
  document.title = "Refresh Computers – Shipping Labels";
})();
(function () {
"use strict";
const APP_VERSION = "1.7";
const DEFAULT_API = "https://refresh-shipping-api.dave-58c.workers.dev";   // not a secret; the staff key is typed once per PC
const LS = { api: "refreshShip.api", key: "refreshShip.staffKey", name: "refreshShip.employee", last: "refreshShip.lastPkg" };
const $ = id => document.getElementById(id);
const show = (id, on = true) => $(id).classList.toggle("hidden", !on);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = n => "$" + Number(n || 0).toFixed(2);
const FIELDS = ["name", "company", "street1", "street2", "city", "state", "zip", "phone"];
const isAdhoc = () => $("source").value === "adhoc";
const state = { order: null, rates: null, selected: null, dirty: false, suiteAck: false, classChoice: "", classConfirmed: false, busy: false, extra: {} };

(function boot() {
  const b = window.RS_BOOT || {};
  $("ver").textContent = "v" + APP_VERSION;
  $("ver").title = "Loaded from: " + (b.source || "this file") + (b.stub ? " · launcher v" + b.stub : "");
  const notice = [b.updatedFrom ? `Shipping app updated to v${APP_VERSION}.` : "", b.notice || ""].filter(Boolean).join(" ");
  if (notice) { $("bootNotice").textContent = notice; show("bootNotice"); }
  const qs = new URLSearchParams(location.search);
  if (qs.get("api") && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(qs.get("api"))) localStorage.setItem(LS.api, qs.get("api"));   // testing only
  $("setApi").value = localStorage.getItem(LS.api) || DEFAULT_API; if (!localStorage.getItem(LS.api)) localStorage.setItem(LS.api, DEFAULT_API);
  $("setKey").value = localStorage.getItem(LS.key) || "";
  $("setName").value = localStorage.getItem(LS.name) || "";
  try { const p = JSON.parse(localStorage.getItem(LS.last) || "null"); if (p) { $("weight").value = p.weightLb; $("len").value = p.length; $("wid").value = p.width; $("hei").value = p.height; } } catch (e) {}
  if (!$("setApi").value || !$("setKey").value) show("settingsCard");
  else refreshStatus();
})();

async function api(path, body) {
  const base = (localStorage.getItem(LS.api) || "").replace(/\/$/, "");
  if (!base) throw new Error("Open Settings and enter the shipping API address.");
  const r = await fetch(base + path, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", "X-Staff-Key": localStorage.getItem(LS.key) || "" }, body: body ? JSON.stringify(body) : undefined });
  let j; try { j = await r.json(); } catch (e) { throw new Error("The shipping API sent a bad reply (HTTP " + r.status + ")."); }
  if (!j.ok) throw new Error(j.error || ("HTTP " + r.status));
  return j;
}
function msg(id, cls, html) { $(id).innerHTML = html ? `<div class="banner ${cls}">${html}</div>` : ""; }

async function refreshStatus() {
  try {
    const s = await api("/api/status");
    const parts = [];
    if (s.mock) parts.push("<b>DEMO MODE</b>: carriers are simulated. Nothing is bought and nothing is written to orders.");
    else {
      if (!s.fedex.configured) parts.push("FedEx is not connected yet.");
      else if ((s.fedex.ship || s.fedex.env) !== "production") parts.push("FedEx is in <b>TEST</b> mode (sandbox labels are not real and can't be shipped).");
      if (!s.usps.configured) parts.push("USPS (VIPparcel) is not connected yet.");
      else if (s.usps.env !== "production") parts.push("USPS is in <b>TEST</b> mode (test labels are not real).");
      if (!s.purchasesEnabled) parts.push("Real label purchases are switched off.");
      if (s.writeback !== "live") parts.push("Tracking numbers are not written to orders yet (dry run).");
    }
    $("modeBanner").innerHTML = parts.join(" ");
    show("modeBanner", parts.length > 0);
    $("settingsStatus").textContent = "Connected to the shipping API v" + s.version + ".";
    return s;
  } catch (e) { $("settingsStatus").textContent = "Can't reach the shipping API: " + e.message; show("settingsCard"); return null; }
}

$("btnSettings").onclick = () => show("settingsCard", $("settingsCard").classList.contains("hidden"));
$("btnSaveSettings").onclick = () => {
  localStorage.setItem(LS.api, $("setApi").value.trim()); localStorage.setItem(LS.key, $("setKey").value.trim()); localStorage.setItem(LS.name, $("setName").value.trim());
  refreshStatus().then(s => { if (s) show("settingsCard", false); });
};

function pkg() { return { weightLb: Number($("weight").value), length: Number($("len").value), width: Number($("wid").value), height: Number($("hei").value) }; }
function readAddr() { const a = {}; for (const f of FIELDS) a[f] = $("a_" + f).value.trim(); a.country = "US"; a.email = (state.order && state.order.address && state.order.address.email) || ""; return a; }
function fillAddr(a) { for (const f of FIELDS) $("a_" + f).value = (a && a[f]) || ""; }
function markDirty() { if (state.rates && !state.bought) { state.dirty = true; show("addrDirty"); updateReview(); } }
for (const f of FIELDS) $("a_" + f).addEventListener("input", markDirty);
for (const id of ["weight", "len", "wid", "hei", "adhocRef", "adhocTotal"]) $(id).addEventListener("input", markDirty);
$("includeFlat").addEventListener("change", markDirty);
$("carrier").addEventListener("change", markDirty);

// Order type switch: Ad Hoc needs no order / invoice number and shows the empty ship-to form right away.
function applySource() {
  const ad = isAdhoc();
  resetBelow(); show("labelCard", false); msg("formMsg", "", "");
  show("numberBox", !ad); show("adhocExtras", ad);
  $("btnGo").textContent = ad ? "Check address and get rates" : "Look up order and get rates";
  state.order = null;
  if (ad) {
    fillAddr(null);
    $("addrSource").textContent = "Ad Hoc – address typed by staff";
    $("orderInfo").textContent = "Ad Hoc label: type the ship-to address below. There is no website order or RepairShopr invoice, so no tracking write-back is needed.";
    $("orderWarnings").innerHTML = ""; show("addrRaw", false); show("addrCard");
    $("a_name").focus();
  } else { show("addrCard", false); }
}
$("source").addEventListener("change", applySource);

function resetBelow() {
  state.bought = false; state.rates = null; state.selected = null; state.dirty = false; state.suiteAck = false; state.classConfirmed = false; state.classChoice = "";
  for (const c of ["checkCard", "ratesCard", "reviewCard", "labelCard"]) show(c, false);
  show("addrDirty", false);
}

$("btnGo").onclick = async () => {
  if (state.busy) return;
  const ad = isAdhoc();
  const number = $("number").value.trim();
  if (!ad && !number) return msg("formMsg", "err", "Enter the order or invoice number.");
  const p = pkg();
  if (!(p.weightLb > 0 && p.length > 0 && p.width > 0 && p.height > 0)) return msg("formMsg", "err", "Enter the weight and all three box dimensions.");
  if (ad) {
    const a = readAddr(), miss = [];
    if (!a.name && !a.company) miss.push("name or company");
    if (!a.street1) miss.push("street"); if (!a.city) miss.push("city"); if (!a.state) miss.push("state"); if (!a.zip) miss.push("ZIP");
    if (miss.length) { show("addrCard"); return msg("formMsg", "err", "Enter the ship-to " + miss.join(", ") + "."); }
    const tv = $("adhocTotal").value.trim();
    if (tv && !(Number(tv) >= 0)) return msg("formMsg", "err", "Declared value / order total must be a dollar amount, or left blank.");
    localStorage.setItem(LS.last, JSON.stringify(p));
    state.busy = true; resetBelow(); show("labelCard", false);
    state.order = { source: "adhoc", number: "", total: Number(tv) || 0, reference: $("adhocRef").value.trim() };
    try { await getRates(); } finally { state.busy = false; updateReview(); }
    return;
  }
  localStorage.setItem(LS.last, JSON.stringify(p));
  state.busy = true; msg("formMsg", "info", "Looking up the order…"); resetBelow(); show("addrCard", false);
  try {
    const j = await api("/api/lookup", { source: $("source").value, number });
    state.order = j.order;
    const o = j.order;
    $("addrSource").textContent = "Address from: " + o.addressSource;
    $("orderInfo").innerHTML = `${esc(o.sourceLabel)} <b>#${esc(o.number)}</b> · total <b>${money(o.total)}</b>` + (o.status ? ` · status ${esc(o.status)}` : "") +
      (o.shippingMethods && o.shippingMethods.length ? ` · shipping method: ${esc(o.shippingMethods.join(", "))}` : "") +
      (o.rsInvoice ? ` · RepairShopr invoice #${esc(o.rsInvoice.number)}` : "");
    $("orderWarnings").innerHTML = (o.warnings || []).map(w => `<div class="banner warn">${esc(w)}</div>`).join("");
    if (o.addressRaw) { $("addrRaw").textContent = "Found in the " + o.addressSource + ":\n" + o.addressRaw; show("addrRaw"); } else show("addrRaw", false);
    fillAddr(o.address); show("addrCard"); msg("formMsg", "", "");
    await getRates();
  } catch (e) { msg("formMsg", "err", esc(e.message)); }
  finally { state.busy = false; updateReview(); }   // re-check the Buy button now that the lookup is finished (it was disabled while busy)
};
$("btnRerate").onclick = () => getRates();

async function getRates() {
  if (isAdhoc()) {   // pick up edits to the Ad Hoc reference / declared value made after the first rate check
    const tv = $("adhocTotal").value.trim();
    if (tv && !(Number(tv) >= 0)) return msg("formMsg", "err", "Declared value / order total must be a dollar amount, or left blank.");
    state.order = { source: "adhoc", number: "", total: Number(tv) || 0, reference: $("adhocRef").value.trim() };
  }
  const o = state.order || {};
  msg("formMsg", "info", "Checking the address and getting rates…");
  state.selected = null; state.suiteAck = false; state.priceKey = null;
  try {
    const j = await api("/api/rates", { carrier: $("carrier").value, address: readAddr(), pkg: pkg(), includeFlat: $("includeFlat").checked, residentialOverride: state.classChoice || undefined,
      order: o.source === "adhoc" ? { source: "adhoc", total: Number(o.total) || 0, reference: o.reference || "" }
        : { source: o.source, number: o.number, id: o.id, total: o.total, contents: o.contents, rsInvoiceId: o.rsInvoice ? o.rsInvoice.id : null } });
    state.rates = j; state.dirty = false; show("addrDirty", false); msg("formMsg", "", "");
    renderCheck(j); renderRates(j); show("reviewCard"); show("labelCard", false); updateReview();
  } catch (e) { msg("formMsg", "err", esc(e.message)); }
}

function renderCheck(j) {
  show("checkCard");
  const v = j.validation;
  let h = "";
  if (v) {
    const cls = { RESIDENTIAL: "a home (residential)", BUSINESS: "a business", MIXED: "a mix of homes and businesses", UNKNOWN: "unknown (FedEx couldn't tell)" }[v.classification] || v.classification;
    h += `<div class="banner ${v.resolved === false ? "warn" : "ok"}">FedEx address check: ${v.resolved === false ? "<b>FedEx could not fully verify this address.</b> " : "verified. "}FedEx says it is <b>${esc(cls)}</b>.</div>`;
    const s = v.suggested;
    if (s && s.street1) {
      const cur = readAddr();
      const differs = [s.street1.toUpperCase() !== cur.street1.toUpperCase(), (s.street2 || "").toUpperCase() !== (cur.street2 || "").toUpperCase(), s.city.toUpperCase() !== cur.city.toUpperCase(), s.zip.slice(0, 5) !== cur.zip.slice(0, 5)].some(Boolean);
      if (differs) h += `<div class="banner info">FedEx's standard form: <b>${esc([s.street1, s.street2, s.city, s.state, s.zip].filter(Boolean).join(", "))}</b> <button class="sec" type="button" id="btnUseFx">Use this address</button></div>`;
    }
    for (const m of v.messages || []) h += `<div class="banner warn">FedEx: ${esc(m)}</div>`;
  } else if (j.carrier !== "usps") h += `<div class="banner warn">FedEx address check didn't run${(j.errors || []).find(e => e.step === "address validation") ? ": " + esc(j.errors.find(e => e.step === "address validation").error) : ""}.</div>`;
  $("validationBox").innerHTML = h;
  const b = $("btnUseFx");
  if (b) b.onclick = () => { const s = v.suggested; $("a_street1").value = s.street1; $("a_street2").value = s.street2 || $("a_street2").value; $("a_city").value = s.city; $("a_state").value = s.state; $("a_zip").value = s.zip; getRates(); };

  const su = j.suite;
  if (su && su.warn) {
    $("suiteBox").innerHTML = `<div class="banner ${su.level === "strong" ? "strong" : "warn"}"><b>${su.level === "strong" ? "A suite or apartment number is needed." : "This address probably needs a suite or apartment number."}</b><br>` +
      su.reasons.map(r => "• " + esc(r)).join("<br>") +
      `<div class="row" style="margin-top:8px"><div><label>Apt / Suite / Unit</label><input id="suiteQuick" class="mid" placeholder="Suite 200"></div><button class="sec" type="button" id="btnAddSuite">Add it and re-check</button></div>` +
      `<label style="margin-top:8px"><input type="checkbox" id="suiteAck"> I checked with the customer or order: no suite/apartment number is needed.</label></div>`;
    $("btnAddSuite").onclick = () => { const v2 = $("suiteQuick").value.trim(); if (!v2) return; $("a_street2").value = v2; getRates(); };
    $("suiteAck").onchange = e => { state.suiteAck = e.target.checked; updateReview(); };
  } else $("suiteBox").innerHTML = su && su.reasons && su.reasons[0] ? `<div class="banner ok">${esc(su.reasons[0])}</div>` : "";

  const r = j.residential || {};
  if (j.carrier !== "usps") {
    if (r.confirm || r.source === "employee") {
      $("classBox").innerHTML = `<div class="banner ${r.source === "employee" ? "info" : "warn"}"><b>Home or business?</b> ${r.source === "employee" ? "You chose this." : "FedEx couldn't tell, and FedEx charges extra if this is wrong."} ` +
        `<label><input type="radio" name="cls" value="residential" ${r.residential ? "checked" : ""}> Home (FedEx Home Delivery)</label> <label><input type="radio" name="cls" value="business" ${!r.residential ? "checked" : ""}> Business (FedEx Ground)</label></div>`;
      state.classConfirmed = r.source === "employee";
      document.querySelectorAll("input[name=cls]").forEach(x => x.onchange = () => { state.classChoice = x.value; getRates(); });
    } else $("classBox").innerHTML = `<div class="banner ok">Using <b>${r.residential ? "FedEx Home Delivery" : "FedEx Ground"}</b> because FedEx says this is ${r.residential ? "a home" : "a business"}. This avoids FedEx's residential/commercial correction fee.</div>`;
  } else $("classBox").innerHTML = "";
}

function renderRates(j) {
  show("ratesCard");
  $("rateErrors").innerHTML = (j.errors || []).filter(e => e.step !== "address validation").map(e => `<div class="banner err">${e.carrier === "fedex" ? "FedEx" : "USPS"}: ${esc(e.error)}</div>`).join("") + (j.notes || []).map(n => `<div class="banner warn">${esc(n)}</div>`).join("");
  if (j.recommendation) { $("recReason").textContent = "Recommended: " + j.recommendation.reason; show("recReason"); } else show("recReason", false);
  $("rateRows").innerHTML = j.rates.length ? j.rates.map((r, i) => `<tr class="${r.recommended ? "rec" : ""}" data-i="${i}"><td><input type="radio" name="rate" value="${i}" ${r.recommended ? "checked" : ""}></td>` +
    `<td>${esc(r.carrierName)}</td><td>${esc(r.service)}${r.recommended ? '<span class="badge">Recommended</span>' : ""}${r.carrier === "fedex" && r.buyable === false ? ' <span class="muted" title="FedEx has only approved our label format for Ground / Home Delivery so far. You can quote this price, but the app cannot buy this label yet.">(price only – label not approved yet)</span>' : ""}${r.flatRate ? ' <span class="muted">(only in that USPS box)</span>' : ""}</td><td>${esc(r.delivery || "")}</td><td><b>${money(r.price)}</b>${r.listPrice ? ` <span class="muted" title="FedEx's standard list price. The website charges customers the account price (the bold one), not this.">list ${money(r.listPrice)}</span>` : ""}</td></tr>`).join("")
    : `<tr><td colspan="5">No rates came back.</td></tr>`;
  document.querySelectorAll("input[name=rate]").forEach(x => x.onchange = () => { state.selected = j.rates[Number(x.value)]; updateReview(); });
  state.selected = j.rates.find(r => r.recommended) || null;
  const ad = !!(state.order && state.order.source === "adhoc"), adN = ad ? "declared value / order total" : "order";
  $("insuredNote").textContent = (j.insured > 0 ? `The ${adN} is over $1000, so the package is insured / declared for ${money(j.insured)}.` : `No extra insurance (the ${adN} is $1000 or less). No signature required.`)
    + (ad && j.ref ? ` Label reference: "${j.ref}".` : "");
}

function blockers() {
  const b = [];
  if (state.bought) b.push("This label is bought. Click Start next label for another one.");
  if (!state.rates) b.push("Get rates first.");
  if (state.dirty) b.push("The address changed. Re-check address and rates.");
  if (!state.selected) b.push("Pick a rate.");
  if (state.rates && state.rates.suite && state.rates.suite.warn && !state.suiteAck) b.push("Add the suite/apartment number, or tick the box saying none is needed.");
  if (state.selected && state.selected.carrier === "fedex" && state.selected.buyable === false) b.push(state.selected.service + " labels can't be bought in the app yet (FedEx approved Ground / Home Delivery only). Pick a Ground option, or buy this one on fedex.com.");
  if (state.selected && state.selected.carrier === "fedex" && state.rates.residential && state.rates.residential.confirm && !state.classConfirmed) b.push("Choose Home or Business.");
  return b;
}
// Shipping price for the RepairShopr invoice. RepairShopr-only invoices: default = what the website would charge a customer
// (the FedEx account rate of the chosen service), editable. Invoices made from web orders: never touched, the customer's charge is already there.
function renderShipPrice() {
  const box = $("shipPriceBox"), o = state.order || {}, s = state.selected;
  if (!s) { box.innerHTML = ""; state.priceKey = null; return; }
  if (o.source !== "rs") { box.innerHTML = o.rsInvoice ? `<div class="muted">The customer's shipping charge from the website order is already on the RepairShopr invoice. The app will only add the tracking number to its description; it never changes prices.</div>` : ""; return; }
  const key = s.key || (s.carrier + ":" + s.serviceType);
  const line = o.shippingLine, cur = line ? Number(line.price) || 0 : 0, pk = (state.rates && state.rates.pkg) || pkg();
  if (state.priceKey !== key) { state.priceKey = key; state.custPrice = Number(s.customerPrice != null ? s.customerPrice : s.price).toFixed(2); }
  if (cur > 0) { box.innerHTML = `<div class="banner info">This invoice already has a Shipping line of <b>${money(cur)}</b>. The app will leave that price as is and only add the tracking number to its description.</div>`; return; }
  const free = Number(o.total) >= 300 ? `<div class="muted">Heads up: on the website, orders of $300 or more (before discounts) ship free. Set the price to 0 if this one should too.</div>` : "";
  box.innerHTML = `<label><b>Shipping price on the invoice</b> (taxable) $ <input id="custPrice" type="number" min="0" max="1000" step="0.01" style="width:90px" value="${esc(state.custPrice)}"></label> ` +
    `<span class="muted">Filled with what the website would charge a customer for ${esc(s.service)}: the FedEx account rate for ${esc(pk.weightLb)} lb, ${esc(pk.length)} × ${esc(pk.width)} × ${esc(pk.height)} in${s.customerPriceNote ? ", " + esc(s.customerPriceNote) : ""}. Change it if needed. 0 leaves the price blank.</span>${free}`;
  $("custPrice").oninput = e => { state.custPrice = e.target.value; };
}
function updateReview() {
  const s = state.selected, a = readAddr();
  $("reviewText").innerHTML = s ? `<b>${esc(s.carrierName)} – ${esc(s.service)}</b> for <b>${money(s.price)}</b><br>To: ${esc([a.name, a.company, a.street1, a.street2, `${a.city}, ${a.state} ${a.zip}`].filter(Boolean).join(", "))}` +
    `<br>Package: ${esc(pkg().weightLb)} lb, ${esc(pkg().length)} × ${esc(pkg().width)} × ${esc(pkg().height)} in` +
    (state.order && state.order.source === "adhoc" ? `<br>Ad Hoc label (no order or invoice). Declared value / order total: ${money(state.order.total)}.` : "") : "Pick a rate above.";
  renderShipPrice();
  const b = blockers();
  $("btnBuy").disabled = b.length > 0 || state.busy;
  $("btnBuy").textContent = s ? `Buy ${s.carrier === "fedex" ? "FedEx" : "USPS"} label for ${money(s.price)}` : "Buy label";
  $("buyHint").textContent = b.join(" ");
}

$("btnBuy").onclick = async () => {
  const s = state.selected; if (!s || blockers().length || state.busy) return;
  const rsPrice = (state.order && state.order.source === "rs" && !(state.order.shippingLine && Number(state.order.shippingLine.price) > 0)) ? Math.max(0, Number(state.custPrice) || 0) : null;
  if (!confirm(`Buy this label now?\n\n${s.carrierName} – ${s.service}\n${money(s.price)}\n` + (rsPrice !== null ? `\nShipping price on the invoice: ${rsPrice > 0 ? money(rsPrice) : "(left blank)"}\n` : "") + `\nThe carrier charges the account when you click OK.`)) return;
  state.busy = true; $("btnBuy").disabled = true; msg("buyMsg", "info", "Buying the label…");
  try {
    const j = await api("/api/buy", { quote: s.quote, suiteAck: state.suiteAck, classConfirmed: state.classConfirmed || !(state.rates.residential && state.rates.residential.confirm), employee: localStorage.getItem(LS.name) || "", ...(rsPrice !== null ? { customerPrice: rsPrice } : {}) });
    msg("buyMsg", "", ""); state.bought = true; showLabel(j);
  } catch (e) { msg("buyMsg", "err", "Not bought: " + esc(e.message)); }
  finally { state.busy = false; updateReview(); }
};

function wbText(name, w) {
  if (!w) return "";
  if (w.error) return `<div class="banner err">${name}: couldn't save the tracking number (${esc(w.error)}). Add it by hand.</div>`;
  if (w.skipped) return `<div class="banner info">${name}: ${esc(w.skipped)}</div>`;
  if (w.dryRun) return `<div class="banner warn">${name}: tracking NOT saved (dry run / test label).</div>`;
  return `<div class="banner ok">${name}: tracking saved (${esc((w.done || []).join(", "))}).</div>` + (w.notes || []).map(n => `<div class="banner warn">${name}: ${esc(n)}</div>`).join("");
}
function showLabel(j) {
  show("labelCard");
  $("labelInfo").innerHTML = (j.test ? `<div class="banner test"><b>TEST LABEL – do not ship with it.</b></div>` : "") + (j.repeat ? `<div class="banner info">${esc(j.note)}</div>` : "") +
    `<div class="banner ok">Tracking: <b>${esc(j.trackingNumber)}</b> · <a href="${esc(j.trackUrl)}" target="_blank">track</a> · charged ${money(j.charged != null ? j.charged : j.quoted)}</div>` +
    ((j.adhoc || (state.order && state.order.source === "adhoc")) ? `<div class="banner info">Ad Hoc label: there is no website order or RepairShopr invoice, so no tracking write-back is needed.${j.ref ? ` Label reference: "${esc(j.ref)}".` : ""} Print or open the 4x6 PDF, and copy the tracking number if you need it.</div>`
      : wbText("Website order", j.writeback && j.writeback.woo) + wbText("RepairShopr invoice", j.writeback && j.writeback.rs));
  state.lastTracking = j.trackingNumber || "";
  let url = j.labelUrl || "";
  if (j.labelPdfBase64 && j.labelIsPdf !== false) {
    const bin = atob(j.labelPdfBase64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    url = URL.createObjectURL(new Blob([u8], { type: "application/pdf" }));
  } else if (j.labelPdfBase64) url = "data:image/png;base64," + j.labelPdfBase64;
  $("labelFrame").src = url; $("labelOpen").href = url;
  state.lastLabelUrl = url;
}
$("btnPrint").onclick = () => { try { $("labelFrame").contentWindow.focus(); $("labelFrame").contentWindow.print(); } catch (e) { window.open(state.lastLabelUrl, "_blank"); } };
$("btnCopyTrk").onclick = async () => {
  const t = state.lastTracking || ""; if (!t) return;
  try { await navigator.clipboard.writeText(t); $("btnCopyTrk").textContent = "Copied " + t; }
  catch (e) { window.prompt("Copy the tracking number:", t); }
  setTimeout(() => { $("btnCopyTrk").textContent = "Copy tracking number"; }, 3000);
};
$("btnNew").onclick = () => {
  resetBelow(); state.order = null; $("number").value = "";
  if (isAdhoc()) { fillAddr(null); $("adhocRef").value = ""; $("adhocTotal").value = ""; show("addrCard"); $("a_name").focus(); }
  else { show("addrCard", false); $("number").focus(); }
};
updateReview();
})();
