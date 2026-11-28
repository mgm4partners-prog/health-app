# FitFuel — Architecture

FitFuel is a fitness & nutrition web app written in plain HTML, CSS and JavaScript.
There is **no build step and no dependencies**: open `index.html` in a browser (or serve the
folder with any static server) and it runs. All user data is stored locally in the browser
(`localStorage`). No data ever leaves the device.

## Loading model

Every script is a classic `<script>` (not an ES module) so the app also works from `file://`.
Everything hangs off one global namespace: `window.FF`.

Load order (see `index.html`):

1. `js/core/utils.js`   → `FF.utils`
2. `js/core/store.js`   → `FF.store`
3. `js/core/ui.js`      → `FF.ui`
4. `js/core/charts.js`  → `FF.charts`
5. `js/core/calc.js`    → `FF.calc`
6. `js/core/router.js`  → `FF.router`
7. `js/data/*.js`       → `FF.data.*`
8. `js/pages/*.js`      → each calls `FF.router.register(...)`
9. `js/app.js`          → boot

## Core APIs

### FF.utils
| function | description |
|---|---|
| `uid()` | unique id string |
| `today()` | `'YYYY-MM-DD'` for local today |
| `toISODate(date)` | Date → `'YYYY-MM-DD'` |
| `parseDate(iso)` | `'YYYY-MM-DD'` → Date (local midnight) |
| `addDays(iso, n)` | iso date shifted by n days |
| `daysBetween(a, b)` | whole days from a to b |
| `lastNDays(n, endIso?)` | array of n iso dates ending at endIso (default today) |
| `startOfWeek(iso, weekStart)` | iso date of the week's first day |
| `fmtDate(iso, style?)` | `'short'` (Nov 28), `'medium'` (Fri, Nov 28), `'full'` (Nov 28, 2026), `'long'` (Friday, November 28, 2026), `'weekday'` (Fri), `'month'` (November 2026) |
| `relativeDate(iso)` | Today / Yesterday / 3 days ago / … |
| `fmtNum(n, decimals?)` | localized number |
| `fmtDuration(seconds)` | `'1:05:09'` / `'05:09'` |
| `round(n, d)` / `clamp(n, min, max)` | math helpers |
| `sum(arr, fn?)` / `avg(arr, fn?)` / `groupBy(arr, fn)` / `sortBy(arr, fn, desc?)` / `unique(arr)` | collection helpers |
| `esc(str)` | HTML-escape — ALWAYS use for user-provided text in templates |
| `debounce(fn, ms)` | debounce |
| `qs(sel, root?)` / `qsa(sel, root?)` | query helpers (qsa returns Array) |
| `on(root, event, selector, handler)` | delegated listener; handler(e, matchedEl); returns unbind fn |
| `formToObject(form)` | form → plain object (numbers auto-converted for `type=number`, checkboxes → bool) |
| `downloadFile(name, text, mime?)` | trigger a download |
| `capitalize(s)` / `titleCase(s)` / `slug(s)` / `pluralize(n, word)` | strings |
| `fuzzyMatch(text, query)` | every word of query appears in text |
| `paginate(arr, page, perPage)` | `{items, page, total}` |

### FF.store
Namespaced `localStorage` wrapper (prefix `ff:`) with change events.

```js
FF.store.get(key, fallback)
FF.store.set(key, value)
FF.store.update(key, fn, fallback)   // value = fn(current)
FF.store.remove(key)
FF.store.subscribe(key, cb)          // returns unsubscribe; key '*' = everything
FF.store.exportAll() / importAll(obj) / clearAll()

const workouts = FF.store.collection('workouts');
workouts.all()                 // array (copy)
workouts.get(id)
workouts.add(obj)              // assigns id + createdAt, returns saved item
workouts.update(id, patch)     // shallow merge, sets updatedAt
workouts.remove(id)
workouts.where(fn)
workouts.count()
workouts.clear()
```

Standard keys / collections:

| key | shape |
|---|---|
| `profile` (key) | `{name, sex:'male'|'female', birthYear, heightCm, weightKg, activity:'sedentary'|'light'|'moderate'|'active'|'very_active', goal:'lose'|'maintain'|'gain', units:'metric'|'imperial', calorieTarget?, proteinPct, carbPct, fatPct, waterTargetMl}` |
| `workouts` (coll) | `{id, date, name, durationMin, notes, exercises:[{exerciseId, sets:[{reps, weight, done}]}], programId?}` |
| `templates` (coll) | `{id, name, exercises:[{exerciseId, sets, reps}]}` |
| `foodLog` (coll) | `{id, date, meal:'breakfast'|'lunch'|'dinner'|'snack', foodId?, recipeId?, name, servings, kcal, protein, carbs, fat}` (macros already multiplied by servings) |
| `customFoods` (coll) | same shape as `FF.data.foods` items |
| `mealPlans` (key) | `{ 'YYYY-MM-DD': { breakfast:[{type:'recipe'|'food', id}], lunch:[...], dinner:[...], snack:[...] } }` |
| `water` (key) | `{ 'YYYY-MM-DD': ml }` |
| `bodyLog` (coll) | `{id, date, weightKg, bodyFatPct?, waistCm?, chestCm?, hipsCm?, armCm?, thighCm?, note?}` |
| `goals` (coll) | `{id, title, type:'weight'|'workouts'|'strength'|'nutrition'|'custom', target, start, current, unit, deadline?, done}` |
| `favorites` (key) | `{ exercises:[ids], foods:[ids], recipes:[ids] }` |
| `settings` (key) | `{theme:'light'|'dark'|'system', weekStart:0|1, restSeconds}` |
| `activeProgram` (key) | `{programId, startDate, completed:{'w1d1':iso}}` |

