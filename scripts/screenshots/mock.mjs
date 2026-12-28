// The mock trackers of the screenshots, animations and tests: a scene per kind of source (a watch with an energy score,
// a band with a morning recovery, a phone without a score, an app that only knows the activities), the recorder's daily
// totals and the day's curve. The clock is fixed, so that a capture only changes when the card does.
export const SCENE_NAMES = ["watch", "drained", "older", "band", "phone", "sport", "scale"];

const NOW = new Date(2026, 11, 22, 17, 30).getTime();
const at = (d, h) => new Date(2026, 11, d, Math.floor(h), Math.round((h % 1) * 60)).getTime();
const iso = (d, h) => new Date(at(d, h)).toISOString();
const local = (d, h) => `2026-12-${d} ${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}:00`;

export const pageScript = () => `(() => {
  const R = Date;
  const clock = { now: ${NOW} };
  window.__clock = clock;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [clock.now])); }
    static now() { return clock.now; }
  };
  window.__ws = async function (msg) {
    const d = this.__ws;
    if (msg.type === "config/entity_registry/list") return d.registry;
    if (msg.type === "recorder/statistics_during_period") return Object.fromEntries(msg.statistic_ids.map((id) => [id, (d.stats[id] || []).filter((r) => !/_(weight|body_fat)$/.test(id) || r.start >= Date.parse(msg.start_time))]));
    if (msg.type === "history/history_during_period") return Object.fromEntries(msg.entity_ids.map((id) => [id, d.history[id] || []]));
    return null;
  };
})();`;

// The hours slept of the 14 nights before the last one, and a resting heart rate slowly going down over a month.
const NIGHTS = [6.9, 7.4, 7.1, 6.6, 7.8, 8.2, 7.0, 7.3, 6.8, 7.6, 8.1, 8.4, 7.2, 6.7];
const HEART = Array.from({ length: 29 }, (_, i) => 56 - i * 0.12 + 1.3 * Math.sin(i * 1.3));
// The steps and the intensity minutes of the 13 days before today (Monday was yesterday).
const EARLIER = Array.from({ length: 20 }, (_, i) => Math.round(7600 + 2300 * Math.sin(i * 1.7)));
const STEPS = [...EARLIER, 7210, 9840, 11200, 6480, 8900, 12300, 5100, 6900, 10450, 7600, 10980, 5300, 8100];
const MINUTES = [20, 34, 0, 41, 12, 55, 0, 22, 48, 10, 62, 0, 58];

// A year of weigh-ins, every two to seven days, the last one the day before yesterday: `[days ago, kg]`.
const WEIGHINS = [];
for (let ago = 364, i = 0; ago >= 2; ago -= 2 + ((i * 5) % 6), i++) WEIGHINS.push([ago, 75.6 - 3 * (1 - ago / 364) + 0.45 * Math.sin(i * 1.9) + 0.35 * Math.sin(i / 7)]);
WEIGHINS.push([2, 72.4]);

const ACTIVITIES = [
  { activityId: 1, activityName: "Evening swim", activityType: "lap_swimming", startTime: local(18, 19), duration: 2460, distance: 1500, averageHR: 128 },
  { activityId: 2, activityName: "Long ride", activityType: "road_biking", startTime: local(19, 10.5), duration: 5820, distance: 42300, averageHR: 136, elevationGain: 410 },
  { activityId: 3, activityName: "Strength", activityType: "strength_training", startTime: local(21, 18.5), duration: 2700, averageHR: 112, totalSets: 18, totalReps: 180 },
  { activityId: 4, activityName: "Morning trail run", activityType: "trail_running", startTime: local(22, 7.6), duration: 2657, distance: 8200, averageHR: 148, elevationGain: 164, aerobicTrainingEffect: 3.4, hrTimeInZone_1: 180, hrTimeInZone_2: 720, hrTimeInZone_3: 1080, hrTimeInZone_4: 560, hrTimeInZone_5: 117 },
];

// A day of energy: down in the evening, charged by the night, spent by the run and the day.
const curve = (end) => [[21, 17.5, 38], [21, 20, 27], [21, 22.8, 19], [22, 1, 37], [22, 4, 68], [22, 6.7, 88], [22, 7.6, 84], [22, 8.4, 66], [22, 11, 61], [22, 14, end + (61 - end) / 2], [22, 17, end]].map(([d, h, v]) => ({ s: String(v), lu: at(d, h) / 1000 }));

