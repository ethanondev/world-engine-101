# Project World Engine 101

Open index.html in a browser. Your island starts in 2026. Choose +1 year to finish the current year and pause. The moon toggles dark mode. Pause with Space, inspect people on the map or with the resident list, or click open grass to add food. Factors opens the policy and scenario controls. References opens a full page with the evidence behind each input. Both pause the simulation and restore its previous state when you return. Explore history opens a separate copy. Jumping to an earlier year rebuilds only that copy. Back to island restores your run. Save image pauses the world. Everything runs in the browser. No login, service or installation.

## Try the experiment

1. Choose Compare two islands. Both islands get the same default 2026 state and the same ten initial cases. You can switch between A and B while both run. Your own island waits unchanged.
2. In A, health takes 10% of taxes. In B it takes 50%. The remaining transfers fall from 55% to 15%. This tests that funding trade-off. The income tax rate is 25% on both islands.
3. Watch the red crosses, or choose Finish 10 years. The map shows current illness. The result counts anyone who was ever ill, including the initial ten. Choose another paired run to vary chance events. Save CSV exports both arms of the selected pair.
4. Return to my island restores your open world. To run a custom test, change its budget and select Start outbreak. Reset returns to defaults. Simulation edits are in memory only. The theme is saved in the browser when available.

## Read the outcome critically

The 30 pairs use seeds 1–30. Each random draw depends on seed, time, person and purpose. Every pair starts with a fresh copy of the same 2026 island. Care increases recovery and reduces transmission by design. Sick residents move more slowly and produce less. Results describe these rules and this particular layout. A different budget constraint, contact pattern or rule could change the results.

The CSV reports healthPercent as a share of tax revenue, cases as distinct residents ever ill, sickMonths as the sum ill at each month's start, goods as cumulative pre-tax game output and hungryMonths as the sum over 75% hunger each month. Both month measures are counts of person-months. Values are simulated. The game models no real pathogen.

## Learn by editing

Open engine.js. In move(), change the hunger threshold from 50 to 65. Predict how a longer wait before seeking a berry will change crowding. Reload index.html and run pair 1 again. Compare both illness and hungryMonths. Restore 50 to reproduce the packaged experiment.

- engine.js holds the person-level simulation. Each tick covers one of twelve activity steps. From 1800 there are twelve months per year. Earlier turns compress whole periods.
- village.js and art.js draw the original island and residents. Small drawing offsets keep crowds legible, while contacts use actual model positions.
- history.js, population.js and model.js contain the sourced milestones, percentage data and scenarios. Highlights represent shares. The assigned identities are arbitrary. These shares do not measure who really lived or worked on the island.
- app.js connects controls, references.js builds the references page and card.js saves images. The scenario index is US output per hour, separate from fictional goods or individual AI use.
- Run node test.cjs to check the model and compare all 30 pairs. An optional output filename writes the data, for example node test.cjs rerun.csv.
