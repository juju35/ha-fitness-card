import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const json = (v) => JSON.parse(JSON.stringify(v));
const settle = async () => {
  for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 0));
};

// A card in a scene of the mock home, once its data have come. Every selector of its shadow root is answered with a
// node that records its listeners.
const make = async (tag, scene, options) => {
  const { hass, config, now } = makeHass(scene, options);
  const env = load({ now });
  const card = new env.cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  return { env, card, hass, nodes, html: () => card.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>/, "") };
};

const ft = load();
const TZ = "Europe/Paris";
const HOUR = 36e5;

// A home with one integration: `{ key: [state, unit, attributes] }`, a key being a translation key, or the end of a unique id.
const home = (platform, sensors, { byId = false, entry = "e1" } = {}) => {
  const hass = { states: {}, entities: {}, devices: { d: { name: "Device" } } };
  const reg = {};
  for (const [key, v] of Object.entries(sensors)) {
    const [state, unit_of_measurement, attributes] = v;
    const id = `sensor.x_${key.toLowerCase()}`;
    hass.states[id] = { entity_id: id, state: String(state), attributes: { unit_of_measurement, ...attributes } };
    hass.entities[id] = { entity_id: id, platform, device_id: "d", ...(byId ? {} : { translation_key: key }) };
    reg[id] = { unique_id: `abc_${key}`, config_entry_id: entry };
  }
  return { hass, reg };
};
const pick = ({ hass, reg }, config = {}) => ft.ftPick(hass, ft.ftGroups(hass, reg), config);
const ids = (p, role) => json(p.roles[role]?.map((x) => x.id) ?? null);

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["fitness-card", "fitness-mini-card"]) {
    assert.ok(ft.customElements.get(tag), tag);
    assert.ok(ft.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(ft.window.customCards.map((c) => c.type)), ["fitness-card", "fitness-mini-card"]);
});

test("figures in any unit", () => {
  const st = (state, unit_of_measurement) => ({ state: String(state), attributes: { unit_of_measurement } });
  assert.deepEqual([st(7.5, "h"), st(450, "min"), st(27000, "s"), st(27e6, "ms"), st("unknown", "h")].map((s) => ft.ftValue(s, "minutes") && Math.round(ft.ftValue(s, "minutes"))), [450, 450, 450, 450, null]);
  assert.equal(ft.ftValue(st(2, "km"), "meters"), 2000);
  assert.equal(Math.round(ft.ftValue(st(4184, "kJ"), "kcal")), 1000);
  assert.equal(ft.ftTime("2026-12-22T07:00:00+01:00"), Date.UTC(2026, 11, 22, 6));
  assert.equal(ft.ftTime("52"), null);
});

test("every integration without translation keys is told by its unique ids", () => {
  for (const [platform, sensors, roles] of [
    ["mobile_app", { health_steps: [10], health_apple_exercise_time: [5, "min"], health_apple_exercise_time_goal: [30, "min"], health_active_energy_burned: [3], health_active_energy_burned_goal: [9] }, { steps: "health_steps", intensity: "health_apple_exercise_time", intensity_goal: "health_apple_exercise_time_goal", active: "health_active_energy_burned" }],
    ["mobile_app", { health_connect_steps: [10], health_connect_sleep_duration: [400, "min"] }, { steps: "health_connect_steps", sleep: "health_connect_sleep_duration" }],
    ["healthsync", { steps_today: [10], restingHeartRate: [50] }, { steps: "steps_today", rhr: "restingheartrate" }],
    ["zepp2hass", { steps: [10], pai: [40], sleep_total: [400, "min"] }, { steps: "steps", pai: "pai", sleep: "sleep_total" }],
    ["ultrahuman", { recovery_index: [70], steps: [3] }, { score: "recovery_index", steps: "steps" }],
    ["zwift", { level_12: [23], ftp_12: [240] }, { level: "level_12", ftp: "ftp_12" }],
  ]) {
    const p = pick(home(platform, sensors, { byId: true }));
    for (const [role, key] of Object.entries(roles)) assert.deepEqual(ids(p, role), [`sensor.x_${key}`], `${platform} ${role}`);
  }
});

test("every integration with translation keys", () => {
  for (const [platform, key, role] of [
    ["garmin_connect", "body_battery_most_recent", "score"],
    ["oura", "readiness_score", "score"],
    ["suunto_app", "readiness", "score"],
    ["intervals_icu", "readiness", "score"],
    ["polar", "daily_activity_steps", "steps"],
    ["withings", "activity_steps_today", "steps"],
    ["google_health", "active_zone_minutes", "intensity"],
    ["peloton", "duration", "act_duration"],
  ])
    assert.deepEqual(ids(pick(home(platform, { [key]: [12] })), role), [`sensor.x_${key}`], platform);
});