const SCENES = {
  watch: ({ put, series }, { energy = 55, ready = 74, steps = 7860, status = "productive" } = {}) => {
    const g = (key, state, unit, attributes) => put("garmin_connect", "Watch", key, state, unit, attributes);
    g("body_battery_most_recent", energy, "%");
    series.history["sensor.watch_body_battery_most_recent"] = curve(energy);
    g("body_battery_charged", 69, "%");
    g("body_battery_drained", 52, "%");
    g("training_readiness", ready, "%", { sleepScoreFactorPercent: 82, recoveryTimeFactorPercent: ready < 50 ? 21 : 68, hrvFactorPercent: 91, acwrFactorPercent: ready < 50 ? 34 : 47, sleepHistoryFactorPercent: 74, stressHistoryFactorPercent: 80 });
    g("training_status", status);
    g("recovery_time", 14, "h");
    g("total_steps", steps, "steps");
    g("daily_step_goal", 10000, "steps");
    g("total_intensity_minutes", 24, "min");
    g("intensity_goal", 150, "min");
    g("total_sleep_duration", 448, "min");
    g("sleep_need", 480, "min");
    g("sleep_score", 82);
    g("bedtime", iso(21, 22.9));
    g("wake_time", iso(22, 6.7));
    g("resting_heart_rate", 52, "bpm");
    g("last_7_days_avg_resting_heart_rate", 54, "bpm");
    g("vo2_max", 47);
    g("hrv_last_night_avg", 58, "ms");
    g("hrv_weekly_avg", 60, "ms");
    g("hrv_status", "balanced");
    g("hrv_baseline", 44, "ms", { lowUpper: 44, balancedLow: 49, balancedUpper: 66 });
    g("total_calories", 2140, "kcal");
    g("active_calories", 612, "kcal");
    g("total_distance", 6400, "m");
    g("floors_ascended", 12);
    g("last_activity", "Morning trail run", undefined, ACTIVITIES[3]);
    g("last_activities", 4, undefined, { last_activities: ACTIVITIES });
    // A loop, for the route's outline.
    const loop = Array.from({ length: 60 }, (_, i) => {
      const a = (i / 59) * 2 * Math.PI;
      const r = 1 + 0.28 * Math.sin(3 * a) + 0.12 * Math.cos(5 * a);
      return { lat: 45 + 0.008 * r * Math.sin(a), lon: 6 + 0.018 * r * Math.cos(a) };
    });
    g("last_activity_route", "Morning trail run", undefined, { polyline: loop });
    g("last_synced", iso(22, 17.3));
  },
  // The watch and what its account knows of the scale.
  scale: (t) => {
    SCENES.watch(t);
    t.put("garmin_connect", "Watch", "weight", 72.4, "kg", { measurement_time: iso(20, 7.5) });
    t.put("garmin_connect", "Watch", "body_fat", 18.6, "%");
  },
  // A watch without a readiness, an HRV nor a sleep score, its small steps goal reached.
  older: (t) => {
    const missing = /readiness|status|recovery|hrv|sleep_score|sleep_need|floors|route/;
    const put = (platform, device, key, state, ...rest) => t.put(platform, device, key, missing.test(key) ? "unknown" : state, ...rest);
    SCENES.watch({ ...t, put }, { energy: 38, steps: 6420 });
    t.put("garmin_connect", "Watch", "daily_step_goal", 6000, "steps");
    t.put("garmin_connect", "Watch", "avg_stress_level", 31);
    t.put("garmin_connect", "Watch", "stress_qualifier", "balanced");
  },
  drained: (t) => SCENES.watch(t, { energy: 14, ready: 22, steps: 3120, status: "strained" }),
  band: ({ put, series }) => {
    const w = (key, state, unit, attributes) => put("whoop", "Band", `latest_${key}`, state, unit, attributes, true);
    w("recovery_score_recovery_score", 71, "%");
    series.stats["sensor.band_latest_recovery_score_recovery_score"] = [58, 64, 41, 77, 82, 69, 30, 45, 61, 73, 88, 66, 52];
    w("recovery_score_hrv_rmssd_milli", 63.4, "ms");
    w("recovery_score_resting_heart_rate", 49, "bpm");
    w("cycle_score_strain", 12.6);
    w("cycle_score_kilojoule", 9870, "kJ");
    w("sleep_score_sleep_performance_percentage", 88, "%");
    for (const [stage, h] of [["light_sleep", 3.7], ["slow_wave_sleep", 1.6], ["rem_sleep", 1.9]]) w(`sleep_score_stage_summary_total_${stage}_time_milli`, h * 36e5, "ms");
    for (const [part, h] of [["baseline", 7.75], ["need_from_sleep_debt", 0.4], ["need_from_recent_strain", 0.3], ["need_from_recent_nap", -0.45]]) w(`sleep_score_sleep_needed_${part}_milli`, h * 36e5, "ms");
    put("whoop", "Band", "whoop_workout_overview", "cycling", undefined, { sport_name: "cycling", start: iso(22, 12.2), end: iso(22, 13.4) }, true);
    w("workout_score_distance_meter", 31200, "m");
    w("workout_score_average_heart_rate", 141, "bpm");
    for (const [i, zone] of ["one", "two", "three", "four", "five"].entries()) w(`workout_score_zone_durations_zone_${zone}_milli`, [9, 21, 24, 14, 4][i] * 6e4, "ms");
  },
  phone: ({ put }) => {
    const p = (key, state, unit) => put("mobile_app", "Phone", `health_${key}`, state, unit, undefined, true);
    p("steps", 10640, "steps");
    p("apple_exercise_time", 26, "min");
    p("apple_exercise_time_goal", 30, "min");
    p("sleep_duration", 7.2, "h");
    p("resting_heart_rate", 57, "bpm");
    p("vo2_max", 43.2);
    p("heart_rate_variability", 48, "ms");
    p("active_energy_burned", 498, "kcal");
    p("basal_energy_burned", 1430, "kcal");
    p("distance_walking_running", 8.1, "km");
    p("flights_climbed", 7);
    p("apple_stand_hours", 9, "h");
    p("apple_stand_hours_goal", 12, "h");
  },
  sport: ({ put }) => {
    const rides = [["Lunch run", "Run", [22, 12.3], 9.4, 2890, 96, 149], ["Hill repeats", "Run", [20, 9], 11.2, 3720, 285, 156], ["Commute", "Ride", [18, 8], 14.6, 2410, 72, 124]];
    for (const [i, [title, sport, [d, h], km, sec, climb, hr]] of rides.entries()) {
      const s = (type, state, unit, attributes) => put("ha_strava", `Activity ${i + 1}`, `strava_7_recent_${i ? `${i + 1}_` : ""}${type}`, state, unit, attributes, true);
      s("recent", title, undefined, { sport_type: sport });
      s("date", iso(d, h));
      s("distance", km, "km");
      s("moving_time", sec, "s");
      s("elevation_gain", climb, "m");
      s("average_heartrate", hr, "bpm");
    }
  },
};

