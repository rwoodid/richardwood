// Christmas Fitness Tracker - page logic.
// No login: a player taps her name and this device remembers it (localStorage).
// All saving goes through the "fitness" edge function, which checks every input.

const API_BASE = "https://huuhvadkavsxkqtdvups.supabase.co/functions/v1/fitness";
const ME_KEY = "fitness_me_v1";
const TOTAL = 11;          // outfield sessions
const KEEPER_TOTAL = 8;    // goalkeepers: conditioning (on the bike) + gym, no speed sessions
const SPEED_SESSIONS = ["w1-accdec", "w2-accdec", "w2-maxspeed"];

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------------------------------------------------------------- the squad (Eve's tables) and targets
const PLAYERS = [
  { id: "annie-colston", name: "Annie Colston", number: 9, cap: 769, mas: 106 },
  { id: "isi-meade", name: "Isi Meade", number: 4, cap: 779, mas: 108 },
  { id: "sahara-osborne-ricketts", name: "Sahara Osborne-Ricketts", number: 5, cap: 769, mas: 106 },
  { id: "charlie-taylor", name: "Charlie Taylor", number: 6, cap: 799, mas: 111 },
  { id: "katie-sherwood", name: "Katie Sherwood", number: 2, cap: 799, mas: 111 },
  { id: "tianna-russell-cartwright", name: "Tianna Russell-Cartwright", number: 20, cap: 814, mas: 113 },
  { id: "tori-st-clair", name: "Tori St Clair", number: 7, cap: 814, mas: 113 },
  { id: "libby-waylen", name: "Libby Waylen", number: 15, cap: 833, mas: 116 },
  { id: "karly-norman", name: "Karly Norman", number: 19, cap: 833, mas: 116 },
  { id: "lacy-liggett", name: "Lacy Liggett", number: 13, cap: 838, mas: 116 },
  { id: "sarah-king", name: "Sarah King", number: 17, cap: 853, mas: 118 },
  { id: "taylor-macdonald", name: "Taylor Macdonald", number: 8, cap: 857, mas: 119 },
  { id: "vi-budaieva", name: "Vi Budaieva", number: 30, cap: 868, mas: 120 },
  { id: "izzy-cook", name: "Izzy Cook", number: 10, cap: 896, mas: 124 },
  { id: "sky-bedwell", name: "Sky Bedwell", number: 27, cap: 896, mas: 124 },
  { id: "helena-diaz-butcher", name: "Helena Diaz-Butcher", number: 11, cap: 905, mas: 125 },
  { id: "isla-clare", name: "Isla Clare", number: 21, cap: 909, mas: 126 },
  { id: "elise-clayton", name: "Elise Clayton", number: 22, cap: 909, mas: 126 },
];
// Goalkeepers: shown in their own group in the picker, marked GK in the league table, 8 sessions.
const KEEPERS = [
  { id: "hannah-cox", name: "Hannah Cox", number: 1, gk: true },
  { id: "mia-smith", name: "Mia Smith", number: 31, gk: true },
  { id: "chloe-sansom", name: "Chloe Sansom", number: 39, gk: true },
];
const ALL_PLAYERS = PLAYERS.concat(KEEPERS);
const isKeeper = (p) => !!(p && p.gk);
const totalFor = (p) => (isKeeper(p) ? KEEPER_TOTAL : TOTAL);
const sessionsFor = (p) => (isKeeper(p) ? SESSIONS.filter((s) => !SPEED_SESSIONS.includes(s.id)) : SESSIONS);
const gkTag = (p) => (isKeeper(p) ? '<span class="gk-tag">GK</span>' : "");
const playerById = (id) => ALL_PLAYERS.find((p) => p.id === id);

// ---------------------------------------------------------------- the plan
const SESSIONS = [
  { id: "w1-accdec", week: 1, type: "speed", kind: "Speed", name: "Acc-Dec Speed", sug: "Suggested: Wed 23 Dec" },
  { id: "w1-fb1", week: 1, type: "gym", kind: "Gym", name: "Full Body 1", sug: "Suggested: Wed 23 Dec" },
  { id: "w1-capacity", week: 1, type: "cond", kind: "Conditioning", name: "Capacity", sug: "Suggested: Thu 24 Dec" },
  { id: "w1-mas", week: 1, type: "cond", kind: "Conditioning", name: "MAS", sug: "Suggested: Sun 27 Dec" },
  { id: "w1-fb2", week: 1, type: "gym", kind: "Gym", name: "Full Body 2", sug: "Suggested: Sun 27 Dec" },
  { id: "w2-capacity", week: 2, type: "cond", kind: "Conditioning", name: "Capacity", sug: "Suggested: Mon 28 Dec" },
  { id: "w2-accdec", week: 2, type: "speed", kind: "Speed", name: "Acc-Dec Speed", sug: "Suggested: Tue 29 Dec" },
  { id: "w2-fb1", week: 2, type: "gym", kind: "Gym", name: "Full Body 1", sug: "Suggested: Tue 29 Dec" },
  { id: "w2-mas", week: 2, type: "cond", kind: "Conditioning", name: "MAS", sug: "Suggested: Wed 30 Dec" },
  { id: "w2-maxspeed", week: 2, type: "speed", kind: "Speed", name: "Max Speed", sug: "Suggested: Thu 31 Dec" },
  { id: "w2-fb2", week: 2, type: "gym", kind: "Gym", name: "Full Body 2", sug: "Suggested: Thu 31 Dec" },
];
const sessionById = (id) => SESSIONS.find((s) => s.id === id);
const WEEKS = { 1: "Week 1 &middot; 21&ndash;27 Dec", 2: "Week 2 &middot; 28 Dec&ndash;3 Jan" };

const WARMUP = `
  <div class="warm">
    <h3>Warm-up first</h3>
    <p class="muted">Complete this prior to any on-feet conditioning or speed session.</p>
    <div class="warm-grid">
      <div><b>1. Raiser (over 10m)</b><ul><li>Jog x2</li><li>Backpedal x2</li><li>Side shuffles</li><li>Forward shuffles</li><li>Forward skips</li></ul></div>
      <div><b>2. Activation/Mobility</b><ul><li>Leg swings (forward &amp; back) &ndash; 10 each leg</li><li>Forward lunge &amp; twist &ndash; 5 each leg</li><li>Hamstring sweeps &ndash; 5 each leg</li><li>SL RDL &ndash; 5 each leg</li><li>Lateral lunge &amp; kick across &ndash; 5 each leg</li></ul></div>
      <div><b>3. Plyometrics</b><ul><li>Lateral hop &amp; stick x4 each side</li><li>Double leg pogos x10</li><li>Skip for height x10m</li><li>A skips x10m</li><li>Scissor bounds x10m</li></ul></div>
      <div><b>4. Mini sprint efforts</b><ul><li>10m @ 80%</li><li>15m @ 80%</li><li>15m @ 90%</li><li>15m @ 100%</li></ul></div>
    </div>
  </div>`;

function gymCards(rows) {
  return rows.map((r) => `
    <div class="ex-card">
      <div class="ex-title">${esc(r[0])}</div>
      <div class="ex-vm"><span class="tag">${esc(r[1])}</span><span class="tag">${esc(r[2])}</span></div>
      ${r[3] && r[3] !== "-" ? `<div>${esc(r[3])}</div>` : ""}
      ${r[4] && r[4] !== "N/A" ? `<div class="alt"><b>Alternative:</b> ${esc(r[4])}</div>` : ""}
    </div>`).join("");
}
const FB1 = [
  ["1A. Leg Press", "3x8", "3-4 RIR", "Pause for a second at the top & bottom of the movement", "Back Squat / DB Goblet Squat (at home)"],
  ["1B. Box Jump", "3x3", "Max", "Land on the box as soft as you can", "Countermovement Jump (as high as possible)"],
  ["2. DB Bench Press", "3x8", "3-4 RIR", "Pause for a second at the top & bottom of movement", "BW Push Ups"],
  ["3. Double leg hamstring curl", "3x6", "3-4 RIR", "3s to straighten leg, 1s to bent leg", "Resisted leg curl (lie on your front and have someone pull your ankle and you need to pull your heel to your bum)"],
  ["4. Cable Row", "3x10", "3-4 RIR", "Pull towards your belly button", "DB One Arm Row"],
];
const FB1_ROB = [
  ["a) Deadbug", "X12", "With Plate or DBs", "-", "BW at home"],
  ["b) Pallof Press with rotation", "x10 ES", "With band or cable", "Press out and rotate round", "Russian twists at home"],
  ["c) Side Plank", "x20s ES", "BW", "Keep hips off the floor", "BW"],
];
const FB2 = [
  ["1. BB RDL", "3x8", "3-4 RIR", "3s down, 1s up", "DB RDL"],
  ["2. Chin Ups", "3x8", "BW or assisted", "Pause for a second at the top & bottom of movement", "Lat Pulldown"],
  ["3. DB Split Squat", "3x6", "3-4 RIR", "Both feet on floor, keep chest up", "BW At Home"],
  ["4A. DB Seated Shoulder Press", "3x10", "3-4 RIR", "Squeeze your elbow to your ear", "BW Piked Push Up (At home)"],
  ["4B. DB Lateral Lunge", "3x6 ES", "3-4 RIR", "Keep chest up and squat to one side", "Copenhagen Plank Dips"],
];
const FB2_ROB = [
  ["a) SL Hamstring Hold", "x20s ES", "Foot elevated on bench", "Pull foot into bench & push hips high", "N/A"],
  ["b) SL Calf Raises", "X12 ES", "3 RIR (DB or Machine)", "2s down, 1s up and hold for 1s at top", "BW"],
];

// Goalkeepers: bike warm-up note instead of the on-feet sprint warm-up
const BIKE_WARMUP = `
  <div class="warm">
    <h3>Warm-up first</h3>
    <p class="muted">5&ndash;10 minutes of easy cycling, gradually building up, then 2&ndash;3 short efforts at the work intensity.</p>
  </div>`;

function detailHtml(s, me) {
  const base = s.id.slice(3);
  if (base === "accdec") return WARMUP + `
    <h3>Acc-Dec Speed</h3>
    <p class="muted">For marking cones, use 1 big step as 1m.</p>
    <p><b>1. Accelerations</b></p><ul><li>Complete 1x effort over 10m</li><li>Complete 1x effort over 20m</li><li>Complete 2x effort over 30m</li></ul>
    <p><b>2. Decelerations</b></p><ul><li>Accelerate out to 5m and stop x2</li><li>Accelerate out to 10m and stop x2</li></ul>
    <p><b>3. Change of Direction</b></p><ul><li>Accelerate out to 10m, stop and accelerate back to start</li><li>Complete 2 max efforts on each leg</li></ul>
    <img class="pitch-img" src="pitch-accdec.png" alt="Pitch diagram for the Acc-Dec speed session">`;
  if (base === "maxspeed") return WARMUP + `
    <h3>Max Speed</h3>
    <p><b>1. High Speed Runs</b></p><ul><li>Complete 4x full pitch lengths</li><li>Each rep in 20s</li><li>Take 40s rest between</li><li>Focus on good running mechanics</li></ul>
    <p><b>2. Max Velocity</b></p><ul><li>Build up speed over first 15m to edge of box</li><li>Hold speed over 30m to other side of 6-yard</li><li>1x @ 80%</li><li>1x @ 90%</li><li>2x @ 100%</li></ul>
    <img class="pitch-img" src="pitch-maxspeed.png" alt="Pitch diagram for the Max Speed session">`;
  if (base === "capacity" && isKeeper(me)) return BIKE_WARMUP + `
    <h3>Capacity &ndash; on the bike</h3>
    <p>Complete 4 rounds of the following:</p>
    <ul><li>4 mins @ 8/10</li><li>3 mins @ 2/10</li></ul>`;
  if (base === "mas" && isKeeper(me)) return BIKE_WARMUP + `
    <h3>MAS &ndash; on the bike</h3>
    <p>Complete 2 sets of 8 reps:</p>
    <ul><li>30s on @ 9/10</li><li>30s rest</li></ul>`;
  if (base === "capacity") return WARMUP + `
    <h3>Capacity</h3>
    <div class="target-box"><div class="t-label">Your target each rep</div><div class="t-val">${me.cap} m</div><div class="t-sub">The distances are a minimum for each rep</div></div>
    <p>Complete 4 rounds of the following:</p>
    <ul><li>4 mins @ 8/10 &ndash; aim for ${me.cap} m</li><li>3 mins active recovery &ndash; walk or light jog</li></ul>
    <p class="muted"><b>If completing off-feet:</b> 4 rounds of 4 mins @ 8/10, 3 mins @ 2/10</p>`;
  if (base === "mas") return WARMUP + `
    <h3>MAS</h3>
    <div class="target-box"><div class="t-label">Your target in each 30s</div><div class="t-val">${me.mas} m</div><div class="t-sub">In 30s, reach this distance (minimum)</div></div>
    <ol><li>Complete 8 reps of 30s on, 30s rest</li><li>Once done 8 reps, take 90s rest</li><li>Repeat 8 reps of 30s on, 30s off</li></ol>
    <p class="muted"><b>If completing off-feet:</b> 2 x 8 of 30s on @ 9/10, 30s rest</p>`;
  if (base === "fb1") return `
    <p class="muted">RIR = Reps in reserve at end of set. ES = each side.</p>
    ${isKeeper(me) ? "" : '<div class="warn-note">Always complete the speed session before a gym session.</div>'}
    ${gymCards(FB1)}
    <h3>Robustness &ndash; 3 rounds</h3>
    ${gymCards(FB1_ROB)}`;
  if (base === "fb2") return `
    <p class="muted">RIR = Reps in reserve at end of set. ES = each side.</p>
    ${isKeeper(me) ? "" : '<div class="warn-note">Always complete the speed session before a gym session.</div>'}
    ${gymCards(FB2)}
    <h3>Robustness &ndash; 3 rounds</h3>
    ${gymCards(FB2_ROB)}`;
  return "";
}

// ---------------------------------------------------------------- state
let state = { today: null, ticks: [], extras: [], notes: [], coach_notes: [] };
let me = null;
let week = null;
let openSession = null;
const pending = new Set();

function loadMe() {
  try { const id = localStorage.getItem(ME_KEY); return playerById(id) || null; } catch (e) { return null; }
}
function saveMe(id) { try { if (id) localStorage.setItem(ME_KEY, id); else localStorage.removeItem(ME_KEY); } catch (e) { /* ignore */ } }

async function api(route, body) {
  const opts = body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { method: "GET" };
  opts.cache = "no-store";
  const res = await fetch(API_BASE + route, opts);
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok || !data || data.ok === false) {
    const err = new Error((data && data.error) || "Could not reach the server. Check your connection and try again.");
    err.status = res.status;
    throw err;
  }
  return data;
}

