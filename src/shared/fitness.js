// ── Fitness ──────────────────────────────────────────────────────────────────
// What each fitness integration gives, brought to the same roles (steps, sleep, resting heart rate, activities…), the
// same units and the same week. Shared by the full and the mini card, and read by the tests.
import { scNum } from "./scene-card.js";
import { rcDayStart, rcParts } from "./zone.js";

export const FT_DAY = 864e5;
// Beyond this without a sync, what the card shows is old.
export const FT_STALE = 26 * 36e5;

const FT_MINUTES = { h: 60, hr: 60, min: 1, m: 1, s: 1 / 60, sec: 1 / 60, ms: 1 / 6e4, d: 1440 };
const FT_METERS = { m: 1, km: 1000, mi: 1609.344, ft: 0.3048, yd: 0.9144, cm: 0.01, mm: 0.001 };
const FT_KCAL = { kcal: 1, Cal: 1, cal: 0.001, kJ: 1 / 4.184, MJ: 1000 / 4.184, J: 1 / 4184, Wh: 0.860421, kWh: 860.421 };
const FT_KILOS = { kg: 1, g: 0.001, lb: 0.45359237, lbs: 0.45359237, st: 6.35029318, oz: 0.028349523 };
const FT_UNITS = { minutes: FT_MINUTES, meters: FT_METERS, kcal: FT_KCAL, kilos: FT_KILOS };

// The level of a score, from 0 (low) to 4 (at its best).
export const FT_LEVELS = ["low", "middling", "good", "high", "prime"];
export const ftLevel = (v, { low, mid, high = 101, prime = 101 }) => [low, mid, high, prime].filter((x) => v >= x).length;

// How many of `kind` one unit of a sensor is (1 without a unit the card knows).
export const ftFactor = (st, kind) => FT_UNITS[kind]?.[String(st?.attributes?.unit_of_measurement ?? "").trim()] ?? 1;

// A state's number, in minutes, meters or kcal when `kind` says so; null for none.
export const ftValue = (st, kind) => {
  const v = scNum(st);
  return v == null ? null : v * ftFactor(st, kind);
};

export const ftTime = (v) => {
  const s = String(v ?? "");
  const t = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(s) ? Date.parse(s.replace(" ", "T")) : NaN;
  return Number.isFinite(t) ? t : null;
};

