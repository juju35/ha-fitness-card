# Changelog

## 1.2.1 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.2.0 - 2026-12-28

### Features
- **Weight and body fat**, from Garmin, Withings, Google Health, Health Connect, WHOOP (weight), Polar (weight), Intervals.icu (weight), HealthSync, or any scale listed in `entities`: the change over 30 days and the last weigh-in (#11).
- **Curve of the weight and the body fat** on a tap: 30 days, 2 months, 6 months or a year, from one weigh-in to the next, on a scale that fits the values (#11).
- `show_weight` keeps the curve of the weight open; `weight_goal` draws a goal on it (#11).

## 1.1.4 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- On the mini card, the status pill is placed with the zoom button counted in: it no longer changes place after a drawing.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.1.3 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.1.2 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.1.1 - 2026-12-23

### Fixes
- A watch synced **after midnight** no longer loses the evening before: Garmin's *Yesterday* sensors complete the week, the weekly intensity and the days in a row. *Yesterday intensity minutes* is disabled by default: enable it.
- A readiness given as `entities: score` is shown as a readiness, on its own levels, instead of an energy.

## 1.1.0 - 2026-12-23

### Features
- **Choose the measures** and their order with `metrics`, in the visual editor too.
- **Stress**: Garmin's average of the day and its level, shown by default on a watch without an HRV.
- **Sets and reps** of a strength workout in the latest activities.
- **The week of each ring**: tap the steps, the intensity or the sleep. With the **days in a row** at the goal and the average against the week before.
- **The activities on the energy curve**, next to the night.
- **Why this readiness**: the parts of Garmin's score, the weakest one first in the summary; and the **usual range of the HRV** under its figure.
- **The levels of the brands**: high and at its best on top of good, on Garmin's and Oura's own thresholds. Under 51, a Body Battery now reads as low.
- The share of each heart rate zone is written under the bar.
- **30 days of a measure**: tap the resting heart rate, the HRV, the VO₂ max, the stress…
- The rings **fill up to their values** when the card comes into view, with a **second lap** beyond the goal.
- `steps_goal`, `sleep_goal` and `intensity_goal` take an **entity** too, like an `input_number`.

### Fixes
- The steps goal reached is told under the title when the status shows the energy.
- The intensity goal is read from the intensity sensor when it has no sensor of its own.
- An account with several devices (the watch, the account, the gear) is one source: nothing is lost between them.
- Before the first sync of the day, yesterday's steps and intensity are no longer shown as today's, nor counted twice in the week.
- A sum with a part missing (a sleep stage left disabled, WHOOP, Withings, Apple Health) is no longer shown as a total.

## 1.0.0 - 2026-12-23

### Features
- **Fitness Card** (`custom:fitness-card`): the day's energy, readiness or recovery in the middle of three rings, the **steps**, the **intensity minutes** and the **sleep** against their goals.
- **The score over the day**, folded: its curve over 24 hours with the night behind, or the last two weeks of a score given once a day.
- **The measures** (resting heart rate, VO₂ max, HRV, calories, distance, recovery…), the **latest activities** with their pace and heart rate zones, and the **steps of the week**.
- **15 integrations** recognised without set-up: Garmin Connect, Google Health, Withings, Apple Health and Health Connect through the Home Assistant app, Oura, WHOOP, Suunto, Polar, Ultrahuman, Zepp, Intervals.icu, HealthSync, Strava, Peloton and Zwift; several devices can be mixed on one card.
- **Illustrated header**: a runner on a mountain trail, by day or by night, whose shirt takes the colour of the status.
- **Fitness Mini Card** (`custom:fitness-mini-card`): the header and its gauge, with a zoom to the full card.
- Metric and imperial units, visual editor for both cards, light and dark themes, 22 languages.