async function refresh() {
  const data = await api("/state");
  state = { today: data.today, ticks: data.ticks || [], extras: data.extras || [], notes: data.notes || [], coach_notes: data.coach_notes || [] };
}

let toastTimer = null;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso + "T12:00:00Z");
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
};
const firstName = (p) => p.name.split(" ")[0];

// ---------------------------------------------------------------- who are you
function photoHtml(p) { return `<img src="photos/${p.id}.webp" alt="" loading="lazy">`; }

function playerCard(p) {
  return `
    <button class="pcard${isKeeper(p) ? " gk" : ""}" type="button" data-id="${p.id}">
      <span class="badge-number">${p.number}</span>${isKeeper(p) ? '<span class="gk-badge">GK</span>' : ""}
      <div class="photo">${photoHtml(p)}</div>
      <div class="names"><span class="first">${esc(p.name.split(" ")[0])}</span><span class="last">${esc(p.name.split(" ").slice(1).join(" "))}</span></div>
    </button>`;
}
function renderPicker() {
  $("#pick-grid").innerHTML = PLAYERS.slice().sort((a, b) => a.number - b.number).map(playerCard).join("");
  const kg = $("#pick-grid-gk");
  if (kg) kg.innerHTML = KEEPERS.map(playerCard).join("");
}
// "Not you? Switch player", and the club badge in the header: forget the remembered player and show the grid.
function switchPlayer() {
  noteEditing = null;
  saveMe(null);
  me = null;
  checkinOpen = false;
  showPicker();
  renderCheckin();
  window.scrollTo(0, 0);
}
// The badge in the coach view or on the coach PIN screen: back to the players' page. The coach stays logged in.
function coachHome() {
  leaveCoach();
  showPicker();
  window.scrollTo(0, 0);
}
function showPicker() {
  document.body.classList.add("choosing");
  $("#pick-screen").hidden = false;
}
function hidePicker() {
  $("#pick-screen").hidden = true;
  document.body.classList.remove("choosing");
}

// ---------------------------------------------------------------- my plan
function myTicks() { return state.ticks.filter((t) => t.player === me.id); }
function tickFor(sid) { return state.ticks.find((t) => t.player === me.id && t.session === sid); }
function pctOf(done, total = TOTAL) { return Math.round((done / total) * 100); }

function currentWeek() {
  if (!state.today) return 1;
  return state.today >= "2026-12-28" ? 2 : 1;
}

function cheerText(done) {
  const total = totalFor(me);
  const left = total - done;
  const name = esc(firstName(me));
  if (done === 0) return `Let's go, ${name}! Tick off each session as you do it and get in the <b>best possible shape for Fulham away</b>.`;
  if (done === total) return `<b>100%! Incredible, ${name}.</b> All ${total} sessions done. You'll be flying for Fulham away!`;
  if (done >= total - 2) return `So close, ${name}! Just <b>${left} to go</b> for 100%. Fulham away is coming.`;
  if (done >= Math.ceil(total / 2)) return `Over halfway, ${name}! <b>${done} of ${total}</b> done. Keep building for Fulham away.`;
  return `Great start, ${name}! <b>${done} of ${total}</b> done. Every session gets you closer to your best for Fulham away.`;
}