// ── Sources ──────────────────────────────────────────────────────────────────
// By integration, the best known first: what it is called, its roles and, for each, the sensors that fill it, by
// preference. A sensor is told by its translation key or, for the integrations without one, by the end of its unique id
// (or a regular expression on it): neither depends on the language nor on the name given to the entity.
// A role holding a list of lists adds the sensors up; `[key, weight]` counts one more than once.
// `score`: the figure in the middle of the dial, out of 100, its name (`kind`), the levels under which it is low and
// middling, and from which it is high or at its best, as the brand tells them; `live`: it moves through the day (a curve over 24 h), otherwise it is a figure of the morning.
// `period`: the intensity minutes count over the week (their usual goal is 150) or over the day (30).
export const FT_SOURCES = {
  garmin_connect: {
    name: "Garmin Connect",
    score: { kind: "energy", live: true, low: 26, mid: 51, high: 76 },
    roles: {
      score: ["body_battery_most_recent"],
      charged: ["body_battery_charged"],
      drained: ["body_battery_drained"],
      readiness: ["training_readiness", "morning_training_readiness"],
      status: ["training_status"],
      recovery: ["recovery_time"],
      steps: ["total_steps"],
      steps_goal: ["daily_step_goal"],
      steps_yesterday: ["yesterday_steps"],
      intensity: ["total_intensity_minutes"],
      intensity_yesterday: ["yesterday_intensity_minutes"],
      intensity_goal: ["intensity_goal"],
      sleep: ["total_sleep_duration", "sleep_duration", "sleeping_time"],
      sleep_goal: ["sleep_need"],
      sleep_score: ["sleep_score"],
      bedtime: ["bedtime"],
      wake: ["wake_time"],
      rhr: ["resting_heart_rate"],
      rhr_avg: ["last_7_days_avg_resting_heart_rate"],
      vo2: ["vo2_max", "vo2_max_cycling"],
      hrv: ["hrv_last_night_avg", "hrv_weekly_avg"],
      hrv_status: ["hrv_status"],
      hrv_range: ["hrv_baseline"],
      hrv_week: ["hrv_weekly_avg"],
      stress: ["avg_stress_level"],
      stress_status: ["stress_qualifier"],
      calories: ["total_calories"],
      active: ["active_calories"],
      distance: ["total_distance"],
      floors: ["floors_ascended"],
      last: ["last_activity"],
      list: ["last_activities"],
      planned: ["today_scheduled_workout"],
      route: ["last_activity_route"],
      sync: ["last_synced"],
      weight: ["weight"],
      body_fat: ["body_fat"],
    },
  },
  whoop: {
    name: "WHOOP",
    score: { kind: "recovery", low: 34, mid: 67 },
    roles: {
      score: ["latest_recovery_score_recovery_score"],
      strain: ["latest_cycle_score_strain"],
      sleep: [["stage_summary_total_light_sleep_time_milli", "stage_summary_total_slow_wave_sleep_time_milli", "stage_summary_total_rem_sleep_time_milli"]],
      sleep_goal: [["sleep_needed_baseline_milli", "sleep_needed_need_from_sleep_debt_milli", "sleep_needed_need_from_recent_strain_milli", "sleep_needed_need_from_recent_nap_milli"]],
      sleep_score: ["score_sleep_performance_percentage"],
      rhr: ["latest_recovery_score_resting_heart_rate"],
      hrv: ["latest_recovery_score_hrv_rmssd_milli"],
      calories: ["latest_cycle_score_kilojoule"],
      last: ["whoop_workout_overview"],
      act_distance: ["latest_workout_score_distance_meter"],
      act_hr: ["latest_workout_score_average_heart_rate"],
      act_climb: ["latest_workout_score_altitude_gain_meter"],
      act_z1: ["zone_durations_zone_one_milli"],
      act_z2: ["zone_durations_zone_two_milli"],
      act_z3: ["zone_durations_zone_three_milli"],
      act_z4: ["zone_durations_zone_four_milli"],
      act_z5: ["zone_durations_zone_five_milli"],
      weight: ["body_measurement_weight_kilogram"],
    },
  },
  oura: {
    name: "Oura",
    score: { kind: "readiness", low: 60, mid: 70, high: 85 },
    roles: {
      score: ["readiness_score"],
      steps: ["steps"],
      intensity: [["medium_activity_time", ["high_activity_time", 2]]],
      sleep: ["total_sleep_duration"],
      sleep_score: ["sleep_score"],
      bedtime: ["bedtime_start"],
      wake: ["bedtime_end"],
      rhr: ["lowest_sleep_heart_rate"],
      vo2: ["vo2_max"],
      hrv: ["average_sleep_hrv"],
      calories: ["total_calories"],
      active: ["active_calories"],
      distance: ["equivalent_walking_distance"],
      act_type: ["last_workout_type"],
      act_duration: ["last_workout_duration"],
      act_distance: ["last_workout_distance"],
      sync: ["ring_last_sync"],
    },
  },
  suunto_app: {
    name: "Suunto",
    score: { kind: "readiness", low: 34, mid: 67 },
    roles: {
      score: ["readiness", "recovery_balance"],
      recovery: ["recovery_time"],
      steps: ["daily_steps"],
      sleep: ["sleep_duration"],
      sleep_score: ["sleep_quality"],
      bedtime: ["sleep_time"],
      wake: ["wake_time"],
      rhr: ["resting_hr"],
      rhr_avg: ["resting_hr_baseline"],
      vo2: ["vo2max", "estimated_vo2max"],
      hrv: ["sleep_hrv"],
      hrv_status: ["hrv_status"],
      calories: ["daily_total_energy"],
      active: ["daily_energy"],
      list: ["workouts_recent"],
      act_climb: ["last_ascent"],
      act_z1: ["last_zone1"],
      act_z2: ["last_zone2"],
      act_z3: ["last_zone3"],
      act_z4: ["last_zone4"],
      act_z5: ["last_zone5"],
      sync: ["last_sync"],
    },
  },
  intervals_icu: {
    name: "Intervals.icu",
    score: { kind: "readiness", low: 34, mid: 67 },
    roles: {
      score: ["readiness"],
      form: ["form"],
      steps: ["steps"],
      sleep: ["sleep_time"],
      sleep_score: ["sleep_score"],
      rhr: ["resting_hr"],
      hrv: ["hrv", "hrv_rmssd"],
      act_name: ["last_activity_name"],
      act_type: ["last_activity_type"],
      act_duration: ["last_activity_duration"],
      act_distance: ["last_activity_distance"],
      act_hr: ["last_activity_avg_hr"],
      act_climb: ["last_activity_elevation"],
      weight: ["weight"],
    },
  },
  ultrahuman: {
    name: "Ultrahuman",
    score: { kind: "recovery", low: 34, mid: 67 },
    roles: {
      score: ["_recovery_index"],
      steps: ["_steps"],
      sleep: ["_total_sleep"],
      sleep_score: ["_sleep_score"],
      bedtime: ["_sleep_start"],
      wake: ["_sleep_end"],
      rhr: ["_night_rhr", "_sleep_rhr"],
      vo2: ["_vo2_max"],
      hrv: ["_hrv_avg"],
    },
  },
  polar: {
    name: "Polar",
    roles: {
      load: ["cardio_load"],
      steps: ["daily_activity_steps"],
      sleep: [["light_sleep", "deep_sleep", "rem_sleep"]],
      sleep_score: ["last_sleep"],
      hrv: ["heart_rate_variability"],
      calories: ["daily_activity_calories"],
      list: ["exercises"],
      last: ["last_exercise"],
      sync: ["last_sync"],
      weight: ["weight"],
    },
  },
  zepp2hass: {
    name: "Zepp",
    roles: {
      pai: ["_pai"],
      steps: ["_steps"],
      sleep: ["_sleep_total"],
      sleep_score: ["_sleep_score"],
      rhr: ["_heart_rate_resting"],
      calories: ["_calories"],
      distance: ["_distance"],
      last: ["_last_workout"],
    },
  },
  withings: {
    name: "Withings",
    roles: {
      steps: ["activity_steps_today"],
      steps_goal: ["step_goal"],
      intensity: [["activity_moderate_duration_today", ["activity_intense_duration_today", 2]]],
      sleep: ["total_sleep_time"],
      sleep_goal: ["sleep_goal"],
      sleep_score: ["sleep_score"],
      rhr: ["minimum_heart_rate"],
      vo2: ["vo2_max"],
      hrv: ["heart_rate_variability_end", "heart_rate_variability_start"],
      calories: ["activity_total_calories_burnt_today"],
      active: ["activity_active_calories_burnt_today"],
      distance: ["activity_distance_today"],
      act_type: ["workout_type"],
      act_duration: ["workout_duration"],
      act_distance: ["workout_distance"],
      act_climb: ["workout_elevation"],
      weight: ["weight_kg"],
      weight_goal: ["weight_goal"],
      body_fat: ["fat_ratio"],
    },
  },
  google_health: {
    name: "Google Health",
    roles: {
      steps: ["steps"],
      intensity: ["active_zone_minutes"],
      sleep: ["sleep_asleep"],
      bedtime: ["sleep_start_time"],
      wake: ["sleep_end_time"],
      rhr: ["resting_heart_rate"],
      vo2: ["vo2_max"],
      hrv: ["heart_rate_variability"],
      calories: ["total_calories"],
      active: ["active_calories"],
      distance: ["_distance"],
      floors: ["floors"],
      sync: ["last_sync_time"],
      weight: ["weight"],
      body_fat: ["body_fat"],
    },
  },
  mobile_app: {
    name: "Apple Health / Health Connect",
    period: "day",
    roles: {
      steps: ["_health_steps", "_health_connect_steps"],
      intensity: ["_health_apple_exercise_time"],
      intensity_goal: ["_health_apple_exercise_time_goal"],
      sleep: ["_health_sleep_duration", "_health_connect_sleep_duration"],
      bedtime: ["_health_connect_sleep_start"],
      wake: ["_health_connect_sleep_end"],
      rhr: ["_health_resting_heart_rate", "_health_connect_resting_heart_rate"],
      vo2: ["_health_vo2_max", "_health_connect_vo2_max"],
      hrv: ["_health_heart_rate_variability", "_health_connect_heart_rate_variability"],
      calories: ["_health_connect_total_calories_burned", ["_health_active_energy_burned", "_health_basal_energy_burned"]],
      active: ["_health_active_energy_burned", "_health_connect_total_active_calories_burned"],
      distance: ["_health_distance_walking_running", "_health_connect_distance"],
      floors: ["_health_flights_climbed", "_health_connect_floors_climbed"],
      stand: ["_health_apple_stand_hours"],
      stand_goal: ["_health_apple_stand_hours_goal"],
      weight: ["_health_connect_weight"],
      body_fat: ["_health_connect_body_fat"],
    },
  },
  healthsync: {
    name: "HealthSync",
    period: "day",
    roles: {
      steps: ["_steps_today"],
      intensity: ["_exerciseTime_today"],
      sleep: ["_sleep_duration"],
      rhr: ["_restingHeartRate"],
      vo2: ["_vo2Max"],
      hrv: ["_heartRateVariability"],
      calories: [["_activeCalories_today", "_restingEnergy_today"]],
      active: ["_activeCalories_today"],
      distance: ["_distanceWalkingRunning_today"],
      floors: ["_flightsClimbed_today"],
      slots: [/_workout_slot_(\d+)$/],
      sync: ["_last_sync"],
      weight: ["_weight"],
      body_fat: ["_bodyFatPercentage"],
    },
  },
  ha_strava: {
    name: "Strava",
    roles: { slots: [/_recent_(?:(\d+)_)?recent$/] },
  },
  peloton: {
    name: "Peloton",
    roles: {
      about: ["workout"],
      act_start: ["start_time"],
      act_duration: ["duration"],
      act_distance: ["distance"],
      act_hr: ["heart_rate_average"],
      act_climb: ["elevation"],
    },
  },
  zwift: {
    name: "Zwift",
    byDevice: true,
    roles: {
      level: [/_level_\d+$/],
      ftp: [/_ftp_\d+$/],
      streak: [/_currentstreak_\d+$/],
      total: [/_totaldistance_\d+$/],
    },
  },
};

