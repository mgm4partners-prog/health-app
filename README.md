# FitFuel 💪

A fitness & nutrition tracker that runs in your browser. Plain HTML, CSS and JavaScript,
with **no dependencies, no build step and no `node_modules`**.

## Features

- **Dashboard**: calories, macros, water, today's workout, weight trend, activity heatmap
- **Workouts**: live logger with rest timer, PR detection, templates, history and volume charts
- **Exercise library**: 300+ exercises with instructions, filters and personal history
- **Programs**: ready-made training plans with a weekly schedule and progress tracking
- **Nutrition diary**: food search, meals, quick add, macro targets, trends
- **Food database**: 450+ foods plus your own custom foods
- **Recipes & meal planner**: scaled ingredients, weekly plans, shopping list
- **Hydration**: daily water tracking with streaks
- **Progress**: weight and body measurements, strength progress, goals, achievements
- **Tools**: BMI/BMR/TDEE/macro/1RM/body-fat/pace/plate calculators, interval timer
- **Settings**: metric/imperial units, dark mode, JSON export and import, demo data

## Run it

Open `index.html` in a modern browser. That's it.

You can also serve the folder with any static file server, for example:

```sh
python -m http.server 8080
```

## Privacy

Your data is stored only in this browser's `localStorage`. Nothing is sent to a server.
Use **Settings → Export** to back up your data.

## Project layout

```
index.html          app shell
css/                base tokens, shared components, page styles
js/core/            utils, store, ui, charts, calc, router
js/data/            exercises, programs, foods, recipes
js/pages/           one file per feature area
js/app.js           boot, navigation, theme, shortcuts
docs/               architecture notes
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the internal APIs.

## Disclaimer

FitFuel gives general fitness information. It is not medical advice.