function renderPlan() {
  const total = totalFor(me);
  const ids = sessionsFor(me).map((s) => s.id);
  const mine = myTicks().filter((t) => ids.includes(t.session));
  const done = mine.length;
  const approved = mine.filter(isApproved).length;
  const submitted = done - approved;
  const pct = pctOf(approved, total);
  const ring = $("#ring");
  ring.style.setProperty("--p", String(pct));
  ring.classList.toggle("full", approved === total);
  $("#ring-pct").textContent = pct + "%";
  $("#ring-count").textContent = `${approved} of ${total} approved`;
  let sub = $("#ring-sub");
  if (!sub) { sub = document.createElement("small"); sub.id = "ring-sub"; sub.className = "ring-sub"; $("#ring-count").after(sub); }
  sub.textContent = submitted ? `+${submitted} submitted` : "";
  sub.hidden = !submitted;
  $("#who-name").innerHTML = esc(me.name) + gkTag(me);
  $("#who-photo").innerHTML = photoHtml(me);
  $("#cheer").innerHTML = cheerText(approved) + (submitted ? ` <span class="status-submitted">${submitted} submitted</span>, waiting for a coach to approve.` : "");

  if (week === null) week = currentWeek();
  document.querySelectorAll(".week-btn").forEach((b) => b.classList.toggle("selected", Number(b.dataset.week) === week));

  const rule = $(".rule");
  if (rule) rule.innerHTML = isKeeper(me)
    ? "Do every session this week, on whichever day suits you. Keepers do the conditioning on the bike, plus the gym sessions. Tap a session to see what to do."
    : "Do every session this week, on whichever day suits you. <b>Always do the speed session before a gym session.</b> Tap a session to see what to do.";
  const hint = $("#extra-hint");
  if (hint) hint.textContent = `Done something extra or different, like a run, a match, the bike or a class? Log it here. Extras count as a bonus in the league table, but your plan % stays out of ${total} sessions.`;
  document.body.classList.toggle("keeper", isKeeper(me));
  $("#sessions").innerHTML = sessionsFor(me).filter((s) => s.week === week).map((s) => {
    const t = tickFor(s.id);
    let sub = esc(s.sug);
    if (!isKeeper(me) && s.name === "Capacity") sub = `Your target: <span class="target">${me.cap} m</span> per 4 min rep &middot; ` + sub;
    if (!isKeeper(me) && s.name === "MAS") sub = `Your target: <span class="target">${me.mas} m</span> per 30s &middot; ` + sub;
    if (isKeeper(me) && s.type === "cond") sub = "On the bike &middot; " + sub;
    const approved = isApproved(t);
    if (t) sub = approved ? approvedHtml(t) + ` <span class="sess-done-on">&middot; Done ${esc(fmtDate(t.done_on))}</span>`
      : `<span class="status-submitted">&#10003; Submitted</span> <span class="sess-done-on">&middot; ${esc(fmtDate(t.done_on))} &middot; awaiting approval</span>`;
    return `
      <div class="sess type-${s.type} ${t ? (approved ? "approved done" : "submitted") : ""}" data-id="${s.id}" role="button" tabindex="0" aria-label="${esc(s.name)}: see the session">
        <div class="sess-type"></div>
        <div class="sess-main">
          <div class="sess-kind">${esc(s.kind)}</div>
          <div class="sess-name">${esc(s.name)}</div>
          <div class="sess-sub">${sub}</div>
        </div>
        ${approved
          ? `<div class="sess-tick approved-tick" aria-label="${esc(approvalLabel(t))}: ${esc(s.name)}"><span class="rosette-slot">${rosetteSvg()}</span><small>Approved</small></div>`
          : `<button class="sess-tick" type="button" data-tick="${s.id}" aria-pressed="${t ? "true" : "false"}" aria-label="${t ? "Untick" : "Tick"} ${esc(s.name)}">
          <span class="tick-box">&#10003;</span><small>${t ? "Submitted" : "Tick"}</small>
        </button>`}
      </div>
      ${coachNoteHtml(s.id)}
      ${noteHtml(s)}`;
  }).join("");
  $("#rtt-note").hidden = week !== 2;
}

async function toggleTick(sid) {
  if (pending.has(sid)) return;
  const was = !!tickFor(sid);
  if (was && isApproved(tickFor(sid))) { toast("A coach has approved this session, so it cannot be unticked."); return; }
  pending.add(sid);
  // show the change straight away, then confirm with the server
  if (was) state.ticks = state.ticks.filter((t) => !(t.player === me.id && t.session === sid));
  else state.ticks.push({ player: me.id, session: sid, done_on: state.today });
  renderPlan();
  if (openSession === sid) updateDetailTick();
  try {
    await api("/tick", { player: me.id, session: sid, done: !was });
    await refresh();
    const ids = sessionsFor(me).map((s) => s.id);
    const done = myTicks().filter((t) => ids.includes(t.session)).length;
    const total = totalFor(me);
    if (!was) toast(done === total ? `All ${total} sessions submitted. Brilliant! A coach will approve them.` : `Submitted! ${done} of ${total} sent (${pctOf(done, total)}%), waiting for approval`);
  } catch (e) {
    toast(e.message);
    try { await refresh(); } catch (_e) { /* keep optimistic view */ }
  } finally {
    pending.delete(sid);
    renderAll();
    if (openSession === sid) updateDetailTick();
  }
}

// ---------------------------------------------------------------- modification notes
// A player can note what she did differently from Eve's plan. Notes are plain text and never change the %.
const NOTE_MAX = 200;
let noteEditing = null;          // session id whose note box is open
let noteDraft = "";              // what is typed in the open box, kept across redraws
const noteSaving = new Set();