// The roles that a single sensor or a sum fills with a number, a text or a time (not the activities').
const FT_ROLES = [...new Set(Object.values(FT_SOURCES).flatMap((s) => Object.keys(s.roles)))];

// The scale: a sensor of these alone in `entities` does not leave the watch out.
const FT_SCALE = new Set(["weight", "weight_goal", "body_fat"]);

// Sensors without a translation key: their unique ids are asked for (see `reg` below).
export const ftNeedsIds = (hass) => Object.values(hass.entities || {}).some((e) => FT_SOURCES[e.platform] && !e.translation_key);

const ftMatch = (key, tk, uid) => {
  if (key instanceof RegExp) return key.test(uid);
  return tk ? tk === key : uid === key || uid.endsWith(key.startsWith("_") ? key : `_${key}`);
};

const ftKnown = (st) => !!st && !["unavailable", "unknown", ""].includes(st.state);

// The accounts and phones found: one per configuration entry (per device without the unique ids, or for an integration
// that follows several people), with the sensors of each role: `[{ id, w }]`, `w` its weight.
// `reg`: the entity registry's own list by entity id (`config/entity_registry/list`), null until it has come.
export const ftGroups = (hass, reg) => {
  const groups = new Map();
  for (const [id, e] of Object.entries(hass.entities || {})) {
    const source = FT_SOURCES[e.platform];
    if (!source || !/^(sensor|binary_sensor)\./.test(id) || !hass.states[id]) continue;
    const own = reg?.[id];
    // An account can have several devices (the watch, the account, a pair of shoes): one source all the same.
    const dev = hass.devices?.[e.device_id];
    const entry = own?.config_entry_id ?? dev?.primary_config_entry ?? dev?.config_entries?.[0];
    const key = (!source.byDevice && entry) || e.device_id || e.platform;
    if (!groups.has(key)) groups.set(key, { key, platform: e.platform, devices: [], found: [] });
    const g = groups.get(key);
    if (e.device_id && !g.devices.includes(e.device_id)) g.devices.push(e.device_id);
    g.found.push({ id, tk: e.translation_key || "", uid: String(own?.unique_id ?? (e.translation_key ? "" : id.split(".")[1])) });
  }
  for (const g of groups.values()) {
    g.roles = {};
    const find = (key) => g.found.find((f) => ftMatch(key, f.tk, f.uid))?.id;
    for (const [role, keys] of Object.entries(FT_SOURCES[g.platform].roles)) {
      if (role === "slots") {
        const slots = g.found.map((f) => [f.id, keys[0].exec(f.uid)]).filter(([, m]) => m);
        // Strava has a sensor per figure of an activity, with the same start of a unique id.
        const parts = (uid) => Object.fromEntries(g.found.filter((f) => f.uid.startsWith(uid) && f.uid !== `${uid}recent`).map((f) => [f.uid.slice(uid.length), f.id]));
        if (slots.length) g.slots = slots.sort((a, b) => (Number(a[1][1]) || 0) - (Number(b[1][1]) || 0)).map(([id, m]) => ({ id, parts: g.platform === "ha_strava" ? parts(m.input.slice(0, -"recent".length)) : {} }));
        continue;
      }
      // Each candidate is a sensor or a sum; the ones the source has, by preference.
      const list = keys
        .map((k) => (Array.isArray(k) ? k : [k]).map((x) => (Array.isArray(x) ? { id: find(x[0]), w: x[1] } : { id: find(x), w: 1 })))
        // A sum with a part missing (a sensor left disabled) would be a wrong figure.
        .filter((l) => l.every((x) => x.id));
      if (list.length) g.roles[role] = list;
    }
    delete g.found;
  }
  return [...groups.values()].filter((g) => g.slots || Object.keys(g.roles).some((r) => r !== "sync"));
};

