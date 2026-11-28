# GymLog

**GymLog** is a private, mobile-first fitness and personal health tracking web app built with **HTML, CSS and vanilla JavaScript**.

## Privacy and storage

GymLog currently stores personal data and progress photos in the browser on the device where they are entered, using `localStorage`. There is no account system, backend, or cloud sync in the current release. Use the built-in JSON backup and restore tools before changing devices or clearing browser data.

## Current features

- **Home dashboard**
  - Date-aware workout checklist and daily health overview.
  - Gym Mode and Normal Dashboard views based on the time of day.
  - Quick logging for water, sleep, steps and body weight.
  - Seven-day health and workout trends.
- **Workout planning**
  - Recurring weekly workout schedule and date-specific overrides.
  - Daily exercise checklist with sets and reps.
  - Historical plan snapshots so later schedule edits do not rewrite recorded days.
  - Workout consistency and completion tracking.
- **Exercise library**
  - 51 built-in exercises across 12 muscle groups.
  - Exercise-specific instructions, common mistakes and safety tips.
  - Search, muscle-group filters, favourites and custom exercises.
  - Add library exercises to the weekly schedule.
  - Ten built-in exercise demonstrations now include photo pairs for the first chest and back exercises; custom exercises may also include a user-selected photo.
- **Calendar**
  - Monthly calendar with workout, health, weight and photo activity indicators.
  - Daily summary and recorded-metric score with explicit data-coverage count.
- **Progress**
  - Overview, Workout, Health and Photos sections.
  - Date ranges: 7 days, 30 days, 3 months, 6 months, all time and custom.
  - Workout consistency and completion charts.
  - Water, sleep, steps and body-weight trends with history editing and deletion.
  - Adult BMI card using Asian-Indian screening cut-offs when height and weight are available. BMI is a screening measure, not a diagnosis.
  - Private photo journal with chronological gallery and photo comparison.
- **Profile and data ownership**
  - Optional name and height, weight unit (kg/lb), water unit (ml/L), light/dark theme and editable daily targets.
  - JSON backup export and validated JSON restore.
  - Full reset option.

## Current limitations

- **Local-only data:** records do not sync between devices. Export a JSON backup from Profile before switching browsers/devices.
- **Browser storage:** localStorage has a limited quota. Photos are compressed, but many photos can still fill browser storage.
- **No cloud account or recovery:** cloud sync and account recovery are not part of the current release.
- **No nutrition tracking:** calorie, macro and food logging are not currently available.
- **No workout load history or PR tracking:** the current workout experience tracks scheduled checklist completion, not lifting volume, personal records or session-by-session load.
- **No reminders or notifications.**
- **Partial built-in exercise photo set:** the first 10 chest and back catalogue exercises have built-in photo demonstrations; the remaining built-in exercises still rely on text guidance.

## File structure

- `index.html` — application shell and navigation
- `styles.css` — responsive styling and light/dark themes
- `app.js` — application logic, local storage, exercise library, analytics and charts
- `README.md` — project documentation

## GitHub Pages deployment

1. Keep `index.html`, `styles.css`, `app.js` and `README.md` in the repository root.
2. In GitHub, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and `/(root)`, then save.
4. Open the published Pages URL on your phone. You can optionally use the browser's **Add to Home screen** feature.
