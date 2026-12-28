/**
 * fitness-card / fitness-mini-card: the day's energy, steps, sleep and intensity in one dial, the measures, the latest
 * activities and the week, whatever the watch, the ring or the phone.
 * https://github.com/juju35/ha-fitness-card
 */

// The statistics and the curve are fetched again every 10 minutes.
const FT_REFRESH = 10 * 60 * 1000;
// One stride of the runner (s).
const FT_LOOP = 0.8;
// The days behind the trend of a morning score.
const FT_TREND = 14;
// The days of totals read for the days in a row, the nights read for the sleep, the days of a measure's trend.
const FT_DAYS = 60;
const FT_NIGHTS = 15;
const FT_MONTH = 30;
// The periods of the curve of the weight and the body fat (days), and how Intl names them.
const FT_PERIODS = [[30, 30, "day"], [61, 2, "month"], [183, 6, "month"], [365, 1, "year"]];
const FT_LONG = new Set(["weight", "body_fat"]);
// The rings fill up when the card comes into view (ms, the second lap and the last ring included).
const FT_GROW = 1900;
const FT_STEPS = 10000;
const FT_SLEEP = 480;
const FT_LATEST = 5;

// ── Header ───────────────────────────────────────────────────────────────────
// A mountain trail and a runner, whose shirt has the colour of the status; still when nothing was synced.
const FT_SHIRT = { green: "#1f9d57", amber: "#e08a1e", red: "#d64545", blue: "#2f6fc4", violet: "#7452c8", grey: "#8a93a3" };
const ftScene = (tone, night, animate) => {
  const c = night
    ? { sky: ["#17213a", "#243252"], sun: "#f3efd9", far: "#33456a", near: "#283a5a", snow: "#aebdd6", hill: "#1f3a44", path: "#6b6250", flag: "#8c4536", wood: "#4d3a2e", leg: "#7485ad", back: "#5b6b90", ground: ["#2c5240", "#1f3d30"] }
    : { sky: ["#cfe8f7", "#e6f2f6"], sun: "#ffd166", far: "#b9c9de", near: "#93abc7", snow: "#fff", hill: "#8fc48f", path: "#e6d3ae", flag: "#d9694a", wood: "#8a6244", leg: "#34415e", back: "#27324a", ground: ["#6fa86c", "#5b925a"] };
  // A limb goes from one end of the stride to the other and back; `flip`: it starts at the other end.
  const limb = (a, b, flip, color, width) => {
    const [from, to] = flip ? [b, a] : [a, b];
    const move = animate ? `<animate attributeName="d" values="${from};${to};${from}" dur="${FT_LOOP}s" repeatCount="indefinite"/>` : "";
    return `<path d="${from}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${move}</path>`;
  };
  const arm = ["M25 19L31 28L39 23", "M25 19L16 25L13 33"];
  const leg = ["M21 35L32 40L29 53", "M21 35L16 46L5 45"];
  const shoe = ["M28 55L35 55", "M5 42L2 49"];
  const bob = animate ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -2.500;0 0;0 -2.500;0 0" dur="${FT_LOOP}s" repeatCount="indefinite"/>` : "";
  const svg = `<circle cx="222" cy="24" r="9" fill="${c.sun}"/>
    <path d="M170 90L248 26L290 60L332 16L380 58V90z" fill="${c.far}"/><path d="M332 16L320 29L329 27L334 32L340 26L346 29zM248 26L238 35L246 34L251 38L258 35z" fill="${c.snow}"/>
    <path d="M110 90Q230 78 300 60T380 46V90z" fill="${c.near}"/><path d="M-500 80H0Q190 84 290 66T380 58V90H-500z" fill="${c.hill}"/>
    <path d="M-500 84H0Q200 88 292 72T380 65" fill="none" stroke="${c.path}" stroke-width="5"/>
    <path d="M352 60V42L363 46L352 50" fill="${c.flag}" stroke="${c.wood}" stroke-width="1.500"/>
    <g transform="translate(274 16) rotate(-9 21 44) scale(.915)"><g class="runner">${bob}${limb(...arm, true, "#c98f69", 4)}${limb(...leg, true, c.back, 5.5)}${limb(...shoe, true, "#ff7a45", 4.5)}${limb(...leg, false, c.leg, 5.5)}${limb(...shoe, false, "#ff7a45", 4.5)}<path d="M26 20L21 34" stroke="${FT_SHIRT[tone] ?? FT_SHIRT.grey}" stroke-width="10.500" stroke-linecap="round"/>${limb(...arm, false, "#e0a77f", 4)}<circle cx="29" cy="8" r="5.600" fill="#e0a77f"/><path d="M23.500 9Q22 1 30 1.600Q35 2 34.600 6Q29 4.500 26.500 6.500Q26 10 23.500 9Z" fill="#4a3226"/></g></g>`;
  return { svg, sky: c.sky, ground: c.ground };
};

// Garmin's own levels.
const FT_ENERGY = { kind: "energy", low: 26, mid: 51, high: 76 };
const FT_READY = { kind: "readiness", low: 25, mid: 50, high: 75, prime: 95 };
// What makes Garmin's readiness, by the attributes of its sensor: each out of 100.
const FT_FACTORS = { sleepScoreFactorPercent: "sleep", recoveryTimeFactorPercent: "t_recovery", hrvFactorPercent: "hrv", acwrFactorPercent: "load", sleepHistoryFactorPercent: "sleep_past", stressHistoryFactorPercent: "stress" };
const FT_LEVEL_TONES = ["red", "amber", "green", "blue", "violet"];
const FT_TONE = { prime: "violet", high: "blue", good: "green", middling: "amber", low: "red", goal: "blue", active: "green", stale: "grey", none: "grey" };
// The measures whose name is the same everywhere.
const FT_NAMES = { vo2: "VO₂ max", pai: "PAI", ftp: "FTP" };
// The measures `metrics` chooses from, with their labels, in the order of the card by default.
const FT_METRICS = { rhr: "rhr", vo2: "", hrv: "hrv", stress: "stress", calories: "calories", active: "active", distance: "distance", recovery: "t_recovery", strain: "strain", load: "load", pai: "", form: "form", stand: "stand", level: "level", ftp: "", streak: "streak", total: "total", weight: "weight", body_fat: "body_fat" };
// The ones whose month a tap opens; the others open their details.
const FT_TRENDS = new Set(["rhr", "vo2", "hrv", "stress", "strain", "load", "pai", "form", "ftp", ...FT_LONG]);
const FT_RING = { steps: "blue", intensity: "amber", sleep: "violet" };

// ── Card ─────────────────────────────────────────────────────────────────────
class FitnessCard extends ScCard {
  static tag = "fitness-card";
  static icon = "mdi:run";
  static i18n = FT_I18N;
  static tones = FT_TONE;
  static refresh = FT_REFRESH;
  static defaults = { illustration: true, illustration_theme: "auto", show_subtitle: true, show_energy: true, show_measures: true, show_weight: false, show_activities: true, show_week: true, show_route: false, animations: true };

  static getStubConfig() {
    return {};
  }

  getCardSize() {
    return this._config?.show_week === false ? 9 : 12;
  }

  // ── Data ──
  _ask(msg) {
    return Promise.resolve(this._hass.callWS(msg)).catch(() => null);
  }

  // The unique ids tell the sensors of the integrations without translation keys (the mobile app, Strava…).
  async _fetchIds(entities) {
    this._idsFor = entities;
    const rows = await this._ask({ type: "config/entity_registry/list" });
    const mine = (rows || []).filter((r) => FT_SOURCES[r.platform]);
    this._ids = Object.fromEntries(mine.map((r) => [r.entity_id, { unique_id: r.unique_id, config_entry_id: r.config_entry_id }]));
    this._redraw();
  }

  // The daily totals (the week, the days in a row, the trend of a morning score), the nights and a day of history for a live
  // score. A night is read at the last hour of its day: before the sync of the morning, the sensor still has the one before.
  async _fetch(ids, live, nights, weight, key) {
    this._busy = true;
    this._stale = false;
    const now = Date.now();
    const tz = rcZone(this._hass);
    try {
      const [stats, sleep, history, scale] = await Promise.all([
        ids.length ? this._ask({ type: "recorder/statistics_during_period", start_time: new Date(rcDayStart(now, tz, 1 - FT_DAYS)).toISOString(), statistic_ids: ids, period: "day", types: ["change", "max", "mean", "state"] }) : null,
        nights.length ? this._ask({ type: "recorder/statistics_during_period", start_time: new Date(rcDayStart(now, tz, 1 - FT_NIGHTS)).toISOString(), statistic_ids: nights, period: "hour", types: ["mean", "state"] }) : null,
        live ? this._ask({ type: "history/history_during_period", start_time: new Date(now - FT_DAY).toISOString(), entity_ids: [live], minimal_response: true, no_attributes: true, significant_changes_only: false }) : null,
        weight ? this._daily(weight, FT_MONTH, now, tz) : null,
      ]);
      const old = this._data?.key === key ? this._data : {};
      const byDay = (all, read) => all && Object.fromEntries(Object.entries(all).map(([id, rows]) => [id, read(rows, tz)]));
      const days = byDay(stats, ftDays) ?? old.days ?? {};
      const last = byDay(sleep, ftLasts) ?? old.nights ?? {};
      const curve = history ? (history[live] || []).map((s) => [(s.lu ?? s.lc) * 1000 || Date.parse(s.last_changed), Number(s.s ?? s.state)]).filter(([t, v]) => Number.isFinite(t) && Number.isFinite(v)) : (old.curve ?? []);
      this._data = { key, days, nights: last, curve, scale: scale ?? old.scale ?? [] };
    } finally {
      this._busy = false;
    }
    this._redraw();
  }