// The sensors of a role now: the first candidate that has a value, else the first one. Told at each update, not once for
// all: at start-up nothing has a value yet.
const ftNow = (hass, list) => list.find((l) => l.every((x) => ftKnown(hass.states[x.id]))) ?? list[0];

const FT_ORDER = Object.keys(FT_SOURCES);

// The sources shown: the devices of the config in their order, else the ones of its entities, else the best known one that has
// something to show. The first that has a role gives it; `entities` wins over all.
export const ftPick = (hass, groups, config) => {
  const wanted = [config.devices ?? []].flat().filter(Boolean);
  const own = Object.fromEntries(
    Object.entries(config.entities || {})
      .filter(([role, v]) => FT_ROLES.includes(role) && v)
      .map(([role, v]) => [role, [v].flat().map((x) => (typeof x === "string" ? { id: x, w: 1 } : { id: x.entity, w: Number(x.weight) || 1 }))]),
  );
  let list;
  if (wanted.length) list = wanted.map((d) => groups.find((g) => g.devices.includes(d))).filter(Boolean);
  else if (Object.keys(own).some((role) => !FT_SCALE.has(role))) {
    const ids = new Set(Object.values(own).flat().map((x) => x.id));
    const devices = new Set([...ids].map((id) => hass.entities?.[id]?.device_id).filter(Boolean));
    list = groups.filter((g) => g.devices.some((d) => devices.has(d)));
  } else {
    const known = (g) => [...(g.slots ?? []), ...Object.values(g.roles).flat(2)].some((x) => ftKnown(hass.states[x.id]));
    const sorted = [...groups].sort((a, b) => FT_ORDER.indexOf(a.platform) - FT_ORDER.indexOf(b.platform));
    list = [sorted.find(known) ?? sorted[0]].filter(Boolean);
  }
  list = [...new Set(list)];
  if (!list.length && !Object.keys(own).length) return null;
  const roles = {};
  const from = {};
  const native = {};
  for (const g of list)
    for (const [role, all] of Object.entries(g.roles)) {
      const ids = ftNow(hass, all);
      if (!roles[role] || (!roles[role].some((x) => ftKnown(hass.states[x.id])) && ids.some((x) => ftKnown(hass.states[x.id])))) {
        roles[role] = ids;
        from[role] = g.platform;
      }
    }
  for (const [role, ids] of Object.entries(own)) {
    roles[role] = ids;
    from[role] = hass.entities?.[ids[0].id]?.platform ?? "";
    // What the sensor is for its own integration: a readiness given as the score stays a readiness.
    native[role] = groups.flatMap((g) => Object.entries(g.roles)).find(([, all]) => all.some((l) => l.length === 1 && l[0].id === ids[0].id))?.[0] ?? "";
  }
  const main = roles.score ?? roles.steps ?? roles.sleep;
  const dev = hass.devices?.[(main && hass.entities?.[main[0].id]?.device_id) || list[0]?.devices[0]];
  return { roles, from, native, slots: list.find((g) => g.slots)?.slots ?? null, groups: list, name: list[0]?.platform === "ha_strava" ? FT_SOURCES.ha_strava.name : dev?.name_by_user || dev?.name || "" };
};