test("sums and weights: the vigorous minutes count twice, the sleep stages add up", () => {
  const p = pick(home("oura", { medium_activity_time: [20, "min"], high_activity_time: [600, "s"] }));
  assert.deepEqual(json(p.roles.intensity.map((x) => x.w)), [1, 2]);
  assert.equal(pick(home("polar", { light_sleep: [4, "h"], deep_sleep: [1, "h"], rem_sleep: [2, "h"] })).roles.sleep.length, 3);
});

test("several sources: the best known one, the devices in their order, the entities over all", () => {
  const a = home("garmin_connect", { total_steps: [100] });
  const b = home("google_health", { steps: [90], floors: [4] }, { entry: "e2" });
  const hass = { states: { ...a.hass.states, ...b.hass.states }, entities: { ...a.hass.entities }, devices: { d: { name: "Watch" }, p: { name: "Phone" } } };
  for (const [id, e] of Object.entries(b.hass.entities)) hass.entities[id] = { ...e, device_id: "p" };
  const both = { hass, reg: { ...a.reg, ...b.reg } };
  assert.equal(pick(both).name, "Watch");
  assert.equal(pick(both).roles.floors, undefined, "one source by default");
  assert.deepEqual(ids(pick(both, { devices: ["p", "d"] }), "steps"), ["sensor.x_steps"]);
  const mixed = pick(both, { devices: ["d", "p"] });
  assert.deepEqual([ids(mixed, "steps"), ids(mixed, "floors")], [["sensor.x_total_steps"], ["sensor.x_floors"]]);
  const own = pick(both, { devices: ["d"], entities: { steps: "sensor.x_steps", intensity: ["sensor.m", { entity: "sensor.v", weight: 2 }], nope: "sensor.z" } });
  assert.deepEqual([ids(own, "steps"), json(own.roles.intensity), own.roles.nope], [["sensor.x_steps"], [{ id: "sensor.m", w: 1 }, { id: "sensor.v", w: 2 }], undefined]);
  // The best known source has nothing to show: the next one.
  hass.states["sensor.x_total_steps"].state = "unavailable";
  assert.equal(pick(both).name, "Phone");
});

test("the week starts on Monday, or as the profile says", () => {
  const tuesday = Date.UTC(2026, 11, 22, 16);
  const day = (d) => ft.rcDayStart(Date.UTC(2026, 11, d, 12), TZ);
  assert.equal(ft.ftWeekStart(tuesday, TZ), day(21));
  assert.equal(ft.ftWeekStart(tuesday, TZ, "sunday"), day(20));
  assert.equal(ft.ftWeekStart(day(21) + HOUR, TZ), day(21));
});

test("an account over several devices is one source, named after the one that gives the figures", () => {
  const h = home("garmin_connect", { gear: [1], total_steps: [100], last_synced: ["2026-12-22T18:00:00+00:00"] });
  h.hass.devices = { g: { name: "Shoes", primary_config_entry: "e1" }, d: { name: "Watch", primary_config_entry: "e1" }, a: { name: "Account", config_entries: ["e1"] } };
  h.hass.entities["sensor.x_gear"].device_id = "g";
  h.hass.entities["sensor.x_last_synced"].device_id = "a";
  const p = pick({ hass: h.hass, reg: null });
  assert.deepEqual([p.name, ids(p, "steps"), ids(p, "sync")], ["Watch", ["sensor.x_total_steps"], ["sensor.x_last_synced"]]);
});

test("a ring's week: the nights at the end of their day, the average and the week before", async () => {
  const { card, html } = await make("fitness-card", "watch");
  assert.match(html(), /Steps · last 7 days[\s\S]*Average 7,776 · [+-]\d+% vs the week before/);
  assert.match(html(), /data-ring="sleep"/);
  card._ringOf = "sleep";
  card._redraw();
  assert.match(html(), /Sleep · last 7 days/);
  assert.match(html(), /<title>6 h 42<\/title>/, "the night of Monday, not the one before it");
  card._ringOf = "intensity";
  card._redraw();
  assert.match(html(), /Intensity · last 7 days/);
  assert.doesNotMatch(html(), /class="gl"/, "a weekly goal has no line per day");
  card._foldAll();
  assert.match(html(), /Steps · last 7 days/);
});

test("days in a row: today counts once its goal is reached", async () => {
  assert.match((await make("fitness-card", "watch", { config: { steps_goal: 5000 } })).html(), /In a row: \d+/);
  const row = async (goal) => /In a row: (\d+)/.exec((await make("fitness-card", "watch", { config: { steps_goal: goal } })).html())?.[1];
  // Before today (7860): 8100, 5300, 10980, 7600, 10450, 6900, 5100.
  assert.equal(await row(5200), "7");
  assert.equal(await row(7900), undefined, "yesterday alone is not a row");
});

