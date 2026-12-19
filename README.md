# Project World Engine 101

How does faster AI adoption change life for 100 residents by 2036?

Open index.html. No install, account or server is required. Use the moon for dark mode. Click a resident to compare their training status across islands. Click grass to add a berry bush to both. Space pauses or resumes the simulation.

## Try the four questions

Choose a question above the results. The paired islands start in January 2026. Run to 2036 finishes ten years. A and B switch the visible island. Choose an outcome for its rule and open Compare 30 runs for variation across seeds. CSV exports use the original terrain and current factors.

| Question | Island A | Island B |
| --- | --- | --- |
| AI adoption | 8% annual adoption chance | 15% annual adoption chance |
| AI vs. no AI | No AI | 15 initial trained users and 8% annual adoption |
| Time to adapt | New users train for 12 months | New users train instantly |
| Innovation | No research bonus from AI | Up to 100% more research at full training |

These are adjustable defaults. Adoption applies to online nonusers. Only the tested factor changes within a pair. Both islands use the same random draws for a given resident, time and event. New users join each January, including the final snapshot. They contribute to work starting the following simulation step. Trained users, health, policing and research affect the economy through assumed rules explained in References.

## Interpret the results

This is a simulation of invented mechanisms. The internet baseline comes from ITU. OpenAI and Anthropic provide research context. Neither supplies the island’s rates or outcomes. Comparing 30 seeds shows sensitivity to random events under fixed assumptions. It cannot validate those assumptions.

Try setting both adoption rates to 8%. Each pair should match across all nine measures. Then raise B to 15% and check whether output and illness move consistently across runs.

## Code

- model.js defines the experimental conditions, adoption and outcomes.
- engine.js advances movement, food, health, work, safety and invention by one month per tick.
- app.js handles the interface. art.js and village.js draw the island. card.js exports the selected result.
- index.html contains the references and assumptions. references.js handles navigation.
- Run `node test.cjs` to check all four questions across 30 seeds. An optional output path writes the default adoption results, for example `node test.cjs results.csv`.