// ── Days ─────────────────────────────────────────────────────────────────────
// The total of each day out of the recorder's daily rows: what a counter gained, else its last or highest value.
export const ftDays = (rows, tz) => {
  const out = new Map();
  for (const r of rows || []) {
    // Noon tells the day: the server's midnight can be the evening before in the browser's zone.
    const t = rcDayStart((typeof r.start === "number" ? r.start : Date.parse(r.start)) + FT_DAY / 2, tz);
    const v = r.change != null && r.change >= 0 ? r.change : (r.max ?? r.state ?? r.mean);
    if (v != null && Number.isFinite(Number(v))) out.set(t, Number(v));
  }
  return out;
};

// The last value of each day, for a figure that is replaced once a day (a night, a resting heart rate).
export const ftLasts = (rows, tz) => {
  const out = new Map();
  for (const r of rows || []) {
    const v = r.mean ?? r.state;
    if (v != null) out.set(rcDayStart((typeof r.start === "number" ? r.start : Date.parse(r.start)) + 1000, tz), Number(v));
  }
  return out;
};

// The weigh-ins of a period out of its days: the first value, then each change. A scale is not used every day, and its
// sensor keeps the last weight meanwhile: the days that only repeat it are not weigh-ins.
export const ftWeighIns = (rows) => rows.filter(([, v], i) => !i || Math.abs(v - rows[i - 1][1]) > 1e-6);