function noteFor(sid) {
  const n = state.notes.find((x) => x.player === me.id && x.session === sid);
  return n ? String(n.note || "") : "";
}
function cleanNote(v) { return String(v || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim(); }

function noteHtml(s) {
  const note = noteFor(s.id);
  if (noteEditing === s.id) {
    return `
      <div class="note note-edit" data-note-box="${s.id}">
        <label class="note-label" for="note-input-${s.id}">Did anything differently? <span>(optional)</span></label>
        <textarea id="note-input-${s.id}" class="note-input" data-note-input="${s.id}" maxlength="${NOTE_MAX}" rows="2"
          placeholder="e.g. did 8kg instead of 10kg, or skipped the jump version">${esc(noteDraft)}</textarea>
        <div class="note-row">
          <span class="note-count" data-note-count="${s.id}"></span>
          <button class="note-btn" type="button" data-note-cancel="${s.id}">Cancel</button>
          ${note ? `<button class="note-btn note-clear" type="button" data-note-clear="${s.id}">Clear note</button>` : ""}
          <button class="note-btn note-save" type="button" data-note-save="${s.id}">Save note</button>
        </div>
        <p class="note-msg" data-note-msg="${s.id}" role="status"></p>
      </div>`;
  }
  if (note) {
    return `
      <div class="note note-has">
        <div class="note-text"><span class="note-tag">Changed:</span> ${esc(note)}</div>
        <button class="note-link" type="button" data-note-edit="${s.id}" aria-label="Edit your note for ${esc(s.name)}">Edit</button>
      </div>`;
  }
  return `
    <div class="note">
      <button class="note-link note-add" type="button" data-note-edit="${s.id}">&#9998; Add a note if you changed anything</button>
    </div>`;
}

function fillNoteEditor(sid, focus) {
  const input = document.querySelector(`[data-note-input="${sid}"]`);
  if (!input) return;
  input.value = noteDraft;
  updateNoteCount(sid);
  if (focus) { try { input.focus(); input.setSelectionRange(input.value.length, input.value.length); } catch (e) { /* ignore */ } }
}
function updateNoteCount(sid) {
  const input = document.querySelector(`[data-note-input="${sid}"]`);
  const count = document.querySelector(`[data-note-count="${sid}"]`);
  if (input && count) count.textContent = `${input.value.length}/${NOTE_MAX}`;
}
function openNoteEditor(sid) {
  noteEditing = sid;
  noteDraft = noteFor(sid);
  renderPlan();
  fillNoteEditor(sid, true);
}
function closeNoteEditor() {
  noteEditing = null;
  renderPlan();
}
function setLocalNote(sid, note) {
  state.notes = state.notes.filter((x) => !(x.player === me.id && x.session === sid));
  if (note) state.notes.push({ player: me.id, session: sid, note });
}
async function saveNote(sid, value) {
  if (noteSaving.has(sid)) return;
  const note = cleanNote(value);
  if (note.length > NOTE_MAX) {
    const msg = document.querySelector(`[data-note-msg="${sid}"]`);
    if (msg) msg.textContent = `Notes can be at most ${NOTE_MAX} characters.`;
    return;
  }
  if (note === noteFor(sid)) { closeNoteEditor(); return; }   // nothing changed: no write
  noteSaving.add(sid);
  const btn = document.querySelector(`[data-note-save="${sid}"]`);
  if (btn) btn.disabled = true;
  try {
    const r = await api("/note", { player: me.id, session: sid, note });
    setLocalNote(sid, typeof r.note === "string" ? r.note : "");
    noteEditing = null;
    renderPlan();
    toast(note ? "Note saved." : "Note cleared.");
  } catch (e) {
    const msg = document.querySelector(`[data-note-msg="${sid}"]`);
    if (msg) msg.textContent = e.message;
    else toast(e.message);
  } finally {
    noteSaving.delete(sid);
    if (btn) btn.disabled = false;
  }
}

// ---------------------------------------------------------------- session detail
function openDetail(sid) {
  const s = sessionById(sid);
  if (!s) return;
  openSession = sid;
  $("#detail-week").innerHTML = WEEKS[s.week] + " &middot; " + esc(s.kind);
  $("#detail-title").textContent = s.name;
  $("#detail-body").innerHTML = detailHtml(s, me);
  updateDetailTick();
  $("#detail").hidden = false;
  $(".detail-dialog").scrollTop = 0;
  document.body.style.overflow = "hidden";
}
function updateDetailTick() {
  const t = tickFor(openSession);
  const b = $("#detail-tick");
  const appr = isApproved(t);
  b.innerHTML = appr ? approvedHtml(t) : t ? "Submitted &#10003;  (tap to untick)" : "Mark as done";
  b.disabled = appr;
  b.classList.toggle("btn-locked", appr);
  b.classList.toggle("btn-done", !!t && !appr);
  b.classList.toggle("btn-primary", !t);
  let st = $("#detail-status");
  if (!st) { st = document.createElement("div"); st.id = "detail-status"; st.className = "detail-status"; $("#detail-body").before(st); }
  st.innerHTML = (t ? (appr ? "" : '<span class="status-submitted">Submitted &middot; awaiting a coach\'s approval</span>') : "") + coachNoteHtml(openSession);
  st.hidden = !st.innerHTML;
}
function closeDetail() {
  openSession = null;
  $("#detail").hidden = true;
  document.body.style.overflow = "";
}

// ---------------------------------------------------------------- extra work
const KINDS = ["Run", "Bike", "Gym", "Match", "Class", "Walk", "Swim"];
// newest first, by when the work was done (done_at; older rows fall back to the day)
function extraWhen(e) { const t = e.done_at ? new Date(e.done_at).getTime() : new Date(e.done_on + "T12:00:00Z").getTime(); return Number.isFinite(t) ? t : 0; }
function myExtras() { return state.extras.filter((e) => e.player === me.id).slice().sort((a, b) => extraWhen(b) - extraWhen(a) || b.id - a.id); }
function fmtExtraWhen(e) {
  if (!e.done_at) return fmtDate(e.done_on);
  const d = new Date(e.done_at);
  const day = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/London" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/London" });
  return day + " \u00b7 " + time;
}
// UK date and time now, as {date: "YYYY-MM-DD", time: "HH:MM"}, with the time rounded down to 5 minutes
function ukNow() {
  const parts = {};
  for (const p of new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date())) parts[p.type] = p.value;
  const m = Math.floor(Number(parts.minute) / 5) * 5;
  return { date: parts.year + "-" + parts.month + "-" + parts.day, time: parts.hour + ":" + String(m).padStart(2, "0") };
}
const EXTRA_FROM = "2026-12-21", EXTRA_TO = "2027-01-03";
function resetExtraWhen() {
  const now = ukNow();
  const date = $("#extra-date"), time = $("#extra-time");
  if (!date || !time) return;
  const today = state.today || now.date;
  date.min = EXTRA_FROM;
  date.max = today < EXTRA_TO ? today : EXTRA_TO;   // no future days
  let d = now.date;
  if (d < EXTRA_FROM) d = EXTRA_FROM;
  if (d > date.max) d = date.max;
  date.value = d;
  time.value = now.time;
}

function renderExtra() {
  $("#kind-chips").innerHTML = KINDS.map((k) => `<button class="chip" type="button" data-kind="${k}">${k}</button>`).join("");
  const list = myExtras();
  const mins = list.reduce((a, e) => a + e.minutes, 0);
  $("#extra-count").textContent = list.length ? `${list.length} logged \u00b7 ${mins} min` : "";
  $("#extra-list").innerHTML = list.length ? list.map((e) => `
    <div class="extra-item">
      <div class="extra-mins">${e.minutes}<small>min</small></div>
      <div class="extra-info"><div class="extra-kind">${esc(e.kind)}</div><div class="extra-meta">${esc(fmtExtraWhen(e))}${e.note ? " \u00b7 " + esc(e.note) : ""}</div></div>
      <button class="extra-del" type="button" data-del="${e.id}">Delete</button>
    </div>`).join("") : '<p class="empty">No extra work logged yet.</p>';
}

async function saveExtra(ev) {
  ev.preventDefault();
  const msg = $("#extra-msg");
  const kind = $("#extra-kind").value.trim();
  const minutes = Number($("#extra-minutes").value);
  const note = $("#extra-note").value.trim();
  const doneDate = $("#extra-date").value;
  const doneTime = $("#extra-time").value;
  msg.className = "form-msg";
  if (!doneDate || !doneTime) { msg.className = "form-msg fail"; msg.textContent = "Please pick the day and time you did it."; return; }
  if (doneDate < EXTRA_FROM || doneDate > EXTRA_TO) { msg.className = "form-msg fail"; msg.textContent = "Please pick a day between 21 December and 3 January."; return; }
  if (!kind) { msg.className = "form-msg fail"; msg.textContent = "Please say what you did."; return; }
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600) { msg.className = "form-msg fail"; msg.textContent = "Minutes must be a whole number from 1 to 600."; return; }
  $("#extra-save").disabled = true;
  try {
    await api("/extra", { player: me.id, kind, minutes, note, done_date: doneDate, done_time: doneTime.slice(0, 5) });
    await refresh();
    $("#extra-kind").value = ""; $("#extra-minutes").value = ""; $("#extra-note").value = "";
    resetExtraWhen();
    msg.textContent = "Saved! Extra work added.";
    renderAll();
  } catch (e) {
    msg.className = "form-msg fail"; msg.textContent = e.message;
  } finally {
    $("#extra-save").disabled = false;
  }
}

async function deleteExtra(id) {
  if (!confirm("Delete this extra work?")) return;
  try {
    await api("/extra/delete", { player: me.id, id });
    await refresh();
    renderAll();
  } catch (e) { toast(e.message); }
}

// ---------------------------------------------------------------- league table
function standings() {
  const rows = ALL_PLAYERS.map((p) => {
    const ids = sessionsFor(p).map((s) => s.id);
    const total = totalFor(p);
    const ticks = state.ticks.filter((t) => t.player === p.id && ids.includes(t.session));
    const done = ticks.filter(isApproved).length;
    const ex = state.extras.filter((e) => e.player === p.id);
    return { p, total, done, pending: ticks.length - done, pct: pctOf(done, total), extras: ex.length, mins: ex.reduce((a, e) => a + e.minutes, 0) };
  });
  rows.sort((a, b) => b.pct - a.pct || b.extras - a.extras || a.p.name.localeCompare(b.p.name));
  let rank = 0;
  rows.forEach((r, i) => {
    if (i === 0 || r.pct !== rows[i - 1].pct || r.extras !== rows[i - 1].extras) rank = i + 1;
    r.rank = rank;
  });
  return rows;
}

function renderTable() {
  const rows = standings();
  const medal = { 1: "\ud83e\udd47", 2: "\ud83e\udd48", 3: "\ud83e\udd49" };
  const top = rows.filter((r) => r.rank <= 3 && r.done + r.pending + r.extras > 0);
  const order = [2, 1, 3];
  $("#podium").innerHTML = top.length ? order.map((rk) => {
    const r = top.find((x) => x.rank === rk);
    if (!r) return "";
    return `<div class="pod p${rk}"><div class="pod-rank">${medal[rk]}</div><div class="pod-photo">${photoHtml(r.p)}</div>
      <div class="pod-name">${esc(r.p.name)}${gkTag(r.p)}</div><div class="pod-pct">${r.pct}%</div>${r.pending ? `<div class="pod-pend">+${r.pending} pending</div>` : ""}</div>`;
  }).join("") : "";
  $("#table").innerHTML = rows.map((r) => `
    <div class="row ${me && r.p.id === me.id ? "me" : ""} ${r.done === r.total ? "full" : ""}">
      <div class="row-rank">${r.rank}</div>
      <div class="row-photo">${photoHtml(r.p)}</div>
      <div class="row-main">
        <div class="row-name">${esc(r.p.name)}${gkTag(r.p)}${me && r.p.id === me.id ? '<span class="you">YOU</span>' : ""}</div>
        <div class="bar"><i style="width:${r.pct}%"></i><span class="bar-pending" style="width:${pctOf(Math.min(r.pending, r.total - r.done), r.total)}%"></span></div>
        <div class="row-sub">${r.done} of ${r.total} approved${r.pending ? ` <span class="pend-pill">${r.pending} pending</span>` : ""}${r.extras ? ` \u00b7 +${r.extras} extra${r.extras === 1 ? "" : "s"} (${r.mins} min)` : ""}</div>
      </div>
      ${notesMarker(r.p)}
      <div class="row-pct">${r.pct}%<small>approved</small></div>
    </div>`).join("");
}