### FF.router
Hash router. Routes support params (`#/exercises/bench-press?x=1`).

```js
FF.router.register('/exercises/:id', {
  title: 'Exercise',        // page title (string or fn(params))
  nav: false,               // show in sidebar?
  icon: '🏋️',              // sidebar icon (emoji)
  order: 20,                // sidebar order
  group: 'Training',        // sidebar group: 'Overview' | 'Training' | 'Nutrition' | 'Progress' | 'Tools'
  render(container, params, query) { ... return optionalCleanupFn; }
});
FF.router.navigate('/exercises/bench-press');
FF.router.refresh();        // re-render current page
FF.router.current()         // {path, params, query}
```

### FF.ui
```js
FF.ui.toast(message, type='info'|'success'|'error'|'warn')
FF.ui.modal({title, body /* html */, size:'sm'|'md'|'lg', actions:[{label, kind:'primary'|'danger'|'ghost', onClick(modalEl) /* return false keeps open */}], onOpen(modalEl), onClose()}) → {el, close}
FF.ui.confirm(message, {title, okLabel, danger}) → Promise<boolean>
FF.ui.prompt(message, {title, value, type, placeholder}) → Promise<string|null>
FF.ui.empty(icon, title, text, actionHtml?) → html
FF.ui.stat(label, value, sub?, icon?) → html
FF.ui.progress(value, max, {color, label, showValue}) → html
FF.ui.ring(value, max, {size, stroke, color, label, sub}) → svg html
FF.ui.tabs([{key,label}], activeKey) → html (buttons with data-tab)
FF.ui.badge(text, kind)
FF.ui.pageHeader(title, subtitle, actionsHtml) → html
FF.ui.select(name, options:[{value,label}]|string[], selected, attrs?) → html
FF.ui.field(label, inputHtml, hint?) → html
FF.ui.card(title, bodyHtml, actionsHtml?, cls?) → html
```

### FF.charts (canvas, no libs)
```js
FF.charts.line(canvas, {labels, series:[{name, data, color}], min, max, goal, unit})
FF.charts.bar(canvas, {labels, series:[{name, data, color}], stacked, goal, unit})
FF.charts.donut(canvas, {segments:[{label, value, color}], center, sub})
FF.charts.sparkline(canvas, data, color)
FF.charts.heatmap(values:{iso:number}, {weeks:20, color}) → html calendar heatmap
FF.charts.colors → palette object {primary, protein, carbs, fat, water, ...}
```
Charts auto-resize to the canvas's CSS width; give the canvas a height via CSS or `height` attr.

### FF.calc
`age(profile)`, `bmi(kg, cm)`, `bmiCategory(bmi)`, `bmr(profile)`, `tdee(profile)`,
`calorieTarget(profile)`, `macroTargets(profile)` → `{kcal, protein, carbs, fat}`,
`oneRepMax(weight, reps)`, `bodyFatNavy({sex, heightCm, neckCm, waistCm, hipCm})`,
`idealWeight(cm, sex)`, `kgToLb`, `lbToKg`, `cmToIn`, `inToCm`,
`fmtWeight(kg, units?)`, `fmtHeight(cm, units?)`, `volume(workout)`,
`caloriesBurned(met, kg, minutes)`, `dayTotals(date)` → `{kcal, protein, carbs, fat}`,
`waterTarget(profile)`, `profile()` (current profile with defaults).

## Data modules
* `FF.data.exercises` — `[{id, name, muscle, secondary:[], equipment, level:'beginner'|'intermediate'|'advanced', type:'strength'|'cardio'|'stretch'|'plyometric', met, instructions:[], tips:[]}]`
* `FF.data.foods` — `[{id, name, category, serving:'100 g', grams, kcal, protein, carbs, fat, fiber, sugar, sodium}]` (values per serving)
* `FF.data.recipes` — `[{id, name, category, prepMin, cookMin, servings, tags:[], ingredients:[{foodId?, amount, text}], steps:[], perServing:{kcal, protein, carbs, fat}}]`
* `FF.data.programs` — `[{id, name, level, goal, daysPerWeek, weeks, description, days:[{name, exercises:[{exerciseId, sets, reps, rest}]}]}]`
* `FF.data.tips`, `FF.data.achievements` — misc content.

Lookup helpers: `FF.data.exerciseById(id)`, `FF.data.foodById(id)` (also searches customFoods),
`FF.data.recipeById(id)`, `FF.data.programById(id)`.

## CSS
* `css/base.css` — tokens (CSS variables), reset, layout shell, typography
* `css/components.css` — buttons, cards, forms, tables, modal, toast, tabs, badges, grid utilities
* `css/pages/*.css` — page-specific styles, class names prefixed by page (`.wk-`, `.nu-`, ...)

Design tokens: `--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`,
`--primary`, `--primary-soft`, `--success`, `--warn`, `--danger`, `--info`,
`--protein`, `--carbs`, `--fat`, `--water`, `--radius`, `--radius-sm`, `--shadow`, `--space`.

Shared class vocabulary: `.card`, `.card-header`, `.card-title`, `.card-body`, `.grid`, `.grid-2/3/4`,
`.btn`, `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.btn-sm`, `.btn-icon`, `.btn-block`, `.field`,
`.input` (also on select/textarea), `.row`, `.stack`, `.muted`, `.small`, `.table`, `.list`,
`.list-item`, `.chip`, `.chip.active`, `.chips`, `.badge`, `.badge-success/warn/danger/info`,
`.tabs`, `.tab`, `.tab.active`, `.empty`, `.stat`, `.toolbar`, `.search`, `.spacer`,
`.hide-mobile`, `.text-right`, `.text-center`, `.mt-1..4`, `.mb-1..4`, `.gap-1..4`, `.wrap`,
`.pill`, `.divider`, `.kbd`.