export const setup = (s) => {
  const states = {};
  const entities = {};
  const devices = {};
  const registry = [];
  const series = { stats: {}, history: {} };
  // `uid`: an integration without translation keys, told by its unique ids.
  const put = (platform, device, key, state, unit, attributes, uid = false) => {
    const dev = device.toLowerCase().replace(/ /g, "_");
    const id = `sensor.${dev}_${key.toLowerCase()}`;
    const when = new Date(NOW - 12e5).toISOString();
    states[id] = { entity_id: id, state: String(state), attributes: { friendly_name: `${device} ${key}`, unit_of_measurement: unit, ...attributes }, last_changed: when, last_updated: when };
    entities[id] = { entity_id: id, device_id: dev, platform, ...(uid ? {} : { translation_key: key }) };
    devices[dev] = { id: dev, name: device, primary_config_entry: platform };
    registry.push({ entity_id: id, platform, device_id: dev, config_entry_id: platform, unique_id: uid ? `abc_${key}` : `abc-${registry.length}` });
  };
  SCENES[s.scene]({ put, series });
  const days = (list) => list.map((v, i) => ({ start: new Date(2026, 11, 22 - list.length + i).getTime(), change: v, max: v, mean: v }));
  const stats = Object.fromEntries(Object.entries(series.stats).map(([id, list]) => [id, days(list)]));
  for (const id of Object.keys(states)) {
    if (/_(total|health)_steps$/.test(id)) stats[id] = days(STEPS);
    if (/sleep_duration$/.test(id)) {
      const unit = states[id].attributes.unit_of_measurement === "h" ? 1 : 60;
      // The night before until the sync of the morning.
      stats[id] = NIGHTS.flatMap((v, i) => [[1, NIGHTS[i - 1] ?? v], [23, v]].map(([h, x]) => ({ start: new Date(2026, 11, 8 + i, h).getTime(), mean: x * unit })));
    }
    // The sensor keeps a weigh-in until the next one.
    if (/_(weight|body_fat)$/.test(id)) {
      const k = id.endsWith("weight") ? 1 : 0.257;
      stats[id] = Array.from({ length: 364 }, (_, i) => ({ start: new Date(2026, 11, 22 - 364 + i, 23).getTime(), mean: Number((WEIGHINS.findLast(([ago]) => ago >= 364 - i)[1] * k).toFixed(1)) }));
    }
    if (/_resting_heart_rate$/.test(id)) stats[id] = days(HEART);
    if (/intensity_minutes$|exercise_time$/.test(id)) stats[id] = days(MINUTES);
  }
  return {
    hass: { language: "en", locale: { language: "en", time_format: "24" }, config: { unit_system: { length: "km" } }, entities, devices, states, __ws: { stats, history: series.history, registry, now: NOW } },
    config: { ...s.config },
    open: s.open,
  };
};