// ---------------------------------------------------------------- league table: note markers
// A small pencil + count for players who wrote modification notes. Notes never change % or order.
function notesOf(pid) {
  const order = SESSIONS.map((x) => x.id);
  const p0 = playerById(pid);
  const ids = sessionsFor(p0).map((s) => s.id);
  return state.notes.filter((n) => n.player === pid && sessionById(n.session) && ids.includes(n.session) && String(n.note || "").trim())
    .sort((a, b) => order.indexOf(a.session) - order.indexOf(b.session));
}
function notesMarker(p) {
  const n = notesOf(p.id).length;
  if (!n) return "";
  return ` <button class="note-marker" type="button" data-notes-for="${p.id}" aria-label="${esc(p.name)}: ${n} note${n === 1 ? "" : "s"} about changes to the plan" title="Notes about changes">&#9998; ${n}</button>`;
}
let notesOpenFor = null;
function openNotesPanel(pid) {
  const p = playerById(pid);
  if (!p) return;
  const list = notesOf(pid);
  if (!list.length) return;
  notesOpenFor = pid;
  $("#notes-title").textContent = p.name;
  $("#notes-sub").textContent = `${list.length} note${list.length === 1 ? "" : "s"} about changes to the plan`;
  $("#notes-body").innerHTML = list.map((n) => {
    const s = sessionById(n.session);
    return `<div class="notes-item type-${s.type}">
        <div class="notes-sess"><span class="notes-week">Week ${s.week}</span> <span class="notes-kind">${esc(s.kind)}</span><div class="notes-name">${esc(s.name)}</div></div>
        <div class="notes-text">${esc(String(n.note))}</div>
      </div>`;
  }).join("");
  $("#notes-panel").hidden = false;
  $(".notes-dialog").scrollTop = 0;
  document.body.style.overflow = "hidden";
}
function closeNotesPanel() {
  notesOpenFor = null;
  $("#notes-panel").hidden = true;
  document.body.style.overflow = "";
}

// ---------------------------------------------------------------- tabs
function showTab(name) {
  for (const t of ["plan", "extra", "table"]) {
    $("#tab-" + t).classList.toggle("active", t === name);
    $("#panel-" + t).hidden = t !== name;
  }
  window.scrollTo(0, 0);
  if (name === "table" || name === "plan") refresh().then(renderAll).catch(() => {});
  if (name === "extra") resetExtraWhen();
}

function renderAll() {
  if (!me) return;
  renderPlan();
  renderExtra();
  renderTable();
  if (notesOpenFor) { if (notesOf(notesOpenFor).length) openNotesPanel(notesOpenFor); else closeNotesPanel(); }
}

// ---------------------------------------------------------------- check-in gate ("Before you start")
// Until a player taps "I've read this and I'm in", her plan, extra work and league table are visible but greyed out.
// The check-in is saved on the server, so it counts on any device. Opening her page also records "last seen".
const checkin = {};        // player id -> {known, checked_in, checked_in_at, failed}
let checkinOpen = false;   // the read-only explainer, reopened from the "Checked in" pill
let checkinBusy = false;
let checkinJustDone = false;
const checkinInfo = (id) => checkin[id] || (checkin[id] = { known: false, checked_in: false, checked_in_at: null, failed: false });
const gateLocked = () => !!me && !checkinInfo(me.id).checked_in && !checkinInfo(me.id).failed;

function checkinItemsHtml() {
  const gk = isKeeper(me);
  const items = [
    ["&#127942;", "The <b>Road to Fulham</b> Christmas Fitness Challenge runs from <b>21 Dec to 3 Jan</b>."],
    gk ? ["&#128690;", "As a goalkeeper you have <b>8 sessions</b>: conditioning on the bike and gym. No speed sessions."]
       : ["&#128203;", "You have <b>11 sessions</b> across the two weeks: speed, gym and conditioning."],
  ];
  if (!gk) items.push(["&#9889;", "<b>Speed before gym:</b> always do the speed session before a gym session."]);
  items.push(["&#127894;&#65039;", "Tick a session when you've done it. It shows as <b>Submitted</b> until a coach approves it, then you get a <b>rosette</b>."]);
  items.push(["&#9998;", "Changed or swapped anything? Add a <b>note</b> to that session so your coach knows."]);
  items.push(["&#10133;", "Did something extra, like a run, match or class? Log it under <b>Extra Work</b>."]);
  return '<ul class="checkin-list">' + items.map((it) => '<li><span class="ci-ico">' + it[0] + '</span><span>' + it[1] + '</span></li>').join("") + '</ul>';
}

function renderCheckin() {
  const slot = $("#checkin-slot");
  if (!slot) return;
  const locked = gateLocked();
  document.body.classList.toggle("gate-locked", locked);
  for (const el of [document.querySelector("nav.tabs"), document.querySelector("main")]) {
    if (!el) continue;
    if (locked) { el.setAttribute("aria-disabled", "true"); el.setAttribute("inert", ""); }
    else { el.removeAttribute("aria-disabled"); el.removeAttribute("inert"); }
  }
  if (!me || coachMode) { slot.hidden = true; slot.innerHTML = ""; return; }
  const info = checkinInfo(me.id);
  if (!info.checked_in) {
    if (info.failed) { slot.hidden = true; slot.innerHTML = ""; return; }
    slot.hidden = false;
    slot.innerHTML = '<div class="checkin-card" id="checkin-card" role="region" aria-labelledby="checkin-title">' +
      '<h2 id="checkin-title">Before you start</h2>' +
      '<p class="checkin-hello">Hi ' + esc(firstName(me)) + '! Please read this quick guide first. Your plan is underneath, greyed out until you tap the button.</p>' +
      checkinItemsHtml() +
      '<button class="btn btn-primary checkin-go" id="checkin-go" type="button"' + (checkinBusy ? " disabled" : "") + '>' + (checkinBusy ? "Saving&hellip;" : "&#128077; I've read this and I'm in") + '</button>' +
      '<p class="checkin-msg" id="checkin-msg" role="status"></p></div>';
    return;
  }
  slot.hidden = false;
  if (checkinJustDone) {
    slot.innerHTML = '<div class="checkin-card checkin-done" id="checkin-card"><div class="big">&#127881;</div><h2>You\'re in, ' + esc(firstName(me)) + '!</h2><p class="checkin-hello">Your plan is unlocked. Let\'s go for Fulham away!</p></div>';
    addConfetti($("#checkin-card"));
    return;
  }
  if (checkinOpen) {
    slot.innerHTML = '<div class="checkin-card" id="checkin-card" role="region" aria-labelledby="checkin-title">' +
      '<h2 id="checkin-title">Before you start</h2>' +
      '<p class="checkin-hello">&#10003; You checked in' + (info.checked_in_at ? " on " + esc(fmtWhen(info.checked_in_at)) : "") + '. Here is the guide again.</p>' +
      checkinItemsHtml() +
      '<button class="btn btn-ghost checkin-close" id="checkin-close" type="button">Close</button></div>';
    return;
  }
  slot.innerHTML = '<button class="checkin-pill" id="checkin-pill" type="button" aria-expanded="false">&#10003; Checked in</button>';
}

async function loadCheckin() {
  if (!me) return;
  const id = me.id;
  const info = checkinInfo(id);
  try {
    const r = await api("/seen", { player: id });
    info.known = true; info.failed = false;
    info.checked_in = !!r.checked_in; info.checked_in_at = r.checked_in_at || null;
  } catch (e) {
    // Can't reach the server: don't leave her stuck behind the gate.
    if (!info.known) info.failed = true;
  }
  if (me && me.id === id) renderCheckin();
}

async function doCheckin() {
  if (!me || checkinBusy) return;
  const id = me.id;
  checkinBusy = true;
  renderCheckin();
  try {
    const r = await api("/checkin", { player: id });
    const info = checkinInfo(id);
    info.known = true; info.failed = false; info.checked_in = true; info.checked_in_at = r.checked_in_at || null;
    checkinBusy = false;
    checkinJustDone = true;
    renderCheckin();
    setTimeout(() => { checkinJustDone = false; renderCheckin(); }, 2600);
  } catch (e) {
    checkinBusy = false;
    renderCheckin();
    const m = $("#checkin-msg");
    if (m) m.textContent = e.message || "Could not save. Check your connection and try again.";
  }
}

