# ha-fitness-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-fitness-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-fitness-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-fitness-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-fitness-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-fitness-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-fitness-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-fitness-card)](https://github.com/juju35/ha-fitness-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-fitness-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/icon.svg" alt="Fitness Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-fitness-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://www.garmin.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/garmin-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/garmin.png" alt="Garmin" height="48"></picture></a>&nbsp;&nbsp;
  <a href="https://www.home-assistant.io/integrations/google_health/"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/google_health.png" alt="Google Health" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.withings.com"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/withings.png" alt="Withings" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.home-assistant.io/integrations/mobile_app/"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/home_assistant.png" alt="Home Assistant Companion app" height="48"></a>&nbsp;&nbsp;
  <a href="https://ouraring.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/oura-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/oura.png" alt="Oura" height="48"></picture></a>&nbsp;&nbsp;
  <a href="https://www.whoop.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/whoop-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/whoop.png" alt="WHOOP" height="48"></picture></a>&nbsp;&nbsp;
  <a href="https://www.suunto.com"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/suunto.png" alt="Suunto" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.polar.com"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/polar.png" alt="Polar" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.ultrahuman.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/ultrahuman-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/ultrahuman.png" alt="Ultrahuman" height="48"></picture></a>&nbsp;&nbsp;
  <a href="https://www.zepp.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/zepp-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/zepp.png" alt="Zepp" height="48"></picture></a>&nbsp;&nbsp;
  <a href="https://intervals.icu"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/intervals_icu.png" alt="Intervals.icu" height="48"></a>&nbsp;&nbsp;
  <a href="https://github.com/mannotfood/healthsync"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/healthsync.png" alt="HealthSync" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.strava.com"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/strava.png" alt="Strava" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.onepeloton.com"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/peloton.png" alt="Peloton" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.zwift.com"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/zwift.png" alt="Zwift" height="48"></a>
</p>