  // The values of a measure day by day, `[midnight, value]`: the last one of each day, or its average over the long
  // periods. Today's is the sensor's own.
  async _daily(id, days, now, tz) {
    const all = await this._ask({ type: "recorder/statistics_during_period", start_time: new Date(rcDayStart(now, tz, 1 - days)).toISOString(), statistic_ids: [id], period: days > 61 ? "day" : "hour", types: ["mean", "state"] });
    if (!all) return null;
    const out = ftLasts(all[id], tz);
    const live = scNum(this._hass.states[id]);
    if (live != null) out.set(rcDayStart(now, tz), live);
    return [...out];
  }

  _pick() {
    const h = this._hass;
    // Home Assistant gives a new object when an entity is added, renamed or enabled.
    if (h.callWS && this._idsFor !== h.entities && ftNeedsIds(h)) this._fetchIds(h.entities);
    const groups = rcMemo((this._memo ||= {}), "groups", [h.entities, this._ids, Object.keys(h.states).length], () => ftGroups(h, this._ids ?? null));
    return ftPick(h, groups, this._config);
  }

  _collect() {
    const h = this._hass;
    const pick = this._pick();
    if (!pick) return { state: "none", hint: this._t("none") };
    const now = Date.now();
    const tz = rcZone(h);
    const id = (role) => pick.roles[role]?.[0]?.id;
    const st = (role) => h.states[id(role)];
    // A role's value: its sensor's, or the weighted sum of its sensors. A total of the day last changed before midnight is
    // yesterday's: the tracker has not synced today.
    const midnight = rcDayStart(now, tz);
    const past = (e) => this._isPast(e, midnight);
    const val = (role, kind) => {
      const daily = role === "steps" || role === "intensity";
      const list = (pick.roles[role] || []).map(({ id: e, w }) => [ftValue(h.states[e], kind) && daily && past(e) ? 0 : ftValue(h.states[e], kind), w]);
      return list.length && list.every(([v]) => v != null) ? list.reduce((sum, [v, w]) => sum + v * w, 0) : null;
    };
    const told = { score: FT_SOURCES[pick.from.score]?.score, readiness: { ...FT_READY, live: false } }[pick.native.score ?? "score"];
    const about = pick.roles.score ? (told ?? { ...FT_ENERGY, live: false }) : null;
    let score = null;
    if (about && val("score") != null) score = { ...about, v: val("score"), id: id("score") };
    else if (val("readiness") != null) score = { ...FT_READY, live: false, v: val("readiness"), id: id("readiness") };
    const ids = [...new Set([...(pick.roles.steps || []), ...(pick.roles.intensity || [])].map((x) => x.id).concat(score && !score.live ? [score.id] : []))];
    const nights = ["sleep", "steps_yesterday", "intensity_yesterday"].flatMap((role) => pick.roles[role] || []).map((x) => x.id);
    const scale = id("weight") ?? null;
    const key = JSON.stringify([ids, nights, score?.id, scale]);
    if (h.callWS && !this._busy && (this._stale || this._data?.key !== key)) this._fetch(ids, score?.live ? score.id : null, nights, scale, key);
    const data = this._data?.key === key ? this._data : { days: {}, nights: {}, curve: [], scale: [] };

    const rings = [this._stepsRing(pick, st, val, id), this._intensityRing(pick, val, id, data, now, tz), this._sleepRing(st, val, id, (pick.roles.sleep || []).some((x) => past(x.id)))].filter(Boolean);
    const known = this._config.show_activities === false ? [] : ftActivities(h, pick);
    const acts = known.slice(0, FT_LATEST);
    // The activities of the last 24 hours, marked on the curve of the energy.
    const recent = known.filter((a) => a.start > now - FT_DAY && a.start < now && a.seconds > 0).reverse();
    const sync = ftTime(st("sync")?.state);
    const steps = rings.find((r) => r.k === "steps");
    const m = { name: pick.name, score, rings, acts, energy: { charged: val("charged"), drained: val("drained"), bed: ftTime(st("bedtime")?.state), wake: ftTime(st("wake")?.state), curve: data.curve, acts: recent, days: score && !score.live ? this._trend(data.days[score.id], score, now, tz) : [] } };
    const weeks = this._config.show_week === false ? [] : rings.map((r) => this._week(pick, r, data, now, tz)).filter(Boolean);
    for (const r of rings) r.week = weeks.some((w) => w.k === r.k);
    m.week = weeks.find((w) => w.k === this._ringOf) ?? weeks[0] ?? null;
    const why = val("readiness") == null || this._config.show_energy === false ? [] : Object.entries(FT_FACTORS).map(([k, label]) => ({ label, v: st("readiness").attributes[k] })).filter((f) => Number.isFinite(f.v));
    m.why = why.length > 1 ? { v: val("readiness"), list: why } : null;
    this._goalId = id("weight_goal");
    m.tiles = this._config.show_measures === false ? [] : this._tiles(st, val, id, data.scale);
    // The curve open: the one of the tile tapped, else the weight's when it always stays.
    if (this._config.show_weight && scale && h.callWS && this._pinned?.data !== this._data) this._pin(scale);
    const shown = this._month?.rows ? this._month : this._config.show_weight && scale && this._pinned?.rows ? this._pinned : null;
    m.trend = shown && { ...shown, tile: m.tiles.find((x) => x.role === shown.role) ?? this._scaleTile(shown.role, st, val, id, data.scale) };
    if (m.trend && !m.trend.tile) m.trend = null;
    const plan = st("planned");
    m.planned = plan && !["unknown", "unavailable", ""].includes(plan.state) ? { id: id("planned"), name: plan.state, sport: plan.attributes.sportTypeKey, text: plan.attributes.steps_summary } : null;
    const open = this._open.has("acts") || (!rings.length && !score);
    m.route = this._config.show_route && acts[0] && open ? this._routeOf(st("route"), acts[0]) : "";

    // The status: nothing recent, a low or middling score, the goal reached, a good score, else the day under way.
    // With an energy and a readiness: the lower of the two when one is low, else the readiness.
    const ready = val("readiness");
    const both = [score && { kind: score.kind, n: ftLevel(score.v, score) }, ready != null && { kind: "readiness", n: ftLevel(ready, FT_READY) }].filter(Boolean);
    const worst = both.length ? both.reduce((a, b) => (b.n < a.n || a.n > 1 ? b : a)) : null;
    const level = worst && FT_LEVELS[worst.n];
    const reached = steps && steps.f >= 1;
    if (sync && now - sync > FT_STALE) m.state = "stale";
    else if (worst?.n < 2) m.state = level;
    else if (reached) m.state = "goal";
    else m.state = level || (rings.length || acts.length || m.tiles.length ? "active" : "none");
    m.pill = this._t(FT_LEVELS.includes(m.state) ? `st_${worst.kind === "energy" ? "e" : "r"}_${m.state}` : `st_${m.state}`);
    m.sub = this._subOf(m, steps, sync, ready ?? (score?.kind !== "energy" ? score?.v : null), st("status"), pick, now);
    if (m.state === "none") m.hint = this._t("no_data");
    return m;
  }

  _subOf(m, steps, sync, ready, status, pick, now) {
    if (m.state === "stale") return this._t("synced", { t: this._ago(sync - now) });
    const word = this._word(status);
    if (ready != null) return [`${this._t(`t_${m.score?.kind === "recovery" ? "recovery" : "readiness"}`)} ${this._fmt(ready)}`, word].filter(Boolean).join(" · ");
    if (steps && steps.f < 1) return this._t("to_go", { n: this._fmt(steps.goal - steps.v) });
    // The pill tells the score: the goal reached is told here.
    if (steps && m.state !== "goal") return this._t("goal_steps");
    if (steps) return this._t("steps_today", { n: this._fmt(steps.v) });
    return m.acts[0] ? [this._actName(m.acts[0]), m.acts[0].start && this._dayName(m.acts[0].start)].filter(Boolean).join(" · ") : (FT_SOURCES[pick.groups[0]?.platform]?.name ?? "");
  }