// The first day of the week of `now`: the profile's, else Monday (the week the trackers count over).
export const ftWeekStart = (now, tz, first) => {
  const { y, mo, d } = rcParts(now, tz);
  const at = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].indexOf(first);
  const from = at < 0 ? 1 : at;
  return rcDayStart(now, tz, -((new Date(Date.UTC(y, mo, d)).getUTCDay() - from + 7) % 7));
};

// ── Activities ───────────────────────────────────────────────────────────────
// The sport of an activity in any integration's words: its kind (the text), its icon, and what its pace is told in.
const FT_SPORTS = [
  [/swim/, "swim", "mdi:swim", "swim"],
  [/run|jog|treadmill/, "run", "mdi:run", "pace"],
  [/hik|trek|mountaineer/, "hike", "mdi:hiking", "pace"],
  [/walk/, "walk", "mdi:walk", "pace"],
  [/cycl|bik|ride|spinning/, "ride", "mdi:bike", "speed"],
  [/row|kayak|canoe|paddl/, "row", "mdi:rowing", "speed"],
  [/ski|snow/, "ski", "mdi:ski", "speed"],
  [/yoga|pilates|stretch|meditat|flexib|breath/, "yoga", "mdi:yoga", ""],
  [/strength|weight|gym|hiit|cardio|fitness|bootcamp|cross|training/, "strength", "mdi:dumbbell", ""],
];
export const ftSport = (type) => {
  const s = String(type ?? "").toLowerCase();
  const hit = FT_SPORTS.find(([re]) => re.test(s));
  return hit ? { kind: hit[1], icon: hit[2], rate: hit[3] } : { kind: "workout", icon: "mdi:heart-pulse", rate: "" };
};