function setupCheckin() {
  $("#checkin-slot").addEventListener("click", (e) => {
    if (e.target.closest("#checkin-go")) { doCheckin(); return; }
    if (e.target.closest("#checkin-pill")) { checkinOpen = true; renderCheckin(); return; }
    if (e.target.closest("#checkin-close")) { checkinOpen = false; renderCheckin(); }
  });
}

// ---------------------------------------------------------------- start
async function start() {
  renderPicker();
  const pickPlayer = (e) => {
    const b = e.target.closest(".pcard");
    if (!b) return;
    me = playerById(b.dataset.id);
    saveMe(me.id);
    week = null;
    hidePicker();
    showTab("plan");
    renderAll();
    checkCelebrations();
    checkinOpen = false;
    renderCheckin();
    loadCheckin();
  };
  $("#pick-grid").addEventListener("click", pickPlayer);
  $("#pick-grid-gk").addEventListener("click", pickPlayer);
  $("#switch-player").addEventListener("click", switchPlayer);
  $("#home-badge").addEventListener("click", switchPlayer);
  document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));
  $("#week-bar").addEventListener("click", (e) => {
    const b = e.target.closest(".week-btn");
    if (!b) return;
    week = Number(b.dataset.week);
    noteEditing = null;
    renderPlan();
  });
  $("#sessions").addEventListener("click", (e) => {
    const edit = e.target.closest("[data-note-edit]");
    if (edit) { openNoteEditor(edit.dataset.noteEdit); return; }
    const cancel = e.target.closest("[data-note-cancel]");
    if (cancel) { closeNoteEditor(); return; }
    const clear = e.target.closest("[data-note-clear]");
    if (clear) { saveNote(clear.dataset.noteClear, ""); return; }
    const save = e.target.closest("[data-note-save]");
    if (save) { const sid = save.dataset.noteSave; saveNote(sid, document.querySelector(`[data-note-input="${sid}"]`).value); return; }
    const tick = e.target.closest("[data-tick]");
    if (tick) { toggleTick(tick.dataset.tick); return; }
    const card = e.target.closest(".sess");
    if (card) openDetail(card.dataset.id);
  });
  $("#sessions").addEventListener("input", (e) => {
    if (e.target.matches("[data-note-input]")) { noteDraft = e.target.value; updateNoteCount(e.target.dataset.noteInput); }
  });
  $("#sessions").addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("sess")) { e.preventDefault(); openDetail(e.target.dataset.id); }
  });
  $("#detail-close").addEventListener("click", closeDetail);
  $("#detail-back").addEventListener("click", closeDetail);
  $("#detail").addEventListener("click", (e) => { if (e.target.id === "detail") closeDetail(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && openSession) closeDetail(); });
  $("#detail-tick").addEventListener("click", () => { if (openSession) toggleTick(openSession); });
  $("#extra-form").addEventListener("submit", saveExtra);
  $("#kind-chips").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    $("#extra-kind").value = c.dataset.kind;
    document.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === c));
  });
  $("#table").addEventListener("click", (e) => {
    const m = e.target.closest("[data-notes-for]");
    if (m) openNotesPanel(m.dataset.notesFor);
  });
  $("#notes-close").addEventListener("click", closeNotesPanel);
  $("#notes-back").addEventListener("click", closeNotesPanel);
  $("#notes-panel").addEventListener("click", (e) => { if (e.target.id === "notes-panel") closeNotesPanel(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && notesOpenFor) closeNotesPanel(); });
  $("#extra-list").addEventListener("click", (e) => {
    const d = e.target.closest("[data-del]");
    if (d) deleteExtra(Number(d.dataset.del));
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    if (coachMode && coachToken && !$("#coach-view").hidden) { coachRefresh(); return; }
    if (me) { refresh().then(() => { renderAll(); checkCelebrations(); }).catch(() => {}); loadCheckin(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#celebrate").hidden) closeCelebration(); });
  setupCoach();
  setupCheckin();

  me = loadMe();
  if (me) hidePicker(); else showPicker();
  try {
    await refresh();
    $("#pick-msg").textContent = "";
  } catch (e) {
    $("#pick-msg").textContent = "Could not load the latest results. Check your connection.";
  }
  renderAll();
  resetExtraWhen();
  renderCheckin();
  if (me) { checkCelebrations(); loadCheckin(); }
}
start();

// ---------------------------------------------------------------- approval (submitted -> approved by a coach)
let rosetteSeq = 0;
// A prize rosette drawn as inline SVG in club red, gold and green.
function rosetteSvg() {
  const id = "ros" + (++rosetteSeq);
  let petals = "";
  for (let i = 0; i < 16; i++) petals += '<circle cx="24" cy="8.5" r="6.2" transform="rotate(' + (i * 22.5) + ' 24 24)"/>';
  return '<svg class="rosette" viewBox="0 0 48 58" aria-hidden="true" focusable="false">' +
    '<defs><radialGradient id="' + id + '" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#D9A400"/></radialGradient></defs>' +
    '<path d="M15 36 L10 57 L18 52 L22 57 L24 38 Z" fill="#CC0000"/>' +
    '<path d="M33 36 L38 57 L30 52 L26 57 L24 38 Z" fill="#FF0000"/>' +
    '<g fill="#FF0000" stroke="#B30000" stroke-width=".6">' + petals + '</g>' +
    '<circle cx="24" cy="24" r="14.5" fill="#1f6b35" stroke="#F5C000" stroke-width="2"/>' +
    '<circle cx="24" cy="24" r="11" fill="url(#' + id + ')"/>' +
    '<path d="M18.5 24.5 L22.3 28.2 L29.8 20.2" fill="none" stroke="#1f6b35" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';
}
function isApproved(t) { return !!(t && t.approved_by); }
function approvalLabel(t) { return t && t.approved_by === "richard" ? "Approved by Rich" : "Eve Approved"; }
function approvedHtml(t) { return '<span class="status-approved">' + rosetteSvg() + esc(approvalLabel(t)) + '</span>'; }
function coachNoteFor(pid, sid) {
  const n = (state.coach_notes || []).find((x) => x.player === pid && x.session === sid);
  return n ? String(n.note || "") : "";
}
function coachNoteHtml(sid) {
  const n = coachNoteFor(me.id, sid);
  return n ? '<div class="coach-note"><span class="cn-tag">Coach note:</span> ' + esc(n) + '</div>' : "";
}

// ---------------------------------------------------------------- celebration of new approvals
const seenKey = () => "fitness_seen_approvals_" + me.id;
function seenApprovals() {
  try { const v = JSON.parse(localStorage.getItem(seenKey()) || "null"); return Array.isArray(v) ? v : null; } catch (e) { return null; }
}
function saveSeenApprovals(list) { try { localStorage.setItem(seenKey(), JSON.stringify(list)); } catch (e) { /* ignore */ } }
function checkCelebrations() {
  if (!me || coachMode) return;
  const approved = myTicks().filter(isApproved);
  const ids = approved.map((t) => t.session);
  const seen = seenApprovals();
  if (seen === null) {
    // First time on this device. Only celebrate approvals from the last 3 days, so old ones don't all pop up.
    const recent = approved.filter((t) => t.approved_at && Date.now() - new Date(t.approved_at).getTime() < 3 * 864e5);
    saveSeenApprovals(ids.filter((s) => !recent.some((t) => t.session === s)));
    if (recent.length) showCelebration(recent);
    return;
  }
  const fresh = approved.filter((t) => !seen.includes(t.session));
  if (fresh.length) showCelebration(fresh);
  else if (seen.some((s) => !ids.includes(s))) saveSeenApprovals(seen.filter((s) => ids.includes(s)));
}
function showCelebration(list) {
  const order = SESSIONS.map((s) => s.id);
  list = list.slice().sort((a, b) => order.indexOf(a.session) - order.indexOf(b.session));
  $("#celebrate-rosette").innerHTML = rosetteSvg();
  const n = list.length;
  $("#celebrate-title").textContent = n === 1 ? "Session approved!" : n + " sessions approved!";
  $("#celebrate-text").innerHTML = "Well done, " + esc(firstName(me)) + "! " + (n === 1 ? "A coach has approved your session." : "A coach has approved " + n + " of your sessions.") + " Keep going for Fulham away!";
  $("#celebrate-list").innerHTML = list.map((t) => {
    const s = sessionById(t.session);
    return "<li>" + rosetteSvg() + "<span>" + esc(s ? s.name : t.session) + " <small style=\"color:var(--grey-2);font-weight:400\">Week " + (s ? s.week : "") + "</small></span><small>" + esc(approvalLabel(t)) + "</small></li>";
  }).join("");
  addConfetti($(".celebrate-card"));
  $("#celebrate").hidden = false;
}
function addConfetti(card) {
  card.querySelectorAll(".confetti").forEach((c) => c.remove());
  const colours = ["#FF0000", "#F5C000", "#6fdc8c", "#ffffff"];
  for (let i = 0; i < 22; i++) {
    const c = document.createElement("span");
    c.className = "confetti";
    c.style.left = (4 + Math.random() * 92) + "%";
    c.style.background = colours[i % colours.length];
    c.style.animationDelay = (Math.random() * 0.6) + "s";
    card.appendChild(c);
  }
}
function closeCelebration() {
  $("#celebrate").hidden = true;
  if (me) saveSeenApprovals(myTicks().filter(isApproved).map((t) => t.session));
}

// ---------------------------------------------------------------- coach
const COACH_KEY = "fitness_coach_token_v1";
let coachMode = false;
let coachToken = null;
let coachWho = null;
let coachState = null;
let coachFilter = "pending";
let coachNoteEditing = null;   // "player|session"
let coachNoteDraft = "";

function loadCoachToken() {
  try {
    const v = JSON.parse(localStorage.getItem(COACH_KEY) || "null");
    if (v && v.token && v.exp * 1000 > Date.now()) return v;
    localStorage.removeItem(COACH_KEY);
  } catch (e) { /* ignore */ }
  return null;
}
function saveCoachToken(token, exp, coach) { try { localStorage.setItem(COACH_KEY, JSON.stringify({ token, exp, coach })); } catch (e) { /* ignore */ } }
function clearCoachToken() { try { localStorage.removeItem(COACH_KEY); } catch (e) { /* ignore */ } }

async function coachApi(route, body) {
  const opts = body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { method: "GET" };
  opts.cache = "no-store";
  opts.headers = Object.assign({}, opts.headers || {}, { Authorization: "Bearer " + (coachToken || "") });
  const res = await fetch(API_BASE + route, opts);
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (res.status === 401 && data && data.need_coach_pin) {
    clearCoachToken(); coachToken = null;
    showCoachPin("Please enter the coach PIN again.");
    const err = new Error("Coach PIN needed"); err.name = "NeedPin"; throw err;
  }
  if (!res.ok || !data || data.ok === false) {
    const err = new Error((data && data.error) || "Could not reach the server. Check your connection and try again.");
    err.status = res.status;
    throw err;
  }
  return data;
}

function showCoachPin(msg) {
  coachMode = true;
  document.body.classList.add("coach-mode");
  $("#coach-view").hidden = true;
  $("#coach-pin-screen").hidden = false;
  $("#coach-pin-msg").textContent = msg || "";
  $("#coach-pin-input").value = "";
  window.scrollTo(0, 0);
}
function leaveCoach() {
  coachMode = false;
  coachNoteEditing = null;
  document.body.classList.remove("coach-mode");
  $("#coach-pin-screen").hidden = true;
  $("#coach-view").hidden = true;
  if (me) hidePicker(); else showPicker();
  refresh().then(() => { renderAll(); checkCelebrations(); }).catch(() => {});
}
async function submitCoachPin(ev) {
  ev.preventDefault();
  const pin = $("#coach-pin-input").value.trim();
  if (!pin) return;
  const btn = $("#coach-pin-go");
  btn.disabled = true;
  $("#coach-pin-msg").textContent = "";
  try {
    const res = await fetch(API_BASE + "/coach/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }), cache: "no-store" });
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok || !data || !data.ok) {
      $("#coach-pin-msg").textContent = (data && data.error) || "Could not check the PIN (HTTP " + res.status + ").";
      $("#coach-pin-input").value = "";
      return;
    }
    coachToken = data.token; coachWho = data.coach;
    saveCoachToken(data.token, data.expires_at, data.coach);
    $("#coach-pin-input").value = "";
    await openCoachView();
  } catch (e) {
    $("#coach-pin-msg").textContent = "Could not reach the server. Check the connection and try again.";
  } finally {
    btn.disabled = false;
  }
}
async function openCoachView() {
  coachMode = true;
  document.body.classList.add("coach-mode");
  $("#coach-pin-screen").hidden = true;
  try {
    coachState = await coachApi("/coach/state");
  } catch (e) {
    if (e.name !== "NeedPin") { showCoachPin(e.message); }
    return;
  }
  coachWho = coachState.coach || coachWho;
  $("#coach-view").hidden = false;
  renderCoach();
  window.scrollTo(0, 0);
}

const coachPlayer = (id) => (coachState.players || []).find((p) => p.id === id) || { id, name: id, number: "" };
function coachName(p) { return p.name + (p.is_test ? " (test)" : ""); }
function coachSessionName(sid) { const s = sessionById(sid); return s ? s.name : sid; }
function fmtWhen(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
}
function coachNoteOf(pid, sid) {
  const n = (coachState.coach_notes || []).find((x) => x.player === pid && x.session === sid);
  return n ? String(n.note || "") : "";
}
function playerNoteOf(pid, sid) {
  const n = (coachState.notes || []).find((x) => x.player === pid && x.session === sid);
  return n ? String(n.note || "") : "";
}

function coachItemHtml(t) {
  const s = sessionById(t.session) || { week: "", kind: "", name: t.session };
  const approved = isApproved(t);
  const pnote = playerNoteOf(t.player, t.session);
  const cnote = coachNoteOf(t.player, t.session);
  const key = t.player + "|" + t.session;
  const editing = coachNoteEditing === key;
  let noteBlock;
  if (editing) {
    noteBlock = '<div class="coach-cnote-edit">' +
      '<textarea data-cnote-input maxlength="200" rows="2" placeholder="Coach note for the player (optional)">' + esc(coachNoteDraft) + '</textarea>' +
      '<div class="coach-cnote-row"><span class="note-count" data-cnote-count>' + coachNoteDraft.length + '/200</span>' +
      '<button class="note-btn" type="button" data-cnote-cancel>Cancel</button>' +
      (cnote ? '<button class="note-btn note-clear" type="button" data-cnote-clear="' + esc(key) + '">Clear note</button>' : "") +
      '<button class="note-btn note-save" type="button" data-cnote-save="' + esc(key) + '">Save note</button></div>' +
      '<p class="note-msg" data-cnote-msg></p></div>';
  } else if (cnote) {
    noteBlock = '<div class="coach-cnote-show"><b>Coach note:</b> ' + esc(cnote) + ' <button class="note-link" type="button" data-cnote-edit="' + esc(key) + '">Edit</button></div>';
  } else {
    noteBlock = '<button class="note-link note-add" type="button" data-cnote-edit="' + esc(key) + '">&#9998; Add a coach note</button>';
  }
  return '<div class="coach-item ' + (approved ? "approved" : "") + '">' +
    '<div class="coach-item-top"><div class="coach-item-main">' +
      '<div class="coach-item-week">Week ' + s.week + ' &middot; ' + esc(s.kind) + '</div>' +
      '<div class="coach-item-name">' + esc(s.name) + '</div>' +
      '<div class="coach-item-meta">' + (approved
        ? approvedHtml(t) + ' &middot; ' + esc(fmtWhen(t.approved_at))
        : '<span class="status-submitted">Submitted</span> ' + esc(fmtWhen(t.submitted_at))) + '</div>' +
    '</div>' +
    (approved
      ? '<button class="coach-undo" type="button" data-undo="' + esc(t.player) + '|' + esc(t.session) + '">Undo approval</button>'
      : '<button class="coach-approve" type="button" data-approve="' + esc(t.player) + '|' + esc(t.session) + '">Approve</button>') +
    '</div>' +
    (pnote ? '<div class="coach-pnote"><b>Player note:</b> ' + esc(pnote) + '</div>' : "") +
    '<div class="coach-cnote">' + noteBlock + '</div>' +
  '</div>';
}

function renderCoachCheckins() {
  const box = $("#coach-checkins");
  if (!box || !coachState) return;
  const list = coachState.checkins || [];
  const players = coachState.players || [];
  const real = players.filter((p) => !p.is_test);
  const of = (pid) => list.find((c) => c.player === pid) || {};
  const inCount = real.filter((p) => of(p.id).checked_in_at).length;
  const rank = (p) => { const c = of(p.id); return c.checked_in_at ? 0 : (c.last_seen_at ? 1 : 2); };
  const rows = players.slice().sort((a, b) => (a.is_test - b.is_test) || (rank(a) - rank(b)) || String(a.name).localeCompare(String(b.name)));
  const resetBtn = coachWho === "richard"
    ? '<button class="checkins-reset" type="button" id="checkins-reset">Reset check-ins</button>'
    : "";
  box.innerHTML = '<div class="checkins-head"><h2 id="checkins-title">Check-ins</h2><span class="checkins-count">' + inCount + '/' + real.length + ' in</span>' + resetBtn + '</div>' +
    '<div class="checkins-legend"><span><i class="dot-in"></i>Checked in</span><span><i class="dot-opened"></i>Opened, not checked in</span><span><i class="dot-never"></i>Not opened yet</span></div>' +
    rows.map((p) => {
      const c = of(p.id);
      let cls, label;
      if (c.checked_in_at) { cls = "in"; label = "In &#10003; " + esc(fmtWhen(c.checked_in_at)); }
      else if (c.last_seen_at) { cls = "opened"; label = "Opened, not checked in"; }
      else { cls = "never"; label = "Not opened yet"; }
      const photo = ALL_PLAYERS.some((x) => x.id === p.id) ? photoHtml(p) : "";
      return '<div class="ci-row"><div class="row-photo">' + photo + '</div><div class="ci-main"><div class="ci-name">' + esc(coachName(p)) + (p.is_keeper ? ' <span class="gk-tag">GK</span>' : "") + '</div>' +
        '<div class="ci-seen">' + (c.last_seen_at ? "Last seen " + esc(fmtWhen(c.last_seen_at)) : "Last seen: never") + '</div></div>' +
        '<span class="ci-status ' + cls + '">' + label + '</span></div>';
    }).join("");
}

function renderCoach() {
  if (!coachState) return;
  $("#coach-who").textContent = coachWho === "richard" ? "Logged in as Rich" : "Logged in as Eve";
  document.querySelectorAll("#coach-filter button").forEach((b) => b.classList.toggle("selected", b.dataset.filter === coachFilter));
  const ticks = (coachState.ticks || []).slice();
  const pending = ticks.filter((t) => !isApproved(t));
  const approved = ticks.filter(isApproved);
  renderCoachCheckins();
  $("#coach-stats").innerHTML = '<span class="coach-stat pend">' + pending.length + ' awaiting approval</span><span class="coach-stat appr">' + approved.length + ' approved</span>';
  const show = coachFilter === "pending" ? pending : coachFilter === "approved" ? approved : ticks;
  const when = (t) => new Date((coachFilter === "approved" ? t.approved_at : t.submitted_at) || t.submitted_at || 0).getTime();
  // group by player; groups ordered by their oldest item; items oldest first
  const groups = new Map();
  for (const t of show) { if (!groups.has(t.player)) groups.set(t.player, []); groups.get(t.player).push(t); }
  const list = [...groups.entries()].map(([pid, items]) => {
    items.sort((a, b) => when(a) - when(b));
    return { pid, items, oldest: when(items[0]) };
  }).sort((a, b) => a.oldest - b.oldest);
  $("#coach-list").innerHTML = list.length ? list.map((g) => {
    const p = coachPlayer(g.pid);
    const pend = ticks.filter((t) => t.player === g.pid && !isApproved(t)).length;
    const photo = ALL_PLAYERS.some((x) => x.id === p.id) ? photoHtml(p) : "";
    return '<div class="coach-group"><div class="coach-group-head"><div class="row-photo">' + photo + '</div>' +
      '<div class="coach-group-name">' + esc(coachName(p)) + '<div class="coach-group-sub">' + pend + ' awaiting approval</div></div>' +
      (pend > 1 || (pend === 1 && coachFilter !== "pending") ? '<button class="coach-all" type="button" data-approve-all="' + esc(g.pid) + '">Approve all (' + pend + ')</button>' : (pend === 1 ? '<button class="coach-all" type="button" data-approve-all="' + esc(g.pid) + '">Approve all (1)</button>' : "")) +
      '</div>' + g.items.map(coachItemHtml).join("") + '</div>';
  }).join("") : '<p class="coach-empty">' + (coachFilter === "pending" ? "Nothing is waiting for approval. " : coachFilter === "approved" ? "No approved sessions yet." : "No sessions have been submitted yet.") + '</p>';
}

async function coachRefresh() {
  try { coachState = await coachApi("/coach/state"); renderCoach(); } catch (e) { if (e.name !== "NeedPin") toast(e.message); }
}
async function coachApprove(pid, sid, approve) {
  try {
    await coachApi("/coach/approve", { player: pid, session: sid, approve });
    await coachRefresh();
    toast(approve ? "Approved." : "Approval undone.");
  } catch (e) { if (e.name !== "NeedPin") toast(e.message); }
}
async function coachApproveAll(pid) {
  const p = coachPlayer(pid);
  const n = (coachState.ticks || []).filter((t) => t.player === pid && !isApproved(t)).length;
  if (!confirm("Approve all " + n + " waiting session" + (n === 1 ? "" : "s") + " for " + coachName(p) + "?")) return;
  try {
    const r = await coachApi("/coach/approve-all", { player: pid });
    await coachRefresh();
    toast("Approved " + (r.changed ?? n) + " for " + coachName(p) + ".");
  } catch (e) { if (e.name !== "NeedPin") toast(e.message); }
}
async function coachResetCheckins() {
  if (coachWho !== "richard") return;
  if (!confirm("Reset every player so they have not opened the app and have not checked in? Session ticks, notes and extra work stay as they are.")) return;
  const btn = $("#checkins-reset");
  if (btn) btn.disabled = true;
  try {
    const r = await coachApi("/coach/reset-checkins", {});
    await coachRefresh();
    const n = Number(r.changed) || 0;
    toast(n ? "Reset " + n + " player" + (n === 1 ? "" : "s") + " to not opened and not checked in." : "Everyone is already not opened and not checked in.");
  } catch (e) {
    if (e.name !== "NeedPin") toast(e.message);
    if (btn) btn.disabled = false;
  }
}

async function coachSaveNote(key, value) {
  const [pid, sid] = key.split("|");
  const note = cleanNote(value);
  try {
    await coachApi("/coach/note", { player: pid, session: sid, note });
    coachNoteEditing = null;
    await coachRefresh();
    toast(note ? "Coach note saved." : "Coach note cleared.");
  } catch (e) {
    const m = document.querySelector("[data-cnote-msg]");
    if (m) m.textContent = e.message; else toast(e.message);
  }
}

function setupCoach() {
  const openCoach = () => {
    const saved = loadCoachToken();
    if (saved) { coachToken = saved.token; coachWho = saved.coach; openCoachView(); }
    else showCoachPin("");
  };
  document.querySelectorAll("[data-coach-link]").forEach((b) => b.addEventListener("click", openCoach));
  $("#coach-link").addEventListener("click", openCoach);
  $("#coach-pin-form").addEventListener("submit", submitCoachPin);
  $("#coach-pin-back").addEventListener("click", leaveCoach);
  $("#coach-exit").addEventListener("click", leaveCoach);
  document.querySelectorAll("[data-coach-home]").forEach((b) => b.addEventListener("click", coachHome));
  $("#coach-logout").addEventListener("click", () => { clearCoachToken(); coachToken = null; coachState = null; showCoachPin(""); });
  $("#coach-checkins").addEventListener("click", (e) => {
    if (e.target.closest("#checkins-reset")) coachResetCheckins();
  });
  $("#coach-filter").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    coachFilter = b.dataset.filter;
    coachNoteEditing = null;
    renderCoach();
  });
  $("#coach-list").addEventListener("click", (e) => {
    const a = e.target.closest("[data-approve]");
    if (a) { const [pid, sid] = a.dataset.approve.split("|"); coachApprove(pid, sid, true); return; }
    const u = e.target.closest("[data-undo]");
    if (u) { const [pid, sid] = u.dataset.undo.split("|"); if (confirm("Undo this approval? The session goes back to Submitted.")) coachApprove(pid, sid, false); return; }
    const all = e.target.closest("[data-approve-all]");
    if (all) { coachApproveAll(all.dataset.approveAll); return; }
    const ed = e.target.closest("[data-cnote-edit]");
    if (ed) {
      coachNoteEditing = ed.dataset.cnoteEdit;
      const [pid, sid] = coachNoteEditing.split("|");
      coachNoteDraft = coachNoteOf(pid, sid);
      renderCoach();
      const ta = document.querySelector("[data-cnote-input]");
      if (ta) { ta.focus(); }
      return;
    }
    if (e.target.closest("[data-cnote-cancel]")) { coachNoteEditing = null; renderCoach(); return; }
    const cl = e.target.closest("[data-cnote-clear]");
    if (cl) { coachSaveNote(cl.dataset.cnoteClear, ""); return; }
    const sv = e.target.closest("[data-cnote-save]");
    if (sv) { coachSaveNote(sv.dataset.cnoteSave, document.querySelector("[data-cnote-input]").value); }
  });
  $("#coach-list").addEventListener("input", (e) => {
    if (e.target.matches("[data-cnote-input]")) {
      coachNoteDraft = e.target.value;
      const c = document.querySelector("[data-cnote-count]");
      if (c) c.textContent = coachNoteDraft.length + "/200";
    }
  });
  $("#celebrate-ok").addEventListener("click", closeCelebration);
  $("#celebrate").addEventListener("click", (e) => { if (e.target.id === "celebrate") closeCelebration(); });
}