  // A state in Home Assistant's words, or its own tidied up (« training_status: productive »).
  _word(st) {
    if (!st || ["unknown", "unavailable", "", "no_status"].includes(st.state)) return "";
    const text = this._hass.formatEntityState?.(st) ?? st.state;
    return this._sentence(String(text).replace(/_/g, " "));
  }

  _sentence(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  // The card's own goal: a number, or an entity's value (an input_number an automation can move).
  _ownGoal(option, kind) {
    const v = this._config[option];
    // The sleep's is in hours, unless the entity's unit says otherwise.
    const hours = kind ? 60 : 1;
    const st = typeof v === "string" && Number.isNaN(Number(v)) ? this._hass.states[v] : null;
    if (!st) return Number(v) * hours;
    return kind && st.attributes.unit_of_measurement ? ftValue(st, kind) : scNum(st) * hours;
  }

  // A goal: the card's, the source's (a sensor, or an attribute of the figure), else the usual one.
  _goal(option, fromSource, st, usual) {
    const own = this._ownGoal(option);
    if (own > 0) return own;
    const attr = Number(st?.attributes?.goal ?? st?.attributes?.target);
    return fromSource > 0 ? fromSource : attr > 0 ? attr : usual;
  }

  _ring(k, v, goal, id, text, sub = "") {
    return { k, v, goal, f: goal > 0 ? v / goal : 0, id, text, of: "", sub };
  }

  _stepsRing(_pick, st, val, id) {
    const v = val("steps");
    if (v == null) return null;
    const goal = this._goal("steps_goal", val("steps_goal"), st("steps"), FT_STEPS);
    return { ...this._ring("steps", v, goal, id("steps"), this._fmt(v)), of: this._fmt(goal) };
  }

  // The minutes since the start of the week (the past days from the statistics, today from the sensors), or today's.
  _intensityRing(pick, val, id, data, now, tz) {
    const today = val("intensity", "minutes");
    if (today == null) return null;
    const period = this._config.intensity_period || FT_SOURCES[pick.from.intensity]?.period || "week";
    const goal = this._goal("intensity_goal", val("intensity_goal", "minutes"), this._hass.states[id("intensity")], period === "day" ? 30 : 150);
    const from = ftWeekStart(now, tz, this._hass.locale?.first_weekday);
    const { day, at } = this._days(pick, "intensity", data, now, tz);
    let v = today;
    for (let n = -1; period !== "day" && day(n) >= from; n--) v += at(n) ?? 0;
    const sub = period === "day" ? "" : this._t("today_plus", { n: this._fmt(today) });
    return { today, period, ...this._ring("intensity", v, goal, id("intensity"), this._fmt(v), sub), of: `${this._fmt(goal)} min`, label: this._t(period === "day" ? "intensity" : "intensity_week") };
  }

  // `old`: not changed since midnight, so still the night before: it is not told again as today's in the week.
  _sleepRing(st, val, id, old) {
    const v = val("sleep", "minutes");
    if (!v) return null;
    const own = this._ownGoal("sleep_goal", "minutes");
    const goal = own > 0 ? own : val("sleep_goal", "minutes") || FT_SLEEP;
    const score = val("sleep_score");
    return { today: old ? null : v, ...this._ring("sleep", v, goal, id("sleep"), this._hm(v), score == null ? "" : this._t("score_v", { v: this._fmt(score) })), of: this._hm(goal) };
  }

  _trend(days, score, now, tz) {
    const today = rcDayStart(now, tz);
    return Array.from({ length: FT_TREND }, (_, i) => {
      const t = rcDayStart(now, tz, i + 1 - FT_TREND);
      return t === today ? score.v : (days?.get(t) ?? null);
    });
  }

  // Not changed since midnight.
  _isPast(id, midnight) {
    return Date.parse(this._hass.states[id]?.last_updated) < midnight;
  }

  // The past days of a role: `day(-1)` is the start of yesterday, `at(-1)` its total, null when unknown.
  _days(pick, role, data, now, tz) {
    // The midnights are the same until tomorrow, and the time zone makes each one slow to find.
    const midnight = rcDayStart(now, tz);
    const starts = rcMemo((this._memo ||= {}), "starts", [midnight, tz], () => new Map());
    const day = (n) => {
      if (!starts.has(n)) starts.set(n, rcDayStart(now, tz, n));
      return starts.get(n);
    };
    const kind = role === "steps" ? "" : "minutes";
    const from = role === "sleep" ? data.nights : data.days;
    const late = pick.roles[`${role}_yesterday`]?.[0]?.id;
    // The day before told by its own sensor, complete even when the watch synced after midnight: today's state for
    // yesterday, the last one of each day for the day before it. Unchanged from one day to the next, it was not read again.
    const told = (n) => {
      if (!late) return null;
      if (n === -1) return this._isPast(late, midnight) ? null : ftValue(this._hass.states[late], kind);
      const v = data.nights[late]?.get(day(n + 1));
      return v == null || v === data.nights[late].get(day(n)) ? null : v * ftFactor(this._hass.states[late], kind);
    };
    const at = (n) => {
      const parts = pick.roles[role].map(({ id, w }) => [from[id]?.get(day(n)), ftFactor(this._hass.states[id], kind) * w]);
      const kept = parts.every(([v]) => v != null) ? parts.reduce((sum, [v, w]) => sum + v * w, 0) : null;
      const full = told(n);
      return full == null ? kept : Math.max(kept ?? 0, full);
    };
    return { day, at };
  }

  // The last seven days of a ring, how many days in a row its goal was reached, and the week against the one before; null
  // when the recorder has nothing of it. The minutes of a weekly goal have no goal per day.
  _week(pick, ring, data, now, tz) {
    const { day, at } = this._days(pick, ring.k, data, now, tz);
    const today = "today" in ring ? ring.today : ring.v;
    const days = Array.from({ length: 7 }, (_, i) => ({ t: day(i - 6), v: i === 6 ? today : at(i - 6) }));
    if (!days.some((d, i) => i < 6 && d.v != null)) return null;
    const goal = ring.period === "week" ? 0 : ring.goal;
    // A day under way does not break the row: it counts once the goal is reached.
    let row = goal && today >= goal ? 1 : 0;
    for (let n = 1; goal && n < FT_DAYS && at(-n) >= goal; n++) row++;
    // Seven whole days on each side: today is not over.
    const mean = (first) => {
      const known = Array.from({ length: 7 }, (_, i) => at(first + i)).filter((v) => v != null);
      return known.length > 3 ? known.reduce((a, b) => a + b, 0) / known.length : null;
    };
    const avg = mean(-7);
    const before = mean(-14);
    return { k: ring.k, days, goal, row, avg, vs: avg != null && before > 0 ? avg / before - 1 : null };
  }

  // ── Words ──
  _hm(min) {
    const m = Math.max(0, Math.round(min));
    return `${this._fmt(Math.floor(m / 60))} h${m % 60 ? ` ${String(m % 60).padStart(2, "0")}` : ""}`;
  }

  // « 44:17 », « 1:02:30 ».
  _span(sec) {
    const s = Math.round(sec);
    const two = (n) => String(n).padStart(2, "0");
    return s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor((s % 3600) / 60))}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`;
  }

  _miles() {
    return this._hass.config?.unit_system?.length === "mi";
  }

  _far(meters) {
    const v = meters / (this._miles() ? 1609.344 : 1000);
    return [this._fmt(v, v < 100 ? 1 : 0), this._miles() ? "mi" : "km"];
  }

  // How fast: a pace on foot and in the water, a speed on wheels; nothing for the rest.
  _rate(a) {
    const { rate } = ftSport(a.type);
    if (!a.meters || !a.seconds || !rate) return null;
    if (rate === "swim") return [this._span(a.seconds / (a.meters / 100)), "/100 m"];
    const unit = this._miles() ? 1609.344 : 1000;
    if (rate === "pace") return [this._span(a.seconds / (a.meters / unit)), this._miles() ? "/mi" : "/km"];
    return [this._fmt(a.meters / unit / (a.seconds / 3600), 1), this._miles() ? "mph" : "km/h"];
  }

  _ago(ms) {
    const h = Math.round(ms / 36e5);
    const [v, unit] = Math.abs(h) < 48 ? [h, "hour"] : [Math.round(h / 24), "day"];
    try {
      return scIntl(Intl.RelativeTimeFormat, this._lang(), { numeric: "always" }).format(v, unit);
    } catch {
      return `${v} ${unit}`;
    }
  }

  // « Today », « Yesterday », the weekday within the week, else the date.
  _dayName(t) {
    const tz = rcZone(this._hass);
    const n = Math.round((rcDayStart(t, tz) - rcDayStart(Date.now(), tz)) / FT_DAY);
    let s;
    if (n <= 0 && n > -2) {
      try {
        s = scIntl(Intl.RelativeTimeFormat, this._lang(), { numeric: "auto" }).format(n, "day");
      } catch {}
    }
    s ??= this._intl(Intl.DateTimeFormat, n > -7 ? { weekday: "long", timeZone: tz } : { day: "numeric", month: "short", timeZone: tz }, "", new Date(t));
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  _actName(a) {
    return a.name || this._t(`sp_${ftSport(a.type).kind}`);
  }

  // ── Drawing ──
  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  _scene(m, night) {
    return ftScene(FT_TONE[m.state], night, m.state !== "stale" && m.state !== "none" && this._animate());
  }

  // The figure in the middle: the score, else the share of the steps (or of the first goal there is).
  _middle(m) {
    if (m.score) return { v: this._fmt(m.score.v), text: this._t(`t_${m.score.kind}`), tone: FT_LEVEL_TONES[ftLevel(m.score.v, m.score)], icon: true };
    const r = m.rings[0];
    return { v: `${this._fmt(r.f * 100)} %`, text: this._t(r.k), tone: FT_RING[r.k] };
  }

  // The rings start empty and fill up once, when the card comes into view.
  connectedCallback() {
    this._grow = null;
    if (typeof IntersectionObserver === "function") {
      this._grow = "wait";
      this._seen ??= new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        this._seen.disconnect();
        this._grow = performance.now();
        this._redraw();
      });
      this._seen.observe(this);
    }
    super.connectedCallback();
  }

  disconnectedCallback() {
    this._seen?.disconnect();
    super.disconnectedCallback();
  }

  // The class and style of a drawing whose rings are filling up. A redraw meanwhile (the statistics have come) goes on from
  // where they were; the mini card zoomed in or out is another drawing, which fills up too.
  _growing() {
    if (this._grow == null || !this._animate()) return ["", ""];
    if (this._grow === "wait") return [" gr wait", ""];
    if (this._growView !== !!this._zoomed) {
      if (this._growView != null) this._grow = performance.now();
      this._growView = !!this._zoomed;
    }
    const gone = Math.round(performance.now() - this._grow);
    return gone < FT_GROW ? [" gr", ` style="--gd:-${gone}ms"`] : ["", ""];
  }

  // Beyond the goal: a second lap over the first, up to twice the goal.
  _lap(r, c, radius) {
    if (!(r.f > 1.005)) return "";
    const len = 2 * Math.PI * radius;
    return `<circle class="arc lap t-${FT_RING[r.k]}" cx="${c}" cy="${c}" r="${radius}" stroke-dasharray="${(len * Math.min(1, r.f - 1)).toFixed(1)} ${len.toFixed(1)}" transform="rotate(-90 ${c} ${c})"/>`;
  }

  // One ring per goal, the steps outside; what the source does not give has no ring.
  _dial(m) {
    if (!m.rings.length && !m.score) return "";
    const mid = this._middle(m);
    const arcs = m.rings
      .map((r, i) => {
        const radius = 75 - i * 13;
        const len = 2 * Math.PI * radius;
        return `<circle class="trk" cx="82" cy="82" r="${radius}"/>${r.f > 0 ? `<circle class="arc t-${FT_RING[r.k]}" cx="82" cy="82" r="${radius}" stroke-dasharray="${(len * Math.min(1, r.f)).toFixed(1)} ${len.toFixed(1)}" transform="rotate(-90 82 82)"/>` : ""}${this._lap(r, 82, radius)}`;
      })
      .join("");
    const alone = m.rings.length ? "" : `<circle class="trk" cx="82" cy="82" r="75"/><circle class="arc t-${mid.tone}" cx="82" cy="82" r="75" stroke-dasharray="${(4.7124 * Math.min(100, m.score.v)).toFixed(1)} 471.2" transform="rotate(-90 82 82)"/>`;
    const legend = m.rings
      .map((r) => `<button class="lgd" ${r.week && m.week.k !== r.k ? `data-ring="${r.k}" aria-pressed="false"` : `data-id="${rcEsc(r.id)}"`} data-k="r-${r.k}"><span class="lk t-${FT_RING[r.k]}">${rcEsc(r.label ?? this._t(r.k))}</span><span class="lv">${rcEsc(r.text)} <small>/ ${rcEsc(r.of)}</small></span>${r.sub ? `<span class="mut">${rcEsc(r.sub)}</span>` : ""}</button>`)
      .join("");
    const [cls, style] = this._growing();
    return `<div class="dial${cls}"${style}><svg viewBox="0 0 164 164" role="img" aria-label="${rcEsc(`${mid.text} ${mid.v}`)}">${arcs}${alone}<g class="t-${mid.tone}">${mid.icon ? '<path class="bolt" d="M81 58H76L83 44V52H88L81 66V58Z"/>' : ""}</g><text class="dv${mid.v.length > 4 ? " sm" : ""}" x="82" y="93" text-anchor="middle">${rcEsc(mid.v)}</text><text class="dk" x="82" y="108" text-anchor="middle">${rcEsc(mid.text)}</text></svg>${legend ? `<div class="lgs">${legend}</div>` : ""}</div>`;
  }

  // The score's own section, folded: its curve over 24 h with the night behind, or its last two weeks.
  _energy(m) {
    if (this._config.show_energy === false || !m.score) return "";
    const { curve, days, charged, drained } = m.energy;
    const live = m.score.live;
    if (live ? curve.length < 2 : days.filter((v) => v != null).length < 3) return "";
    const signed = [charged != null && this._t("charged", { n: this._fmt(charged) }), drained != null && this._t("drained", { n: this._fmt(drained) })].filter(Boolean).join(", ");
    return `<div class="box">${this._fold("energy", `${this._t(`t_${m.score.kind}`)} · ${this._t(live ? "last_24h" : "last_14d")}`, signed, () => (live ? this._curve(m) : this._scores(m)))}</div>`;
  }

  // What the readiness is made of, folded: its weakest part in the summary.
  _factors(m) {
    if (!m.why) return "";
    const tone = (v) => FT_LEVEL_TONES[Math.min(2, ftLevel(v, FT_READY))];
    const part = (f) => `${this._fmt(f.v)} %`;
    const low = m.why.list.reduce((a, b) => (b.v < a.v ? b : a));
    const rows = () => `<div class="fr">${m.why.list.map((f) => `<span class="fl">${rcEsc(this._t(f.label))}</span><span class="fb t-${tone(f.v)}"><i style="width:${Math.max(2, Math.min(100, f.v)).toFixed(0)}%"></i></span><span class="fv">${rcEsc(part(f))}</span>`).join("")}</div>`;
    return `<div class="box">${this._fold("why", `${this._t("t_readiness")} · ${this._fmt(m.why.v)}`, `${this._t(low.label)} ${part(low)}`, rows)}</div>`;
  }

  _curve(m) {
    const now = Date.now();
    const X = (t) => ((t - (now - FT_DAY)) / FT_DAY) * 326;
    const Y = (v) => 72 - Math.max(0, Math.min(100, v)) * 0.66;
    const pts = m.energy.curve.map(([t, v]) => [Math.max(0, X(t)), Y(v)]);
    pts.push([326, Y(m.score.v)]);
    const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
    const { bed, wake } = m.energy;
    const night = bed && wake > bed && wake > now - FT_DAY ? `<rect class="nt" x="${Math.max(0, X(bed)).toFixed(1)}" y="4" width="${(X(wake) - Math.max(0, X(bed))).toFixed(1)}" height="68"/>` : "";
    // Each activity in cyan, told under the curve: a band alone would not say which one drained so much.
    const done = m.energy.acts.map((a) => `<rect class="ac t-cyan" x="${X(a.start).toFixed(1)}" y="4" width="${Math.max(3, (a.seconds * 1000 * 326) / FT_DAY).toFixed(1)}" height="68"/>`).join("");
    const told = [night && `<span class="t-violet"><i></i>${rcEsc(this._sentence(this._t("asleep")))}</span>`, ...m.energy.acts.slice(-3).map((a) => `<span class="t-cyan"><i></i>${rcEsc(`${this._actName(a)} · ${this._clock(a.start)}`)}</span>`)].filter(Boolean).join("");
    const ticks = [0.25, 0.5, 0.75].map((f) => `<text x="${326 * f}" y="88" text-anchor="middle">${rcEsc(this._clock(now - FT_DAY * (1 - f)))}</text>`).join("");
    return `<svg class="cv t-${this._middle(m).tone}" viewBox="0 0 336 92" role="img" aria-label="${rcEsc(this._t("last_24h"))}">${night}${done}<path class="gd" d="M0 72H336M0 39H336"/><path class="ar" d="${line}V72H${pts[0][0].toFixed(1)}Z"/><path class="ln" d="${line}"/><circle cx="326" cy="${pts.at(-1)[1].toFixed(1)}" r="4.500"/><text x="0" y="88">${rcEsc(this._clock(now - FT_DAY))}</text>${ticks}<text x="336" y="88" text-anchor="end">${rcEsc(this._t("now"))}</text></svg>${told ? `<div class="key">${told}</div>` : ""}`;
  }

  _scores(m) {
    const bars = m.energy.days
      .map((v, i) => {
        if (v == null) return "";
        const h = Math.max(3, Math.min(100, v) * 0.66);
        return `<rect class="t-${FT_LEVEL_TONES[ftLevel(v, m.score)]}${i === FT_TREND - 1 ? " on" : ""}" x="${(i * 24 + 3).toFixed(0)}" y="${(72 - h).toFixed(1)}" width="18" height="${h.toFixed(1)}" rx="3"/>`;
      })
      .join("");
    return `<svg class="cv bs" viewBox="0 0 336 92" role="img" aria-label="${rcEsc(this._t("last_14d"))}">${bars}<path class="gd" d="M0 72H336"/><text x="336" y="88" text-anchor="end">${rcEsc(this._t("today"))}</text></svg>`;
  }

  // The measures the source has, each with a line that places it: the ones of `metrics` in its order, else all of them.
  // The weight or the body fat: what it became in a month, and when it was measured last.
  _scaleTile(role, st, val, id, rows) {
    const v = val(role);
    if (!FT_LONG.has(role) || v == null) return null;
    const now = Date.now();
    const tz = rcZone(this._hass);
    const unit = st(role).attributes.unit_of_measurement ?? "";
    // The change needs a month of values, give or take a week.
    const first = role === "weight" && rows.length > 1 && rows[0][0] <= rcDayStart(now, tz, 8 - FT_MONTH) ? rows[0][1] : null;
    const change = first == null ? "" : this._t("in_30d", { v: `${this._intl(Intl.NumberFormat, { maximumFractionDigits: 1, signDisplay: "exceptZero" }, (v - first).toFixed(1), v - first)} ${unit}`.trim() });
    // Told by the sensor (Garmin), else the day of the last change.
    const measured = ftTime(st("weight")?.attributes.measurement_time);
    const ins = ftWeighIns(rows);
    const at = measured ?? (ins.length > 1 ? ins.at(-1)[0] : null);
    const when = at == null ? "" : this._t("weighed", { t: this._daysAgo(at, now, tz) });
    const alone = role === "weight" && val("body_fat") == null;
    const line = role === "body_fat" ? when : [change, alone && when].filter(Boolean).join(" · ");
    return { role, id: id(role), range: null, label: this._t(role), value: this._fmt(v, 1), unit, line, tone: "" };
  }

  _daysAgo(t, now, tz) {
    const n = Math.min(0, Math.round((rcDayStart(t, tz) - rcDayStart(now, tz)) / FT_DAY));
    try {
      return scIntl(Intl.RelativeTimeFormat, this._lang(), { numeric: "auto" }).format(n, "day");
    } catch {
      return `${n} d`;
    }
  }

  _tiles(st, val, id, scale) {
    const out = [];
    const wanted = [this._config.metrics ?? []].flat();
    const add = (role, value, unit = "", line = "", tone = "") => value != null && out.push({ role, id: id(role), range: null, label: FT_METRICS[role] ? this._t(FT_METRICS[role]) : FT_NAMES[role], value, unit, line, tone });
    const num = (role, digits = 0) => (val(role) == null ? null : this._fmt(val(role), digits));
    add("rhr", num("rhr"), "bpm", val("rhr_avg") == null ? "" : this._t("avg7", { v: num("rhr_avg") }));
    add("vo2", num("vo2"));
    // The usual range of the HRV: a figure alone does not tell whether it is good.
    const { balancedLow: lo, balancedUpper: hi } = st("hrv_range")?.attributes ?? {};
    // Garmin compares the average of the week with it, not the last night.
    const usually = val("hrv_week") ?? val("hrv");
    const usual = val("hrv") != null && lo > 0 && hi > lo ? { at: Math.max(0, Math.min(1, (usually - 2 * lo + hi) / (3 * (hi - lo)))) } : null;
    const hrv = [this._word(st("hrv_status")), usual && `${this._fmt(lo)}–${this._fmt(hi)}`].filter(Boolean).join(" · ");
    add("hrv", num("hrv"), "ms", hrv, { balanced: "green", unbalanced: "amber", low: "red", poor: "red" }[st("hrv_status")?.state] ?? "");
    if (usual) out.at(-1).range = usual;
    // Read from the same beats as the HRV: shown by default on a watch without it.
    const stress = { calm: "green", balanced: "green", stressful: "amber", very_stressful: "red" }[st("stress_status")?.state] ?? "";
    // Under 0, Garmin could not measure it.
    if (val("stress") >= 0 && (wanted.length || val("hrv") == null)) add("stress", num("stress"), "/ 100", this._word(st("stress_status")), stress);
    const kcal = val("calories", "kcal");
    const active = val("active", "kcal");
    if (kcal) add("calories", this._fmt(kcal), "kcal", active == null ? "" : this._t("active_v", { v: this._fmt(active) }));
    if (active != null && (wanted.length || !kcal)) add("active", this._fmt(active), "kcal");
    const far = val("distance", "meters");
    if (far != null) add("distance", ...this._far(far), val("floors") == null ? "" : this._t("floors", { n: num("floors") }));
    const rest = val("recovery", "minutes");
    if (rest != null) {
      const end = (Date.parse(st("recovery").last_updated) || Date.now()) + rest * 6e4;
      add("recovery", this._fmt(rest / 60), "h", rest > 0 ? this._t("until", { t: this._when(end) }) : "");
    }
    add("strain", num("strain", 1), "/ 21");
    add("load", num("load"));
    add("pai", num("pai"));
    add("form", num("form"));
    if (val("stand") != null) add("stand", num("stand"), "h", val("stand_goal") == null ? "" : this._t("of_goal", { v: num("stand_goal") }));
    add("level", num("level"));
    add("ftp", num("ftp"), "W");
    add("streak", num("streak"), this._t("wk"));
    const total = val("total", "meters");
    if (total != null) add("total", ...this._far(total));
    for (const role of FT_LONG) {
      const tile = this._scaleTile(role, st, val, id, scale);
      if (tile) out.push(tile);
    }
    return wanted.length ? wanted.map((role) => out.find((x) => x.role === role)).filter(Boolean) : out;
  }

  // An hour today, else the weekday and the hour.
  _when(t) {
    const tz = rcZone(this._hass);
    if (rcDayStart(t, tz) === rcDayStart(Date.now(), tz)) return this._clock(t);
    return `${this._intl(Intl.DateTimeFormat, { weekday: "short", timeZone: tz }, "", new Date(t))} ${this._clock(t)}`;
  }

  _measures(m) {
    if (!m.tiles.length) return this._monthChart(m);
    const cells = m.tiles.map((x) => `<button class="sb${m.trend?.role === x.role ? " on" : ""}" ${FT_TRENDS.has(x.role) ? `data-trend="${x.role}" aria-expanded="${m.trend?.role === x.role}"` : ""} data-more="${rcEsc(x.id)}" data-k="m-${x.role}"><span class="sl">${rcEsc(x.label)}</span><span class="sv">${rcEsc(x.value)}${x.unit ? ` <small>${rcEsc(x.unit)}</small>` : ""}</span>${x.line ? `<span class="ss${x.tone ? ` t-${x.tone} tn` : ""}">${rcEsc(x.line)}</span>` : ""}${x.range ? `<span class="rg" aria-hidden="true"><i style="left:${(x.range.at * 100).toFixed(1)}%"></i></span>` : ""}</button>`);
    return `<div class="g3${m.tiles.length % 3 === 1 ? " two" : ""}">${cells.join("")}</div>${this._monthChart(m)}`;
  }

  // A measure over the last 30 days, opened by its tile: its line, its lowest and highest day. The weight and the body
  // fat go further back, from one weigh-in to the next.
  _monthChart(m) {
    if (!m.trend) return "";
    const { tile, role, days = FT_MONTH } = m.trend;
    const long = FT_LONG.has(role);
    const rows = long ? ftWeighIns(m.trend.rows) : m.trend.rows;
    const values = rows.map(([, v]) => v);
    const [lo, hi] = [Math.min(...values), Math.max(...values)];
    const digits = long || hi - lo < 5 ? 1 : 0;
    const now = Date.now();
    const tz = rcZone(this._hass);
    // A sensor younger than the period: the curve starts with it.
    const from = long ? Math.max(rcDayStart(now, tz, 1 - days), rows[0][0]) : rcDayStart(now, tz, 1 - days);
    const X = (t) => 4 + ((t - from) / Math.max(FT_DAY, rcDayStart(now, tz) - from)) * 328;
    // The goal is on the scale unless it would flatten the curve.
    const goal = role === "weight" ? this._weightGoal(tile) : null;
    const near = goal != null && Math.max(hi, goal) - Math.min(lo, goal) <= Math.max(3 * (hi - lo), 2);
    const [low, high] = near ? [Math.min(lo, goal), Math.max(hi, goal)] : [lo, hi];
    const Y = (v) => (high > low ? 58 - ((v - low) / (high - low)) * 46 : 35);
    const at = rows.map(([t, v]) => [X(t).toFixed(1), Y(v).toFixed(1)]);
    // The same weight all along: a flat line to today.
    if (at.length === 1) at.push([X(rcDayStart(now, tz)).toFixed(1), at[0][1]]);
    const line = at.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
    const known = m.trend.rows.map(([, v]) => v);
    const avg = known.reduce((a, b) => a + b, 0) / known.length;
    const day = (t) => this._intl(Intl.DateTimeFormat, days > 183 ? { month: "short", year: "numeric", timeZone: tz } : { day: "numeric", month: "short", timeZone: tz }, "", new Date(t));
    const title = `${tile.label} · ${days === FT_MONTH ? this._t("last_30d") : this._period(days, "long")}`;
    const unit = long && tile.unit ? ` ${tile.unit}` : "";
    const aim = goal == null ? "" : this._t("goal_v", { v: `${this._fmt(goal, 1)}${unit}` });
    // Under the line when there is no room above it.
    const goalLine = near ? `<path class="gw" d="M0 ${Y(goal).toFixed(1)}H336"/><text class="gt" x="0" y="${(Y(goal) + (Y(goal) < 24 ? 12 : -4)).toFixed(1)}">${rcEsc(aim)}</text>` : "";
    const dots = long && at.length > 2 && at.length < 40 ? at.slice(0, -1).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join("") : "";
    const away = aim && !near ? `<div class="wn">${rcEsc(aim)}</div>` : "";
    const periods = long ? `<div class="per">${FT_PERIODS.map(([d]) => `<button data-days="${d}" data-k="p-${d}" aria-pressed="${d === days}" aria-label="${rcEsc(this._period(d, "long"))}"${d === days ? ' class="on"' : ""}>${rcEsc(this._period(d, "narrow"))}</button>`).join("")}</div>` : "";
    return `<div class="box mo"><button class="fh" data-more="${rcEsc(tile.id)}" data-k="f-month"><span class="st">${rcEsc(title)}</span><span class="tot">${rcEsc(`${this._fmt(lo, digits)} – ${this._fmt(hi, digits)}${unit}`)}</span><ha-icon icon="mdi:chevron-right"></ha-icon></button><svg class="cv t-blue" viewBox="0 0 336 78" role="img" aria-label="${rcEsc(title)}"><path class="gd" d="M0 ${Y(avg).toFixed(1)}H336"/>${goalLine}<path class="ln" d="${line}"/>${dots}<circle cx="${at.at(-1)[0]}" cy="${at.at(-1)[1]}" r="4"/><text x="0" y="75">${rcEsc(day(from))}</text><text x="168" y="75" text-anchor="middle">${rcEsc(this._t("avg_v", { v: this._fmt(avg, digits) }))}</text><text x="336" y="75" text-anchor="end">${rcEsc(this._t("today"))}</text></svg>${away}${periods}</div>`;
  }

  // « 6 m », « 6 months ».
  _period(days, unitDisplay) {
    const [, n, unit] = FT_PERIODS.find(([d]) => d === days);
    return this._intl(Intl.NumberFormat, { style: "unit", unit, unitDisplay }, `${n} ${unit}`, n);
  }

  // The goal in the unit of the weight: the card's, else the scale's.
  _weightGoal(tile) {
    const option = this._config.weight_goal;
    const st = this._hass.states[typeof option === "string" && Number.isNaN(Number(option)) ? option : this._goalId];
    const own = Number(option);
    if (own > 0) return own;
    const v = ftValue(st, "kilos");
    if (!(v > 0)) return null;
    return st.attributes.unit_of_measurement ? v / ftFactor({ attributes: { unit_of_measurement: tile.unit } }, "kilos") : v;
  }

  // Opens a measure's curve, or its details when the recorder keeps none of it.
  async _openMonth(role, id) {
    if (this._month?.role === role) this._month = null;
    else {
      const asked = (this._month = { role, id });
      const rows = await this._rowsOf(role, id, FT_MONTH);
      // Another tile was tapped, or the card folded, meanwhile.
      if (this._month !== asked) return;
      if (rows.length < 3) {
        this._month = null;
        rcMoreInfo(this, id);
      } else this._month = { role, id, days: FT_MONTH, rows };
    }
    this._redraw();
  }

  async _rowsOf(role, id, days) {
    if (!this._hass.callWS) return [];
    const now = Date.now();
    const tz = rcZone(this._hass);
    if (FT_LONG.has(role)) return (await this._daily(id, days, now, tz)) ?? [];
    const all = await this._ask({ type: "recorder/statistics_during_period", start_time: new Date(rcDayStart(now, tz, 1 - days)).toISOString(), statistic_ids: [id], period: "day", types: ["mean", "state"] });
    return [...ftLasts(all?.[id], tz)];
  }

  // The curve of the weight that always stays, read again with the other statistics.
  async _pin(id) {
    const data = this._data;
    const days = this._pinned?.days ?? FT_MONTH;
    this._pinned = { ...this._pinned, role: "weight", id, days, data };
    if (!data) return;
    const rows = days === FT_MONTH ? data.scale : await this._rowsOf("weight", id, days);
    if (this._pinned.data !== data || this._pinned.days !== days) return;
    this._pinned = { ...this._pinned, rows: rows.length ? rows : null };
    this._redraw();
  }

  // Another period of the curve shown; the one before stays until the new one has come.
  async _setPeriod(days) {
    const which = this._month?.rows ? "_month" : "_pinned";
    const from = this[which];
    if (!from?.rows || (this._asked ?? from.days) === days) return;
    this._asked = days;
    const rows = await this._rowsOf(from.role, from.id, days);
    // Another period was tapped meanwhile: its answer is the one to show.
    if (this._asked !== days) return;
    this._asked = null;
    if (this[which]?.role !== from.role || !rows.length) return;
    this[which] = { ...this[which], days, rows };
    this._redraw();
  }

  _wire(key) {
    super._wire(key);
    const root = this.shadowRoot;
    for (const b of root.querySelectorAll("[data-ring]") || [])
      rcOn(b, "click", () => {
        this._ringOf = b.dataset.ring;
        this._open.delete("acts");
        this._redraw();
      });
    for (const b of root.querySelectorAll("[data-days]") || []) rcOn(b, "click", () => this._setPeriod(Number(b.dataset.days)));
    for (const b of root.querySelectorAll("[data-more]") || [])
      rcOn(b, "click", () => (b.dataset.trend ? this._openMonth(b.dataset.trend, b.dataset.more) : rcMoreInfo(this, b.dataset.more)));
  }

  _unfolded() {
    return super._unfolded() || !!this._month || !!this._ringOf;
  }

  _foldAll() {
    this._month = null;
    this._ringOf = null;
    super._foldAll();
  }

  _routeOf(st, last) {
    const points = st?.attributes?.polyline;
    if (Array.isArray(points)) return ftRoute(points.map((p) => (Array.isArray(p) ? p.map(Number) : [Number(p.lat), Number(p.lon)])), 112, 84);
    return last?.route ? ftRoute(ftDecode(last.route), 112, 84) : "";
  }

  // The figures of an activity in a line: the distance, the time.
  _actLine(a) {
    return [a.start && this._dayName(a.start), a.meters && this._far(a.meters).join(" "), a.seconds && this._span(a.seconds), a.sets && this._t("sets_n", { n: this._fmt(a.sets) }), a.reps && this._t("reps_n", { n: this._fmt(a.reps) })].filter(Boolean).join(" · ");
  }

  _rateHtml(a) {
    const r = this._rate(a);
    return r ? `<span class="end"><b>${rcEsc(r[0])}</b> <small>${rcEsc(r[1])}</small></span>` : "";
  }

  _head(a, line, end) {
    const { icon, rate } = ftSport(a.type);
    return `<span class="ci t-${rate === "speed" ? "cyan" : rate ? "blue" : "violet"}"><ha-icon icon="${icon}"></ha-icon></span><span class="cx"><span class="cn">${rcEsc(this._actName(a))}</span><span class="mut">${rcEsc(line)}</span></span>${end}`;
  }

  // Folded: the last activity; unfolded: its figures, its heart rate zones, and the ones before. With nothing else to
  // show (Strava, Peloton), the list is open for good.
  _activities(m) {
    const [last, ...rest] = m.acts;
    if (!last) return this._plan(m);
    const only = !m.rings.length && !m.score;
    const open = only || this._open.has("acts");
    if (!open) return `${this._plan(m)}<button class="ct act" data-fold="acts" data-k="f-acts" aria-expanded="false">${this._head(last, this._actLine(last), this._rateHtml(last))}<ha-icon class="go" icon="mdi:chevron-right"></ha-icon></button>`;
    const title = only ? this._sec(this._t("latest")) : `<div class="fold"><button class="fh" data-fold="acts" data-k="f-acts" aria-expanded="true"><span class="st">${rcEsc(this._t("latest"))}</span><span class="tot"></span><ha-icon icon="mdi:chevron-down"></ha-icon></button></div>`;
    return `${this._plan(m)}${title}<div class="list">${this._detail(last, m.route)}${rest.map((a) => `<div class="ct">${this._head(a, [this._actLine(a), a.hr && `${this._fmt(a.hr)} bpm`].filter(Boolean).join(" · "), this._rateHtml(a))}</div>`).join("")}</div>`;
  }

  _detail(a, route) {
    const far = a.meters ? this._far(a.meters) : null;
    const cells = [far && [far.join(" "), "distance"], a.seconds && [this._span(a.seconds), "time"], a.hr && [`${this._fmt(a.hr)} bpm`, "avg_hr"], a.climb && [this._miles() ? `${this._fmt(a.climb / 0.3048)} ft` : `${this._fmt(a.climb)} m`, "climb"], a.effect && [this._fmt(a.effect, 1), "effect"], a.sets && [this._fmt(a.sets), "sets"], a.reps && [this._fmt(a.reps), "reps"]].filter(Boolean);
    const when = a.start ? `${this._dayName(a.start)}, ${this._clock(a.start)}` : "";
    const sum = a.zones?.reduce((x, y) => x + y, 0);
    const zones = sum ? `<div class="zn" role="img" aria-label="${rcEsc(this._t("zones"))}">${a.zones.map((z, i) => (z > 0 ? `<i class="z${i + 1}" style="flex:${((z / sum) * 100).toFixed(1)}"></i>` : "")).join("")}</div><div class="key">${a.zones.map((z, i) => (z > 0 ? `<span><i class="z${i + 1}"></i>Z${i + 1} ${rcEsc(this._fmt((z / sum) * 100))} %</span>` : "")).join("")}</div>` : "";
    const map = route ? `<svg class="rt" viewBox="0 0 112 84" role="img" aria-label="${rcEsc(this._t("route"))}"><path d="${route}"/></svg>` : "";
    return `<div class="ct col"><div class="rw">${this._head(a, when, this._rateHtml(a))}</div><div class="rw">${map}<div class="fg">${cells.map(([v, k]) => `<span><b>${rcEsc(v)}</b><span class="mut">${rcEsc(this._t(k))}</span></span>`).join("")}</div></div>${zones}</div>`;
  }

  _plan(m) {
    if (!m.planned) return "";
    const text = Array.isArray(m.planned.text) ? m.planned.text.join(", ") : "";
    return `<button class="ct act" data-id="${rcEsc(m.planned.id)}"><span class="ci t-violet"><ha-icon icon="${ftSport(m.planned.sport).icon}"></ha-icon></span><span class="cx"><span class="cn">${rcEsc(this._t("planned", { name: m.planned.name }))}</span>${text ? `<span class="mut">${rcEsc(text)}</span>` : ""}</span></button>`;
  }

  // The last seven days against the goal; put away while the activities are open.
  _weekChart(m) {
    if (!m.week || this._open.has("acts")) return "";
    const { k, days, goal, row, avg, vs } = m.week;
    const top = Math.max(goal * 1.15, ...days.map((d) => d.v ?? 0)) || 1;
    const H = (v) => (v / top) * 66;
    const tz = rcZone(this._hass);
    const text = (v) => (k === "sleep" ? this._hm(v) : k === "intensity" ? `${this._fmt(v)} min` : this._fmt(v));
    const bars = days
      .map((d, i) => {
        const x = 10 + i * 46;
        const label = i === 6 ? this._t("today") : this._intl(Intl.DateTimeFormat, { weekday: "short", timeZone: tz }, "", new Date(d.t + FT_DAY / 2));
        return `${d.v ? `<rect class="${i === 6 || !goal ? `t-${FT_RING[k]}${i === 6 ? "" : " dim"}` : d.v >= goal ? "t-green" : "no"}" x="${x}" y="${(76 - H(d.v)).toFixed(1)}" width="30" height="${H(d.v).toFixed(1)}"><title>${rcEsc(text(d.v))}</title></rect>` : ""}<text${i === 6 ? ' class="on"' : ""} x="${x + 15}" y="92" text-anchor="middle">${rcEsc(label)}</text>`;
      })
      .join("");
    const y = (76 - H(goal)).toFixed(1);
    const n = days.filter((d) => d.v >= goal).length;
    const short = k === "steps" ? this._intl(Intl.NumberFormat, { notation: "compact", maximumFractionDigits: 1 }, String(goal), goal) : k === "sleep" ? this._hm(goal) : this._fmt(goal);
    const line = goal ? `<path class="gl" d="M0 ${y}H318"/><text class="on" x="356" y="${(Number(y) + 4).toFixed(1)}" text-anchor="end">${rcEsc(short)}</text>` : "";
    const right = goal ? [this._t("on_goal", { n: this._fmt(n) }), row > 1 && this._t("in_row", { n: `${this._fmt(row)}${row >= FT_DAYS ? "+" : ""}` })].filter(Boolean).join(" · ") : "";
    const percent = vs == null ? "" : this._intl(Intl.NumberFormat, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" }, `${Math.round(vs * 100)} %`, vs);
    const note = avg == null ? "" : `<div class="wn">${rcEsc([this._t("avg_v", { v: text(avg) }), percent && this._t("vs_week", { p: percent })].filter(Boolean).join(" · "))}</div>`;
    const title = `${this._t(k)} · ${this._t("last_7d")}`;
    return `${this._sec(title, right)}<svg class="wk" viewBox="0 0 356 96" role="img" aria-label="${rcEsc(title)}"><path class="bl" d="M0 76H356"/>${bars}${line}</svg>${note}`;
  }

  _body(m) {
    return this._dial(m) + this._energy(m) + this._factors(m) + this._measures(m) + this._activities(m) + this._weekChart(m);
  }

  static styles = `${ScCard.styles}
    .dial { display: flex; align-items: center; gap: 16px; margin-top: 12px; }
    .dial > svg { flex: none; width: 164px; height: 164px; }
    .dial circle { fill: none; stroke-width: 10; }
    .trk { stroke: color-mix(in srgb, var(--primary-text-color) 12%, transparent); }
    .arc { stroke: var(--t); stroke-linecap: round; }
    .lap { stroke: color-mix(in srgb, var(--t) 62%, var(--primary-text-color)); }
    @keyframes ft-grow { from { stroke-dasharray: 0 999; opacity: 0; } 2% { opacity: 1; } }
    .gr .arc { animation: ft-grow 1s cubic-bezier(.25,.7,.25,1) var(--gd, 0ms) backwards; }
    .gr .trk + .arc ~ .trk + .arc { animation-delay: calc(var(--gd, 0ms) + .12s); }
    .gr .trk + .arc ~ .trk + .arc ~ .trk + .arc { animation-delay: calc(var(--gd, 0ms) + .24s); }
    .gr .arc.lap { animation-duration: .7s; animation-delay: calc(var(--gd, 0ms) + .9s) !important; }
    .gr.wait .arc { animation-play-state: paused; }
    @media (prefers-reduced-motion: reduce) { .gr .arc { animation: none; } }
    .bolt { fill: var(--t); }
    .dv { font-size: 30px; font-weight: 700; fill: var(--primary-text-color); }
    .dv.sm { font-size: 22px; }
    .dk { font-size: 11px; fill: var(--secondary-text-color); }
    .lgs { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
    .lgd { all: unset; cursor: pointer; display: flex; flex-direction: column; min-width: 0; border-radius: 6px; }
    .lgd:focus-visible, .sb:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .lk { font-size: 12px; font-weight: 600; color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color)); }
    .lv { font-size: 16px; font-weight: 600; color: var(--primary-text-color); }
    .lv small, .end small { font-size: 12px; font-weight: 500; color: var(--secondary-text-color); }
    .lgd .mut { font-size: 12px; }
    .box { margin-top: 10px; padding: 8px 10px; border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .box .fold { margin-top: 0; }
    .box .st { font-size: 13px; letter-spacing: 0; text-transform: none; color: var(--primary-text-color); white-space: nowrap; }
    .cv, .wk { display: block; width: 100%; height: auto; }
    .cv { margin-top: 8px; }
    .cv text, .wk text { font-size: 11px; fill: var(--secondary-text-color); }
    .cv .ln { fill: none; stroke: var(--t); stroke-width: 2.4; stroke-linejoin: round; }
    .cv .ar { fill: var(--t); opacity: .14; }
    .cv circle { fill: var(--t); }
    .cv .nt { fill: #7452c8; opacity: .14; }
    .cv .ac { fill: var(--t); opacity: .4; }
    .key { display: flex; flex-wrap: wrap; gap: 2px 12px; margin-top: 4px; font-size: 11px; color: var(--secondary-text-color); }
    .key span { display: inline-flex; align-items: center; gap: 5px; } .key i { width: 8px; height: 8px; border-radius: 50%; background: var(--t); }
    .key .z1 { background: #8a93a3; } .key .z2 { background: #2f6fc4; } .key .z3 { background: #2f9e44; } .key .z4 { background: #d9730d; } .key .z5 { background: #c92a2a; }
    .rw + .zn + .key { margin-top: -4px; }
    .bs rect { fill: var(--t); opacity: .5; } .bs rect.on { opacity: 1; }
    .fr { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 7px 10px; margin-top: 8px; font-size: 12px; }
    .fl { color: var(--secondary-text-color); } .fv { font-weight: 600; text-align: right; color: var(--primary-text-color); }
    .fb { height: 6px; border-radius: 3px; background: color-mix(in srgb, var(--primary-text-color) 12%, transparent); } .fb i { display: block; height: 100%; border-radius: 3px; background: var(--t); }
    /* The usual range: the middle third, in green. */
    .rg { position: relative; height: 5px; margin: 5px 4px 2px; border-radius: 3px; background: linear-gradient(90deg, color-mix(in srgb, var(--primary-text-color) 14%, transparent) 33%, #2f9e44 33% 67%, color-mix(in srgb, var(--primary-text-color) 14%, transparent) 67%); }
    .rg i { position: absolute; top: -2px; width: 9px; height: 9px; margin-left: -4.5px; box-sizing: border-box; border-radius: 50%; background: var(--primary-text-color); border: 1.5px solid var(--secondary-background-color, #fff); }
    .gd { fill: none; stroke: color-mix(in srgb, var(--primary-text-color) 18%, transparent); stroke-dasharray: 2 3; }
    button.sb { all: unset; box-sizing: border-box; cursor: pointer; display: flex; flex-direction: column; min-width: 0; padding: 8px 10px; border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .sb .ss { font-size: 12px; }
    .tn { font-weight: 500; color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color)) !important; }
    .sb.on { box-shadow: inset 0 0 0 1.5px var(--primary-color); }
    .mo .fh { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: 6px; cursor: pointer; border-radius: 6px; }
    .mo .fh:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .mo .st { flex: 1; min-width: 0; white-space: normal; } .mo .tot { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; }
    .mo ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); }
    /* The weight: its goal, and the periods of its curve. */
    .cv .gw { fill: none; stroke: #2f9e44; stroke-width: 1.4; stroke-dasharray: 5 4; }
    .cv text.gt { font-weight: 600; fill: color-mix(in srgb, #2f9e44 80%, var(--primary-text-color)); }
    .per { display: flex; gap: 6px; margin-top: 8px; }
    .per button { all: unset; flex: 1; padding: 5px 0; border-radius: 999px; text-align: center; font-size: 12px; font-weight: 600; cursor: pointer; color: var(--secondary-text-color); background: color-mix(in srgb, var(--primary-text-color) 6%, transparent); }
    .per button.on { color: var(--primary-color); background: color-mix(in srgb, var(--primary-color) 14%, transparent); }
    .per button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }
    .wn { margin-top: 2px; font-size: 12px; color: var(--secondary-text-color); }
    .g3.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ct.act { width: 100%; margin-top: 10px; cursor: pointer; }
    .go { flex: none; --mdc-icon-size: 18px; color: var(--secondary-text-color); }
    .col { flex-direction: column; align-items: stretch; }
    .rw { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .fg { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 10px; }
    .fg > span { display: flex; flex-direction: column; } .fg b { font-size: 13px; color: var(--primary-text-color); }
    .end { white-space: nowrap; color: var(--primary-text-color); }
    .end b { display: inline; }
    .zn { display: flex; gap: 2px; } .zn i { height: 6px; border-radius: 3px; min-width: 3px; }
    .z1 { background: #8a93a3; } .z2 { background: #2f6fc4; } .z3 { background: #2f9e44; } .z4 { background: #d9730d; } .z5 { background: #c92a2a; }
    .rt { flex: none; width: 112px; height: 84px; border-radius: 8px; background: var(--card-background-color, #fff); }
    .rt path { fill: none; stroke: #2f6fc4; stroke-width: 2.6; stroke-linejoin: round; stroke-linecap: round; }
    .wk rect { fill: var(--t); } .wk rect.no { fill: color-mix(in srgb, var(--primary-text-color) 16%, transparent); }
    .wk rect.dim { opacity: .55; }
    .wk text.on { font-weight: 600; fill: var(--primary-text-color); }
    .bl { stroke: color-mix(in srgb, var(--primary-text-color) 12%, transparent); }
    .gl { stroke: var(--primary-text-color); stroke-width: 1.2; stroke-dasharray: 4 3; }
    @container (max-width: 330px) { .dial { flex-direction: column; align-items: stretch; } .dial > svg { align-self: center; } .lgs { flex-flow: row wrap; gap: 8px 20px; } .g3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    /* The gauge of the mini card, in place of the pastille. */
    .gauge { flex: none; width: 48px; height: 48px; margin: 0 -2px 0 -4px; }
    .gauge circle { fill: none; stroke-width: 5; } .gauge .bk { fill: var(--gb, transparent); stroke: none; }
    .gauge text { font-size: 15px; font-weight: 700; fill: color-mix(in srgb, var(--t) 80%, var(--gt, var(--primary-text-color))); }
    .banner .gauge { --gb: rgba(255,255,255,.9); --gt: #1d2330; } .banner .gauge .trk { stroke: rgba(29,35,48,.14); }
    .banner.night .gauge { --gb: rgba(20,26,40,.85); --gt: #fff; } .banner.night .gauge .trk { stroke: rgba(255,255,255,.18); }
    .banner.night .gauge text { fill: color-mix(in srgb, var(--t) 60%, #fff); }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const ftSchema = (booleans) => (lang) => [
  { name: "devices", selector: { device: { multiple: true, filter: Object.keys(FT_SOURCES).map((integration) => ({ integration })) } } },
  { name: "title", selector: { text: {} } },
  { name: "steps_goal", selector: { number: { min: 1000, max: 50000, step: 500, mode: "box" } } },
  { name: "sleep_goal", selector: { number: { min: 4, max: 14, step: 0.25, mode: "box", unit_of_measurement: "h" } } },
  { name: "intensity_goal", selector: { number: { min: 5, max: 1500, step: 5, mode: "box", unit_of_measurement: "min" } } },
  { name: "weight_goal", selector: { number: { min: 1, max: 700, step: 0.1, mode: "box" } } },
  { name: "metrics", selector: { select: { multiple: true, reorder: true, mode: "dropdown", options: Object.entries(FT_METRICS).map(([value, key]) => ({ value, label: key ? rcT(FT_I18N, lang, key) : FT_NAMES[value] })) } } },
  { name: "navigation_path", selector: { navigation: {} } },
  ...rcBooleans("show_title", "show_subtitle", "illustration", "show_energy", "show_measures", "show_weight", "show_activities", "show_route", "show_week", "animations", ...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(FT_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(FT_I18N, lang, "language"),
];

const FT_HELPERS = ["devices", "steps_goal", "sleep_goal", "intensity_goal", "weight_goal", "metrics", "show_weight", "show_route", "zoom", "language"];

rcRegister(FitnessCard, rcEditor({ card: FitnessCard, helpers: FT_HELPERS, schema: ftSchema([]) }), "Fitness Card", "Energy, steps, sleep and intensity in one dial, the measures, the latest activities and the week, from any watch, ring or phone");

// ── Mini card ────────────────────────────────────────────────────────────────
// The header alone, its pastille a gauge: the score inside, the steps around; the zoom button opens the full card.
class FitnessMiniCard extends rcMini(FitnessCard, "fitness-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 2;
  }

  _badge(m) {
    if (this._zoomed || !(m.rings?.length || m.score)) return super._badge(m);
    const mid = this._middle(m);
    const f = m.rings.length ? m.rings[0].f : m.score.v / 100;
    const tone = m.rings.length ? FT_RING[m.rings[0].k] : mid.tone;
    const [cls, style] = this._growing();
    return `<svg class="gauge${cls}"${style} viewBox="0 0 54 54" role="img" aria-label="${rcEsc(`${mid.text} ${mid.v}`)}"><circle class="bk" cx="27" cy="27" r="27"/><circle class="trk" cx="27" cy="27" r="22"/>${f > 0 ? `<circle class="arc t-${tone}" cx="27" cy="27" r="22" stroke-dasharray="${(138.23 * Math.min(1, f)).toFixed(1)} 138.2" transform="rotate(-90 27 27)"/>` : ""}${m.rings.length ? this._lap(m.rings[0], 27, 22) : ""}<g class="t-${mid.tone}"><text x="27" y="32.500" text-anchor="middle">${rcEsc(mid.v.replace(/\s*%/, ""))}</text></g></svg>`;
  }

  _miniBody() {
    return "";
  }
}

rcRegister(FitnessMiniCard, rcEditor({ card: FitnessMiniCard, helpers: FT_HELPERS, schema: ftSchema(["zoom"]) }), "Fitness Mini Card", "The day's energy and steps at a glance, with a zoom to the full card");