const ftN = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
// A duration in seconds: a number, or « PT44M17S ».
const ftSeconds = (v) => {
  const m = /^PT(?:([\d.]+)H)?(?:([\d.]+)M)?(?:([\d.]+)S)?$/.exec(String(v ?? ""));
  return m ? (Number(m[1]) || 0) * 3600 + (Number(m[2]) || 0) * 60 + (Number(m[3]) || 0) : ftN(v);
};
const ftZones = (list) => (list.some((z) => z > 0) ? list.map((z) => z ?? 0) : null);

// One activity: seconds, meters, bpm; `effect` out of 5; `zones` the time in each of the five heart rate zones.
const ftActivity = (a) => ({ name: "", type: "", start: null, seconds: null, meters: null, hr: null, climb: null, effect: null, sets: null, reps: null, zones: null, ...a });

const ftGarmin = (a) =>
  ftActivity({
    name: a.activityName ?? "",
    type: a.activityType?.typeKey ?? a.activityType,
    start: ftTime(a.startTime ?? a.startTimeGMT),
    seconds: ftN(a.movingDuration) || ftN(a.duration),
    meters: ftN(a.distance),
    hr: ftN(a.averageHR),
    climb: ftN(a.elevationGain),
    effect: ftN(a.aerobicTrainingEffect),
    sets: ftN(a.totalSets),
    reps: ftN(a.totalReps),
    zones: ftZones([1, 2, 3, 4, 5].map((i) => ftN(a[`hrTimeInZone_${i}`]))),
  });