An illustrated Lovelace card for **your fitness**: the energy you have left, the day's steps, the week's intensity and the last night in one dial, then the measures, the latest activities and the week, from any watch, ring, band or phone.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-fitness-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Fitness](#screenshots) | `custom:fitness-card` | The energy, readiness or recovery score in the middle of three rings (steps, intensity, sleep) against their goals, the day's curve, the measures, the latest activities and the steps of the week. |
| [Fitness mini](#fitness-mini) | `custom:fitness-mini-card` | The header, its gauge showing the score and the steps, with a zoom to the full card. |

| A watch | A phone, without a score |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-watch.png" alt="A watch" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-phone.png" alt="A phone" width="400"> |

## Features

- **One dial**: the score of the day in the middle, and a ring each for the **steps**, the **intensity minutes** and the **sleep**, against your goals; what the tracker does not measure has no ring. Beyond a goal, a **second lap** starts
- **Your energy over the day**, folded: its curve over 24 hours, with the **night and the activities** marked on it; for a score given once a day, its last two weeks
- **Why this readiness**, folded: its parts (sleep, recovery, HRV, load, stress), the weakest one in the summary (Garmin)
- **The usual range of the HRV** under its figure, with the average of the week in it, as Garmin tells the status
- **The measures** the tracker has: resting heart rate, VO₂ max, HRV, calories, distance and floors, stress, recovery time, strain, training load; **choose them and their order**
- **The latest activities**: a tap opens the last five, the last one with its pace, heart rate, climb, training effect, sets and reps, and **time in each heart rate zone**, with their share; the workout planned today when there is one
- **The week of each ring**: tap the steps, the intensity or the sleep for its last seven days, the days on goal and **in a row**, and the average against the week before
- **30 days of a measure**: tap the resting heart rate, the HRV, the VO₂ max or the stress for its trend
- **Weight and body fat**: the change over 30 days, the last weigh-in, and a curve over 30 days to a year, with your goal; tapped, or always shown
- **Status**: from rest to at your best, on the levels of the brand; high or low energy, goal reached, not synced
- **Illustrated header**: a **runner on a mountain trail**, by day or by night, whose shirt takes the colour of the status
- **No set-up**: 15 integrations recognised, whatever the language of the entities; **mix several devices** (the watch for the sleep, the phone for the steps)
- **Mini card**: the header and its gauge; the zoom button opens the full card in place
- Metric or imperial units, visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

The card shows what each of these integrations gives, and leaves out the rest. Another one works too, its sensors listed in [`entities`](#entities).

| | Integration | What the cards show |
|:---:|---|---|
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/garmin-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/garmin.png" alt="Garmin" height="16"></picture> | [Garmin](https://github.com/cyberjunky/home-assistant-garmin_connect) (custom) | Body Battery and its curve, readiness, steps, weekly intensity, sleep, all the measures, weight and body fat, the latest activities with their zones, the workout planned |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/google_health.png" alt="Google Health" height="16"> | [Google Health](https://www.home-assistant.io/integrations/google_health/) (built in) | Fitbit, Pixel Watch and others: steps, active zone minutes, sleep, resting heart rate, HRV, calories, distance, floors, weight, body fat |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/withings.png" alt="Withings" height="16"> | [Withings](https://www.home-assistant.io/integrations/withings/) (built in) | Steps, sleep and its score, calories, distance, weight and its goal, body fat, the last workout; intensity once its *moderate* and *intense* duration sensors are enabled |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/home_assistant.png" alt="Home Assistant Companion app" height="16"> | [Home Assistant Companion app](https://www.home-assistant.io/integrations/mobile_app/) (built in) | Apple Health and Android's Health Connect: steps, exercise minutes, sleep, heart rate, HRV, VO₂ max, calories, stand hours; weight and body fat from Health Connect |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/oura-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/oura.png" alt="Oura" height="16"></picture> | [Oura](https://github.com/louispires/Oura-Home-Assistant-Integration) (custom) | Readiness and its trend, steps, intensity, sleep, HRV, calories, the last workout |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/whoop-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/whoop.png" alt="WHOOP" height="16"></picture> | [WHOOP](https://github.com/prankstr/hassio-whoop) (custom) | Recovery and its trend, day strain, HRV, resting heart rate; with the sensors that WHOOP leaves disabled: sleep against the sleep needed (the stages and the *Sleep Needed* sensors), calories, the last workout (*Workout Overview*) and its zones, the weight |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/suunto.png" alt="Suunto" height="16"> | [Suunto](https://github.com/MichalZaniewicz/ha-suunto) (custom) | Readiness, steps, sleep, recovery time, HRV, VO₂ max, the latest workouts |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/polar.png" alt="Polar" height="16"> | [Polar](https://github.com/Aohzan/hass-polar) (custom) | Steps, sleep and its score, cardio load, HRV, calories, weight, the latest exercises |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/ultrahuman-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/ultrahuman.png" alt="Ultrahuman" height="16"></picture> | [Ultrahuman](https://github.com/anant-j/Ultrahuman) (custom) | Recovery and its trend, steps, sleep, HRV, VO₂ max |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/zepp-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/zepp.png" alt="Zepp" height="16"></picture> | [Zepp](https://github.com/davidepalleschi/zepp2hass) (custom) | Amazfit watches: steps, sleep, PAI, calories, distance, the last workout |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/intervals_icu.png" alt="Intervals.icu" height="16"> | [Intervals.icu](https://github.com/jelmer/homeassistant-intervalsicu) (custom) | Readiness, form, steps, sleep, HRV, weight, the last activity |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/healthsync.png" alt="HealthSync" height="16"> | [HealthSync](https://github.com/mannotfood/healthsync) (custom) | Apple Health: steps, exercise minutes, sleep, the measures, weight, body fat, the latest workouts |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/strava.png" alt="Strava" height="16"> | [Strava](https://github.com/craibo/ha_strava) (custom) | The latest activities: distance, time, pace or speed, heart rate, climb, route |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/peloton.png" alt="Peloton" height="16"> | [Peloton](https://github.com/edwork/homeassistant-peloton-sensor) (custom) | The last workout |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/images/zwift.png" alt="Zwift" height="16"> | [Zwift](https://github.com/snicker/zwift_hass) (custom) | Level, FTP, streak and total distance |

### Sensors worth enabling

Some integrations leave sensors disabled that the card makes good use of. To enable them: **Settings → Devices & services**, the integration, its entities, then the sensor's settings → **Enabled**.

| Integration | Sensors | What they bring |
|---|---|---|
| Garmin | **Yesterday intensity minutes** (recommended), and *Yesterday steps* if you disabled it | A watch that syncs after midnight: the evening before is counted in the week, instead of lost |
| WHOOP | The sleep stages, the four *Sleep Needed* parts, *Workout Overview* and the last workout's figures | The sleep ring and its goal, the last workout and its zones |
| Withings | The *moderate* and *intense* activity durations | The intensity ring |

## Prerequisites

- Home Assistant 2024.8 or later
- One of the integrations above; the week and the weekly intensity come from the long-term statistics of the recorder

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-fitness-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-fitness-card` — Type: **Dashboard**
3. Open **Fitness Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-fitness-card/ha-fitness-card.js`.

### Manual

1. Download `ha-fitness-card.js` and the `ha-fitness-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-fitness-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-fitness-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option not marked *YAML only* is in the visual editor. In YAML:

```yaml
# The first tracker found
type: custom:fitness-card

# The watch first, the phone for what it does not measure
type: custom:fitness-card
title: Alex
devices:
  - 1f0c9d…   # device ids: pick them in the visual editor
  - 77ab21…
steps_goal: 8000

# The measures to show, in order
type: custom:fitness-card
metrics:
  - rhr
  - stress
  - vo2

# Sensors of your own, and nothing else
type: custom:fitness-card
entities:
  steps: sensor.my_steps
  sleep: sensor.my_sleep_duration
  rhr: sensor.my_resting_heart_rate

# The weight of a connected scale beside the watch, its curve always shown
type: custom:fitness-card
entities:
  weight: sensor.scale_weight
  body_fat: sensor.scale_body_fat
weight_goal: 71.5
show_weight: true

# At a glance
type: custom:fitness-mini-card
```

| Option | Type | Default | Description |
|---|---|---|---|
| `devices` | list | the first tracker found | Both: the trackers of one person; the first that has a figure gives it. An activity app that makes a device per activity (Strava) needs only one of them |
| `entities` | map | found | Both, YAML only: a sensor for a [role](#entities), in place of the one found. Without `devices`, the other figures come from the devices of these sensors only (a sensor of the scale alone, `weight`, `weight_goal` or `body_fat`, is added to the tracker found) |
| `title` | string | the device's name | Card title |
| `steps_goal` | number or entity | the tracker's, else `10000` | Both: steps per day. The goals also take an entity (YAML only), like an `input_number` that an automation moves |
| `sleep_goal` | number or entity | the tracker's, else `8` | Both: hours of sleep per night |
| `intensity_goal` | number or entity | the tracker's, else `150` a week (`30` a day for a phone) | Both: intensity minutes |
| `weight_goal` | number or entity | the scale's (Withings) | Both: a line on the curve of the weight, in the unit of its sensor |
| `intensity_period` | string | by tracker | Both, YAML only: `week` or `day`, what the intensity goal counts over |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: the line under the title |
| `show_energy` | boolean | `true` | Both: the curve of the score and the parts of the readiness |
| `show_measures` | boolean | `true` | Both: the measures |
| `show_weight` | boolean | `false` | Both: the curve of the weight always shown, without a tap |
| `metrics` | list | all the tracker gives | Both: the measures to show, in this order: [their names](#entities) |
| `show_activities` | boolean | `true` | Both: the activities, on the curve of the energy too |
| `show_route` | boolean | `false` | Both: the outline of the last activity's route, without a map (Garmin, Strava). It can give away where you live: leave it off on a shared dashboard |
| `show_week` | boolean | `true` | Both: the last seven days of a ring (put away while the activities are open) |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: the rings filling up and the runner's stride. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

### Entities

A role takes a sensor, or a list of sensors to add up; `{ entity: sensor.x, weight: 2 }` counts one twice.

| Roles | What |
|---|---|
| `score`, `readiness`, `status` | The figure in the middle (out of 100), the readiness and the training status |
| `steps`, `intensity`, `sleep` | The three rings; `steps_goal`, `intensity_goal` and `sleep_goal` their goals, `sleep_score` the score of the night |
| `bedtime`, `wake`, `charged`, `drained` | The night behind the curve, and what the day charged and drained |
| `rhr`, `vo2`, `hrv`, `stress`, `calories`, `active`, `distance`, `recovery`, `strain`, `load`, `pai`, `form`, `stand`, `level`, `ftp`, `streak`, `total`, `weight`, `body_fat` | The measures, by the name `metrics` takes. The stress is shown by default on a watch without an HRV, the active calories under the total ones |
| `rhr_avg`, `hrv_status`, `hrv_range` (its `balancedLow` and `balancedUpper` attributes), `hrv_week`, `stress_status`, `floors`, `stand_goal` | The line under a measure |
| `weight_goal` | The goal on the curve of the weight |
| `steps_yesterday`, `intensity_yesterday` | The whole day before, read again after midnight |
| `sync` | The last sync: over 26 hours ago, the status is *Not synced* |

### Status

| Status | When |
|---|---|
| Not synced | The last sync is over 26 hours old |
| Drained, Low energy / Rest, Take it easy | The score, or Garmin's readiness, is low: see the levels below |
| Goal reached | The steps goal is reached |
| Steady, High energy / Ready, In good shape, At your best | The score is good, the words of the readiness first |
| On the move | A tracker without a score, the goal not reached yet |
| No data | The sensors have no value |

| Level from | Red | Amber | Green | Blue | Violet |
|---|---|---|---|---|---|
| Garmin's Body Battery | 0 | 26 | 51 | 76 | |
| Garmin's readiness | 0 | 25 | 50 | 75 | 95 |
| Oura | 0 | 60 | 70 | 85 | |
| WHOOP, Suunto, Ultrahuman, Intervals.icu | 0 | 34 | 67 | | |

## Screenshots

| A watch | Low energy | A watch with fewer sensors |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-watch.png" alt="A watch" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-drained.png" alt="Low energy" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-older.png" alt="A watch with fewer sensors" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-watch-dark.png" alt="A watch, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-drained-dark.png" alt="Low energy, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-older-dark.png" alt="A watch with fewer sensors, dark" width="400"> |

| A phone | A band | Activities only | Narrow |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-phone.png" alt="A phone" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-band.png" alt="A band" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-sport.png" alt="Activities only" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-phone-dark.png" alt="A phone, dark" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-band-dark.png" alt="A band, dark" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-sport-dark.png" alt="Activities only, dark" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-narrow-dark.png" alt="Narrow, dark" width="300"> |

| Energy of the day | Why this readiness | Latest activities, with the route |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-energy.png" alt="Energy of the day" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-readiness.png" alt="Why this readiness" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-activities.png" alt="Latest activities, with the route" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-energy-dark.png" alt="Energy of the day, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-readiness-dark.png" alt="Why this readiness, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-activities-dark.png" alt="Latest activities, with the route, dark" width="400"> |

| The week of a ring | 30 days of a measure |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-sleep-week.png" alt="The week of a ring" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-month.png" alt="30 days of a measure" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-sleep-week-dark.png" alt="The week of a ring, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-month-dark.png" alt="30 days of a measure, dark" width="400"> |

| Weight, over 30 days | Weight always shown, over six months, with a goal |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-weight.png" alt="Weight over 30 days" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-weight-months.png" alt="Weight over six months" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-weight-dark.png" alt="Weight over 30 days, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-weight-months-dark.png" alt="Weight over six months, dark" width="400"> |

### Animations

**The rings** fill up to their values once, when the card comes into view, the second lap after the first. **The runner** runs along the trail (both still with `animations: false`, when nothing was synced, or when the system asks for reduced motion).

| Rings | Runner |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-rings.gif" alt="Rings" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-runner.gif" alt="Runner" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-rings-dark.gif" alt="Rings, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-runner-dark.gif" alt="Runner, dark" width="400"> |

### Fitness mini

| Energy | Low energy | Without a score | Zoomed in |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-mini-watch.png" alt="Energy" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-mini-drained.png" alt="Low energy" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-mini-phone.png" alt="Without a score" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-mini-zoom.png" alt="Zoomed in" width="280"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-mini-watch-dark.png" alt="Energy, dark" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-mini-drained-dark.png" alt="Low energy, dark" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-mini-phone-dark.png" alt="Without a score, dark" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-fitness-card/main/screenshots/fitness-mini-zoom-dark.png" alt="Zoomed in, dark" width="280"> |

## How it works

- **The tracker**: the sensors are recognised by their integration and their translation key or unique id, never by their name. Without `devices`, the card takes the first integration of the table that has a value, one account only: pick the devices when several people share the home
- **The figure in the middle**: Body Battery, readiness or recovery, else the share of the steps goal
- **Intensity**: a vigorous minute counts twice. The week starts on the first day of your profile, Monday by default: the past days come from the statistics, today from the sensor
- **Pace** for a run, a walk or a hike, per 100 m for a swim, speed for a ride
- **A tap** on a ring opens its week, a second one its details; a tap on a measure opens its 30 days, or its details when the recorder keeps no statistics of it. A tap elsewhere puts them away
- **Weight**: in the unit of its sensor (kg, lb, st). The curve goes from one change of value to the next, since a scale is not used every day, on a scale that fits the values. Its goal is a line when it is close enough not to flatten the curve, a text under it otherwise. The day of the last weigh-in is the sensor's when it tells it (Garmin), else the day of the last change. The history comes from the long-term statistics
- **Days in a row**: against today's goal, over the last 60 days at most; the day under way counts once its goal is reached
- **A night** is the last value of its day: before the sync of the morning, the sensor still has the night before
- **A sync after midnight**: Garmin's *Yesterday* sensors complete the day before in the week, the weekly intensity and the days in a row; without them, what was done after the last sync of a day is lost
- **Requests**: 60 days of daily statistics and 15 days of hourly ones for the sleep, 30 days for the weight (`recorder/statistics_during_period`) and, for a score that moves through the day, 24 hours of history (`history/history_during_period`), at first and every 10 minutes
- The card shows what the trackers record; it gives no medical advice

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-fitness-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock home into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/fitness-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-fitness-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-fitness-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-fitness-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