test("beyond the goal, a second lap; a goal from an entity", async () => {
  assert.doesNotMatch((await make("fitness-card", "watch")).html(), /arc lap/);
  const { hass } = makeHass("watch");
  const goal = (state, unit_of_measurement) => ({ entity_id: "input_number.g", state, attributes: { unit_of_measurement } });
  const with_ = async (option, st) => (await make("fitness-card", "watch", { states: { ...hass.states, "input_number.g": st }, config: { [option]: "input_number.g" } })).html();
  assert.match(await with_("steps_goal", goal("5000")), /arc lap t-blue[\s\S]*\/ 5,000/);
  assert.match(await with_("sleep_goal", goal("7.5")), /\/ 7 h 30/);
  assert.match(await with_("sleep_goal", goal("420", "min")), /\/ 7 h</);
  assert.match(await with_("steps_goal", goal("unavailable")), /\/ 10,000/, "the tracker's own goal meanwhile");
});

test("the rings fill up once, when the card comes into view", async () => {
  const { card, html, env } = await make("fitness-card", "watch");
  assert.doesNotMatch(html(), /class="dial gr/, "no observer: drawn full");
  let time = 1000;
  let watch;
  env.window.performance = { now: () => time };
  env.window.IntersectionObserver = class {
    constructor(cb) {
      watch = cb;
    }
    observe() {}
    disconnect() {}
  };
  card.connectedCallback();
  card._redraw();
  assert.match(html(), /class="dial gr wait"/);
  watch([{ isIntersecting: false }]);
  assert.match(html(), /class="dial gr wait"/);
  watch([{ isIntersecting: true }]);
  assert.match(html(), /class="dial gr" style="--gd:-0ms"/);
  time += 400;
  card._redraw();
  assert.match(html(), /--gd:-400ms/, "a redraw goes on");
  time += 3000;
  card._redraw();
  assert.doesNotMatch(html(), /class="dial gr/);
  card.disconnectedCallback();
});

test("a measure's month, or its details without statistics", async () => {
  const { card, html } = await make("fitness-card", "watch");
  await card._openMonth("rhr", "sensor.watch_resting_heart_rate");
  assert.match(html(), /Resting HR · last 30 days[\s\S]*Average 5\d/);
  await card._openMonth("rhr", "sensor.watch_resting_heart_rate");
  assert.doesNotMatch(html(), /last 30 days/);
  await card._openMonth("vo2", "sensor.watch_vo2_max");
  assert.doesNotMatch(html(), /last 30 days/);
});

test("before the first sync of the day, yesterday's totals are not today's", async () => {
  const { hass } = makeHass("watch");
  const old = new Date(2026, 11, 21, 22).toISOString();
  const states = { ...hass.states };
  for (const id of ["sensor.watch_total_steps", "sensor.watch_total_intensity_minutes"]) states[id] = { ...states[id], last_updated: old };
  const h = (await make("fitness-card", "watch", { states })).html();
  assert.match(h, />0 <small>\/ 10,000/);
  assert.match(h, /58 <small>\/ 150 min/, "yesterday's minutes counted once");
});

test("a sum with a part missing is left out", async () => {
  assert.equal(pick(home("polar", { steps: [1], daily_activity_steps: [5], light_sleep: [4, "h"], deep_sleep: [1, "h"] })).roles.sleep, undefined);
  const { hass } = makeHass("band");
  const rem = Object.keys(hass.states).find((id) => id.includes("total_rem_sleep"));
  const h = (await make("fitness-card", "band", { states: { ...hass.states, [rem]: { ...hass.states[rem], state: "unknown" } } })).html();
  assert.doesNotMatch(h, /class="lgd"/);
  assert.match(h, /Recovery 71/);
});

test("the week starts on any day of the profile; a day is told in the browser's zone too", () => {
  assert.equal(ft.ftWeekStart(Date.UTC(2026, 11, 22, 16), TZ, "friday"), ft.rcDayStart(Date.UTC(2026, 11, 18, 12), TZ));
  // Midnight of 21 December in Paris is still the 20th in New York.
  const days = ft.ftDays([{ start: Date.UTC(2026, 11, 20, 23), max: 3 }], "America/New_York");
  assert.deepEqual(json([...days.keys()]), [ft.rcDayStart(Date.UTC(2026, 11, 21, 17), "America/New_York")]);
});

test("the sensors of a role are chosen again once they have a value", () => {
  const h = home("garmin_connect", { hrv_last_night_avg: ["unavailable"], hrv_weekly_avg: ["unavailable"] });
  const groups = ft.ftGroups(h.hass, h.reg);
  assert.deepEqual(ids(ft.ftPick(h.hass, groups, {}), "hrv"), ["sensor.x_hrv_last_night_avg"]);
  h.hass.states["sensor.x_hrv_weekly_avg"].state = "51";
  assert.deepEqual(ids(ft.ftPick(h.hass, groups, {}), "hrv"), ["sensor.x_hrv_weekly_avg"]);
});

test("a day's total: its gain, else its highest value", () => {
  const start = Date.UTC(2026, 11, 20, 23);
  assert.deepEqual(json([...ft.ftDays([{ start, change: 5, max: 9 }], TZ).values()]), [5]);
  assert.deepEqual(json([...ft.ftDays([{ start, change: -5, max: 9 }], TZ).values()]), [9]);
});

test("activities, whatever the source gives", () => {
  const acts = (platform, sensors, options) => {
    const h = home(platform, sensors, options);
    return json(ft.ftActivities(h.hass, pick(h)));
  };
  const polar = acts("polar", { exercises: ["x", undefined, { exercises: [{ start_time: "2026-12-22T07:00:00", distance: 5000, duration: "PT1H2M3S", heart_rate: { average: 140 }, sport: "OTHER", detailed_sport_info: "RUNNING" }] }] })[0];
  assert.deepEqual([polar.type, polar.seconds, polar.meters, polar.hr], ["RUNNING", 3723, 5000, 140]);
  const suunto = acts("suunto_app", { workouts_recent: ["2", undefined, { workouts: [{ start: "2026-12-20T07:00:00", activity: "Running", distance_km: 5, duration_min: 30 }, { start: "2026-12-22T07:00:00", activity: "Cycling", distance_km: 20, duration_min: 60 }] }], last_ascent: [120, "m"] });
  assert.deepEqual([suunto.length, suunto[0].type, suunto[0].climb, suunto[1].seconds], [2, "Cycling", 120, 1800]);
  const zepp = acts("zepp2hass", { last_workout: ["Running", undefined, { duration_minutes: 25, start_time: "2026-12-22T07:00:00" }] }, { byId: true })[0];
  assert.deepEqual([zepp.type, zepp.seconds], ["Running", 1500]);
  const slots = acts("healthsync", { workout_slot_2: ["Walking", undefined, { started_at: "2026-12-20T07:00:00", duration_min: 10 }], workout_slot_1: ["Running", undefined, { started_at: "2026-12-22T07:00:00", duration_min: 20, distance_m: 4000 }] }, { byId: true });
  assert.deepEqual(slots.map((a) => a.type), ["Running", "Walking"]);
  const icu = acts("intervals_icu", { last_activity_name: ["Tempo"], last_activity_type: ["Run"], last_activity_duration: [1800, "s"], last_activity_distance: [6, "km"] })[0];
  assert.deepEqual([icu.name, icu.seconds, icu.meters], ["Tempo", 1800, 6000]);
  assert.deepEqual(acts("oura", { steps: [5] }), []);
  const peloton = home("peloton", { duration: [30, "min"], start_time: ["2026-12-22T07:00:00+00:00"] });
  peloton.hass.states["binary_sensor.x_workout"] = { entity_id: "binary_sensor.x_workout", state: "off", attributes: { workout_type: "cycling", ride_title: "30 min Climb" } };
  peloton.hass.entities["binary_sensor.x_workout"] = { platform: "peloton", device_id: "d", translation_key: "workout" };
  peloton.reg["binary_sensor.x_workout"] = { unique_id: "u", config_entry_id: "e1" };
  const ride = ft.ftActivities(peloton.hass, pick(peloton))[0];
  assert.deepEqual([ride.name, ride.type, ride.seconds], ["30 min Climb", "cycling", 1800]);
  assert.deepEqual(["TrailRunning", "lap_swimming", "Ride", "Yoga", "padel"].map((t) => ft.ftSport(t).kind), ["run", "swim", "ride", "yoga", "workout"]);
});

test("a route: decoded, drawn in its box, without a coordinate", () => {
  const points = ft.ftDecode("_p~iF~ps|U_ulLnnqC_mqNvxq`@");
  assert.deepEqual(json(points), [[38.5, -120.2], [40.7, -120.95], [43.252, -126.453]]);
  const d = ft.ftRoute(points, 112, 84);
  for (const n of d.match(/[\d.]+/g)) assert.ok(n >= 0 && n <= 112);
  assert.equal(ft.ftRoute([[1, 2]], 10, 10), "");
});

test("a watch: three rings, the week's intensity, the energy folded, then its curve", async () => {
  const { card, html, hass } = await make("fitness-card", "watch");
  const h = html();
  assert.equal((h.match(/class="lgd"/g) || []).length, 3);
  assert.match(h, /82 <small>\/ 150 min/, "yesterday (Monday) and today");
  assert.match(h, /\+24 today/);
  assert.match(h, /Readiness 74 · Productive/);
  assert.match(h, /tone t-green"/);
  assert.match(h, /Days on goal: 2/);
  assert.doesNotMatch(h, /class="cv/);
  assert.deepEqual(hass.ws.map((m) => m.type).sort(), ["history/history_during_period", "recorder/statistics_during_period", "recorder/statistics_during_period"]);
  card._open.add("energy");
  card._redraw();
  assert.match(html(), /class="cv[\s\S]*class="nt"[\s\S]*class="ac t-cyan"[\s\S]*Asleep[\s\S]*Morning trail run · 07:36/);
});

test("the activities open in place of the week; the route only when asked for", async () => {
  const { card, html } = await make("fitness-card", "watch");
  card._open.add("acts");
  card._redraw();
  assert.match(html(), /Evening swim/);
  assert.match(html(), /Sets: 18 · Reps: 180/);
  assert.match(html(), /class="z5"><\/i>Z5 4 %/);
  assert.doesNotMatch(html(), /class="wk"|class="rt"/);
  const asked = await make("fitness-card", "watch", { config: { show_route: true } });
  asked.card._open.add("acts");
  asked.card._redraw();
  assert.match(asked.html(), /class="rt"/);
});

test("metrics: the measures chosen, in their order; the unknown ones left out", async () => {
  const labels = (h) => [...h.matchAll(/class="sl">([^<]+)</g)].map((m) => m[1]);
  assert.deepEqual(labels((await make("fitness-card", "watch", { config: { metrics: ["distance", "active", "nope", "rhr"] } })).html()), ["Distance", "Active calories", "Resting HR"]);
  const all = labels((await make("fitness-card", "watch")).html());
  assert.deepEqual(labels((await make("fitness-card", "watch", { config: { metrics: [] } })).html()), all);
  assert.ok(!all.includes("Stress"), "an HRV: no stress by default");
  const { hass } = makeHass("older");
  const none = { ...hass.states, "sensor.watch_avg_stress_level": { ...hass.states["sensor.watch_avg_stress_level"], state: "-1" } };
  assert.ok(!labels((await make("fitness-card", "older", { states: none })).html()).includes("Stress"));
});

test("a watch with fewer sensors: the stress, the goal told under the title, the goal of the intensity's attribute", async () => {
  const { hass } = makeHass("older");
  const states = { ...hass.states, "sensor.watch_intensity_goal": { ...hass.states["sensor.watch_intensity_goal"], state: "unknown" } };
  const minutes = states["sensor.watch_total_intensity_minutes"];
  states[minutes.entity_id] = { ...minutes, attributes: { ...minutes.attributes, goal: 200 } };
  const h = (await make("fitness-card", "older", { states })).html();
  assert.match(h, /Low energy[\s\S]*Steps goal reached/);
  assert.match(h, /31 <small>\/ 100<\/small><\/span><span class="ss t-green tn">Balanced/);
  assert.match(h, /\/ 200 min/);
  assert.doesNotMatch(h, /HRV|unknown/i);
});

test("the usual range of the HRV, and what makes the readiness", async () => {
  const { card, html, hass } = await make("fitness-card", "watch");
  assert.match(html(), /Balanced · 49–66<\/span><span class="rg"[^>]*><i style="left:54\.9%"/);
  assert.match(html(), /Readiness · 74<\/span><span class="tot">Cardio load 47 %/, "its weakest part");
  card._open.add("why");
  card._redraw();
  assert.equal((html().match(/class="fl"/g) || []).length, 6);
  const plain = { ...hass.states["sensor.watch_training_readiness"], attributes: {} };
  assert.doesNotMatch((await make("fitness-card", "watch", { states: { ...hass.states, "sensor.watch_training_readiness": plain } })).html(), /data-fold="why"/);
});

test("before the sync of the morning, the night before is not told twice", async () => {
  const { hass } = makeHass("watch");
  const id = "sensor.watch_total_sleep_duration";
  const states = { ...hass.states, [id]: { ...hass.states[id], last_updated: new Date(2026, 11, 21, 7).toISOString() } };
  const { card, html } = await make("fitness-card", "watch", { states, config: { sleep_goal: 6 } });
  card._ringOf = "sleep";
  card._redraw();
  assert.match(html(), /7 h 28 <small>/, "the ring still has the last night known");
  assert.equal((html().match(/<title>/g) || []).length, 6);
  assert.match(html(), /Days on goal: 6/);
});

test("the activities hidden are not on the curve either", async () => {
  const { card, html } = await make("fitness-card", "watch", { config: { show_activities: false } });
  card._open.add("energy");
  card._redraw();
  assert.match(html(), /class="nt"/);
  assert.doesNotMatch(html(), /class="ac|trail run/);
});

test("synced after midnight: the day before is completed by its own sensor", async () => {
  const { hass } = makeHass("watch");
  const now = new Date(2026, 11, 22, 17).toISOString();
  const add = (key, state, unit, last_updated = now) => {
    const id = `sensor.watch_${key}`;
    return [{ [id]: { entity_id: id, state, attributes: { unit_of_measurement: unit }, last_updated } }, { [id]: { entity_id: id, device_id: "watch", platform: "garmin_connect", translation_key: key } }];
  };
  const draw = async (...sensors) => (await make("fitness-card", "watch", { states: Object.assign({ ...hass.states }, ...sensors.map((x) => x[0])), entities: Object.assign({ ...hass.entities }, ...sensors.map((x) => x[1])) })).html();
  // Yesterday is a Monday: 58 minutes and 8,100 steps in the recorder.
  assert.match(await draw(), /82 <small>\/ 150 min/);
  const full = await draw(add("yesterday_intensity_minutes", "90", "min"), add("yesterday_steps", "11200", "steps"));
  assert.match(full, /114 <small>\/ 150 min/);
  assert.match(full, /<title>11,200<\/title>/);
  assert.match(full, /Days on goal: 3/);
  assert.match(await draw(add("yesterday_intensity_minutes", "90", "min", new Date(2026, 11, 21, 20).toISOString())), /82 <small>/, "not read since midnight: the day before yesterday");
  assert.match(await draw(add("yesterday_intensity_minutes", "20", "min")), /82 <small>/, "never less than what was recorded");
});

test("the days before, from the last value of the sensor each day", () => {
  const card = new ft.cards["fitness-card"]();
  const day = (d) => ft.rcDayStart(Date.UTC(2026, 11, d, 12), TZ);
  card._hass = { states: { "sensor.s": { state: "1", attributes: {} }, "sensor.y": { state: "7", attributes: {}, last_updated: "2026-12-22T09:00:00Z" } } };
  const roles = { steps: [{ id: "sensor.s", w: 1 }], steps_yesterday: [{ id: "sensor.y", w: 1 }] };
  const data = { days: { "sensor.s": new Map([[day(21), 5], [day(20), 5], [day(19), 5]]) }, nights: { "sensor.y": new Map([[day(21), 9], [day(20), 8], [day(19), 8]]) } };
  const { at } = card._days({ roles }, "steps", data, Date.UTC(2026, 11, 22, 16), TZ);
  assert.deepEqual([at(-1), at(-2), at(-3), at(-4)], [7, 9, 5, 8], "8 twice: not read again on the 20th, so the 19th keeps what was recorded");
});

test("a readiness given as the score stays a readiness", async () => {
  const h = (await make("fitness-card", "watch", { config: { entities: { score: "sensor.watch_training_readiness" } } })).html();
  assert.match(h, /aria-label="Readiness 74"/);
  assert.match(h, /class="bpt">Ready</);
  const own = (await make("fitness-card", "watch", { config: { entities: { score: "sensor.watch_body_battery_most_recent" } } })).html();
  assert.match(own, /aria-label="Energy 55"[\s\S]*Energy · last 24 h/);
});

test("the levels of the brands", async () => {
  const garmin = ft.FT_SOURCES.garmin_connect.score;
  assert.deepEqual([25, 26, 50, 51, 75, 76].map((v) => ft.ftLevel(v, garmin)), [0, 1, 1, 2, 2, 3]);
  assert.deepEqual([33, 34, 67, 100].map((v) => ft.ftLevel(v, ft.FT_SOURCES.whoop.score)), [0, 1, 2, 2]);
  const { hass } = makeHass("watch");
  const pill = async (energy, ready) => {
    const set = (id, state) => ({ [id]: { ...hass.states[id], state } });
    const states = { ...hass.states, ...set("sensor.watch_body_battery_most_recent", energy), ...set("sensor.watch_training_readiness", ready) };
    return /class="bpt">([^<]+)/.exec((await make("fitness-card", "watch", { states })).html())[1];
  };
  assert.deepEqual([await pill("60", "96"), await pill("60", "80"), await pill("60", "60"), await pill("40", "96"), await pill("90", "unknown")], ["At your best", "In good shape", "Ready", "Low energy", "High energy"]);
});

test("a good energy does not hide a low readiness", async () => {
  const { hass } = makeHass("watch");
  const states = { ...hass.states, "sensor.watch_training_readiness": { ...hass.states["sensor.watch_training_readiness"], state: "20" } };
  assert.match((await make("fitness-card", "watch", { states })).html(), /tone t-red"[\s\S]*>Rest</);
});

test("the route of an app of activities, renamed entities or not", async () => {
  const { hass } = makeHass("sport");
  const rename = (id) => id.replace("sensor.activity", "sensor.renamed").replace("_distance", "_far");
  const states = Object.fromEntries(Object.entries(hass.states).map(([id, s]) => [rename(id), { ...s, entity_id: rename(id), attributes: { ...s.attributes, polyline: "_p~iF~ps|U_ulLnnqC_mqNvxq`@" } }]));
  const entities = Object.fromEntries(Object.entries(hass.entities).map(([id, e]) => [rename(id), { ...e, entity_id: rename(id) }]));
  const __ws = { ...hass.__ws, registry: hass.__ws.registry.map((r) => ({ ...r, entity_id: rename(r.entity_id) })) };
  const { html } = await make("fitness-card", "sport", { states, entities, __ws, config: { show_route: true } });
  assert.match(html(), /class="rt"/);
  assert.match(html(), /9\.4 km/);
});

test("a low score, a band, a phone, an app of activities", async () => {
  assert.match((await make("fitness-card", "drained")).html(), /tone t-red"[\s\S]*Drained/);
  const band = (await make("fitness-card", "band")).html();
  assert.match(band, /Recovery 71/);
  assert.match(band, /2,359 <small>kcal/);
  const phone = (await make("fitness-card", "phone")).html();
  assert.match(phone, /Goal reached/);
  assert.match(phone, /106 %/);
  assert.match(phone, /26 <small>\/ 30 min/, "over the day");
  const sport = (await make("fitness-card", "sport")).html();
  assert.match(sport, /Strava[\s\S]*Lunch run[\s\S]*Hill repeats/);
  assert.doesNotMatch(sport, /class="dial"/);
});

test("own goals", async () => {
  const { html } = await make("fitness-card", "watch", { config: { steps_goal: 7000, sleep_goal: 7, intensity_goal: 80 } });
  assert.match(html(), /Readiness/);
  for (const goal of ["7,000", "7 h<", "80 min"]) assert.ok(html().includes(`/ ${goal}`), goal);
});

test("no tracker, no value, an old sync, no recorder", async () => {
  assert.match((await make("fitness-card", "watch", { entities: {} })).html(), /No fitness sensor found/);
  const { hass } = makeHass("watch");
  const off = Object.fromEntries(Object.entries(hass.states).map(([id, s]) => [id, { ...s, state: "unavailable" }]));
  assert.match((await make("fitness-card", "watch", { states: off })).html(), /no value yet/);
  const old = { ...hass.states, "sensor.watch_last_synced": { ...hass.states["sensor.watch_last_synced"], state: "2026-12-19T08:00:00+00:00" } };
  assert.match((await make("fitness-card", "watch", { states: old })).html(), /Not synced[\s\S]*3 days ago/);
  assert.match((await make("fitness-card", "watch", { callWS: async () => null })).html(), /7,860/);
});

test("mini card: the header alone, the score in its gauge; names escaped", async () => {
  const { html } = await make("fitness-mini-card", "watch");
  assert.match(html(), /class="gauge"[\s\S]*>55</);
  assert.doesNotMatch(html(), /class="dial"/);
  const { hass } = makeHass("sport");
  const states = Object.fromEntries(Object.entries(hass.states).map(([id, s]) => [id, s.state === "Lunch run" ? { ...s, state: "<i>x</i>" } : s]));
  assert.doesNotMatch((await make("fitness-card", "sport", { states })).html(), /<i>x/);
});

test("the weight and the body fat, by integration", () => {
  for (const [platform, sensors, weight, fat, options] of [
    ["garmin_connect", { weight: [72], body_fat: [18] }, "weight", "body_fat"],
    ["withings", { weight_kg: [72], fat_ratio_pct: [18], weight_goal: [70] }, "weight_kg", null, { byId: true }],
    ["mobile_app", { health_connect_weight: [72], health_connect_lean_body_mass: [55], health_connect_body_fat: [18] }, "health_connect_weight", "health_connect_body_fat", { byId: true }],
    ["whoop", { body_measurement_weight_kilogram: [72] }, "body_measurement_weight_kilogram", null, { byId: true }],
    ["healthsync", { weight: [72], bodyFatPercentage: [18] }, "weight", "bodyfatpercentage", { byId: true }],
  ]) {
    const p = pick(home(platform, sensors, options));
    assert.deepEqual([ids(p, "weight"), ids(p, "body_fat")], [[`sensor.x_${weight}`], fat && [`sensor.x_${fat}`]], platform);
  }
  assert.deepEqual(ids(pick(home("withings", { fat_ratio: [18] })), "body_fat"), ["sensor.x_fat_ratio"]);
});

test("a scale in `entities` does not leave the watch out", () => {
  const watch = home("garmin_connect", { total_steps: [100] });
  const own = pick(watch, { entities: { weight: "sensor.scale", body_fat: "sensor.fat" } });
  assert.deepEqual([ids(own, "steps"), ids(own, "weight")], [["sensor.x_total_steps"], ["sensor.scale"]]);
  assert.deepEqual(ids(pick(watch, { entities: { weight: "sensor.scale", steps: "sensor.other" } }), "steps"), ["sensor.other"]);
});

test("weigh-ins: the days that repeat the last weight are left out", () => {
  assert.deepEqual(json(ft.ftWeighIns([[1, 72], [2, 72], [3, 71.5], [4, 71.5], [5, 72]])), [[1, 72], [3, 71.5], [5, 72]]);
  assert.deepEqual(json(ft.ftWeighIns([])), []);
});

test("the weight: its change, the last weigh-in, its curve over any period", async () => {
  const { card, html, hass } = await make("fitness-card", "scale");
  assert.match(html(), /Weight<\/span><span class="sv">72\.4 <small>kg<\/small><\/span><span class="ss">-0\.\d kg in 30 days/);
  assert.match(html(), /Body fat[\s\S]*18\.6 <small>%[\s\S]*Weighed 2 days ago/);
  assert.doesNotMatch(html(), /class="per"/);
  await card._openMonth("weight", "sensor.watch_weight");
  assert.match(html(), /Weight · last 30 days[\s\S]*class="per"/);
  assert.doesNotMatch(html(), /class="gw"/);
  const daily = (days) => {
    const { period, start_time } = hass.ws.at(-1);
    return [period, Math.round((Date.UTC(2026, 11, 22) - Date.parse(start_time)) / 864e5) >= days - 2];
  };
  for (const [days, title, period] of [[61, "2 months", "hour"], [183, "6 months", "day"], [365, "1 year", "day"]]) {
    await card._setPeriod(days);
    assert.ok(html().includes(`Weight · ${title}`), title);
    assert.deepEqual(daily(days), [period, true]);
  }
  await card._openMonth("body_fat", "sensor.watch_body_fat");
  assert.match(html(), /Body fat · last 30 days/);
  card._foldAll();
  assert.doesNotMatch(html(), /class="per"/);
});

test("two periods tapped in a row: the last one stays, whichever answers first", async () => {
  const { card, html } = await make("fitness-card", "scale", { config: { show_weight: true } });
  const read = card._rowsOf.bind(card);
  let slow;
  card._rowsOf = async (role, id, days) => {
    if (days === 183) await new Promise((done) => (slow = done));
    return read(role, id, days);
  };
  const first = card._setPeriod(183);
  await card._setPeriod(365);
  slow();
  await first;
  assert.match(html(), /Weight · 1 year/);
});

test("the goal of the weight: a line when close, a text when far; in the unit of the sensor", async () => {
  const draw = async (config, states = {}) => {
    const { hass } = makeHass("scale");
    return (await make("fitness-card", "scale", { config: { show_weight: true, ...config }, states: { ...hass.states, ...states } })).html();
  };
  assert.match(await draw({ weight_goal: 72 }), /class="gw"[\s\S]*Goal 72\.0 kg/);
  const far = await draw({ weight_goal: 60 });
  assert.doesNotMatch(far, /class="gw"/);
  assert.match(far, /class="wn">Goal 60\.0 kg/);
  const pounds = { "input_number.goal": { state: "158.7", attributes: { unit_of_measurement: "lb" } } };
  assert.match(await draw({ weight_goal: "input_number.goal" }, pounds), /Goal 72\.0 kg/);
  assert.doesNotMatch(await draw({ weight_goal: "input_number.gone" }), /Goal \d/);
});

test("show_weight: the curve stays, with or without the measures", async () => {
  const { card, html } = await make("fitness-card", "scale", { config: { show_weight: true, show_measures: false } });
  assert.match(html(), /Weight · last 30 days/);
  assert.doesNotMatch(html(), /class="g3/);
  await card._setPeriod(365);
  card._foldAll();
  assert.match(html(), /Weight · 1 year/);
  // The statistics read again: the same period.
  card._stale = true;
  card._redraw();
  await settle();
  assert.match(html(), /Weight · 1 year/);
  assert.doesNotMatch((await make("fitness-card", "watch", { config: { show_weight: true } })).html(), /class="per"/, "no scale");
  assert.doesNotMatch((await make("fitness-card", "scale", { config: { show_weight: true }, callWS: async () => null })).html(), /class="per"/, "no recorder");
});