// The latest activities, the newest first, out of whatever the source has: a list in an attribute, a sensor per
// activity, or the last one's sensors.
export const ftActivities = (hass, pick) => {
  const st = (role) => hass.states[pick.roles[role]?.[0]?.id];
  const known = (role) => (ftKnown(st(role)) ? st(role) : null);
  const at = (role) => known(role)?.attributes ?? {};
  const zones = () => ftZones([1, 2, 3, 4, 5].map((i) => ftValue(st(`act_z${i}`), "minutes")));
  const byDate = (list) => list.sort((a, b) => (b.start ?? 0) - (a.start ?? 0));
  const list = at("list");
  if (Array.isArray(list.last_activities) && list.last_activities.length) return byDate(list.last_activities.map(ftGarmin));
  if (Array.isArray(list.exercises) && list.exercises.length)
    return byDate(list.exercises.map((x) => ftActivity({ type: x.detailed_sport_info || x.sport, start: ftTime(x.start_time), seconds: ftSeconds(x.duration), meters: ftN(x.distance), hr: ftN(x.heart_rate?.average) })));
  if (Array.isArray(list.workouts) && list.workouts.length) {
    const all = byDate(list.workouts.map((x) => ftActivity({ type: x.activity, start: ftTime(x.start), seconds: x.duration_min == null ? null : x.duration_min * 60, meters: x.distance_km == null ? null : x.distance_km * 1000, hr: ftN(x.avg_hr), effect: ftN(x.pte) })));
    Object.assign(all[0], { climb: ftValue(st("act_climb"), "meters"), zones: zones() });
    return all;
  }
  if (pick.slots)
    return pick.slots
      .filter(({ id }) => ftKnown(hass.states[id]))
      .map(({ id, parts }) => {
        const s = hass.states[id];
        const a = s.attributes;
        // HealthSync: the sport as the state, the figures as attributes.
        if (a.started_at) return ftActivity({ type: s.state, start: ftTime(a.started_at), seconds: a.duration_min == null ? null : a.duration_min * 60, meters: ftN(a.distance_m) });
        // Strava: the title as the state, the figures in sensors of their own.
        const sib = (key) => hass.states[parts[key]];
        return ftActivity({ name: s.state, type: a.sport_type, start: ftTime(sib("date")?.state), seconds: (ftValue(sib("moving_time"), "minutes") ?? 0) * 60 || null, meters: ftValue(sib("distance"), "meters"), hr: ftValue(sib("average_heartrate")), climb: ftValue(sib("elevation_gain"), "meters"), route: a.polyline || null });
      });
  const last = known("last");
  if (last) {
    const a = last.attributes;
    if (a.activityId || a.activityType) return [ftGarmin({ activityName: last.state, ...a })];
    // A timestamp (Polar) or the sport (Zepp, WHOOP) as the state.
    const start = ftTime(a.start_time ?? a.start) ?? ftTime(last.state);
    const end = ftTime(a.end);
    const minutes = ftN(a.duration_minutes);
    return [ftActivity({ type: a.detailed_sport_info || a.sport || a.sport_name || last.state, start, seconds: minutes != null ? minutes * 60 : end && start ? (end - start) / 1000 : ftSeconds(a.duration), meters: ftValue(st("act_distance"), "meters") ?? ftN(a.distance), hr: ftValue(st("act_hr")) ?? ftN(a.heart_rate?.average), climb: ftValue(st("act_climb"), "meters"), zones: zones() })];
  }
  const minutes = ftValue(st("act_duration"), "minutes");
  // Peloton: the class and the sport on the workout's binary sensor.
  const about = at("about");
  if (!known("act_type") && !known("act_name") && !minutes) return [];
  return [ftActivity({ name: known("act_name")?.state ?? about.ride_title ?? "", type: known("act_type")?.state ?? about.workout_type ?? "", start: ftTime(known("act_start")?.state), seconds: minutes == null ? null : minutes * 60, meters: ftValue(st("act_distance"), "meters"), hr: ftValue(st("act_hr")), climb: ftValue(st("act_climb"), "meters") })];
};

// ── Route ────────────────────────────────────────────────────────────────────
// An encoded polyline (Strava) as [lat, lon] pairs.
export const ftDecode = (text) => {
  const out = [];
  let i = 0;
  let lat = 0;
  let lon = 0;
  const next = () => {
    let shift = 0;
    let value = 0;
    let b;
    do {
      b = text.charCodeAt(i++) - 63;
      value |= (b & 31) << shift;
      shift += 5;
    } while (b >= 32 && i < text.length);
    return value & 1 ? ~(value >> 1) : value >> 1;
  };
  while (i < text.length) {
    lat += next();
    lon += next();
    out.push([lat / 1e5, lon / 1e5]);
  }
  return out;
};

// The outline of a route in a box, without a map nor a coordinate; empty for less than two points.
export const ftRoute = (points, w, h, pad = 6) => {
  const list = (points || []).filter((p) => p.every(Number.isFinite));
  if (list.length < 2) return "";
  const k = Math.cos((list[0][0] * Math.PI) / 180);
  const xs = list.map((p) => p[1] * k);
  const ys = list.map((p) => -p[0]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const sx = Math.max(...xs) - x0;
  const sy = Math.max(...ys) - y0;
  const s = Math.min((w - 2 * pad) / (sx || 1e-9), (h - 2 * pad) / (sy || 1e-9));
  const step = Math.max(1, Math.floor(list.length / 160));
  return list
    .map((_, i) => i)
    .filter((i) => i % step === 0 || i === list.length - 1)
    .map((i, n) => `${n ? "L" : "M"}${((w - sx * s) / 2 + (xs[i] - x0) * s).toFixed(1)} ${((h - sy * s) / 2 + (ys[i] - y0) * s).toFixed(1)}`)
    .join("");
};
