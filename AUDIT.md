# Project Level Up · verification record

**Decision** — Suitable for demonstrating a hypothetical economy. Use the phrase “in these simulations” when sharing results. The model has no out-of-sample validation. It cannot estimate a causal effect on US employment, prices, inequality or growth.

## Design and interpretation

The 10,000 residents are synthetic. Each experiment has 30 matched pairs. A seed generates the same starting people and underlying random draws in both cities. Choices and outcomes can diverge. The same baseline is reused across questions, so these are 30 distinct baseline histories. There were 240 complete city endpoints and no exclusions. The interface shows seed 1 by default. Added food carts affect this interactive run only.

The questions were refined after observing earlier results. There was no preregistration, blinding, hypothesis significance test or multiple-testing adjustment. Results describe these rules and this set of seeds. The range is the smallest to largest paired difference, with the second city minus the first. Relative changes use the difference between means divided by the first mean. A relative change from zero is undefined.

| Exploratory expectation | First mean | Second mean | Mean difference | Paired range | Interpretation |
| --- | ---: | ---: | ---: | ---: | --- |
| Faster adoption raises cumulative purchases at initial prices | 2,901,535.50 | 2,905,375.33 | +3,839.83 | +501 to +8,117 | Higher in 30 of 30, +0.13% |
| Access increases cumulative output | 3,165,356.80 | 3,218,577.93 | +53,221.13 | +48,791 to +61,383 | Higher in 30 of 30, +1.68% |
| Instant training reduces jobless person-months | 53,094.67 | 53,112.20 | +17.53 | −241 to +288 | Lower in 14 of 30. No consistent reduction |
| Research acceleration brings four tools into use earlier in aggregate | 648 | 780 | +132 tool months | +132 to +132 | Thresholds crossed earlier in aggregate. Both end at four |

The output advantage is partly built in. Every trained worker receives a productivity multiplier. This design can illustrate downstream changes in prices and buying power. It cannot discover whether training actually makes people more productive. Research thresholds can yield the same count at the end despite different timing. A zero-width seed range gives no assurance about other research assumptions.

## Source and wording review

The [reference page](index.html#references) identifies the 13 primary sources and the claim associated with each. The source archive includes the same references inside the app. The baseline and savings series come from the US Real-Time Population Survey. Both concern employed US adults aged 18–64. The data do not track adoption probabilities. Survey and simulation populations differ once residents lose jobs.

- **01–02** — Checked the published quarterly values, age range, inclusion of nonusers and working-time denominator. The derived rates use unrounded inputs. Equal hours and a 50% conversion of time to production are assumptions.
- **03–04** — The US Census article uses revised survey weights. The UK Home Office reports associations with training and experience. Neither establishes a one-year delay.
- **05–06** — The OpenAI enterprise measure is token intensity. The 1.9× estimate concerns scientists’ self-reported task time. Citywide research acceleration is an upper scenario.
- **07–09** — Anthropic’s industry comparisons are observational. The research-session study documents heterogeneity and is linked through its accessible working-paper page. The randomized coding study’s six-month completion result does not prove a permanent zero effect.
- **10–13** — Microsoft’s report supports variation by industry, occupation and income. Removed an unsupported seniority assertion. Global diffusion, DeepMind case studies and UK task-specific trust responses supply context. They set no city parameter.

The simulation labels district stocks, personal purchases and cumulative hungry months separately. A food pack abstracts several weeks of consumption. A hunger point has no nutritional or medical calibration. One city contains 100 districts of 100 residents. The trust indicator is a service and safety score. It is unrelated to survey trust in AI.

## Model mechanics and limits

- Production runs monthly from January 2026 through December 2049. Food purchases precede pay. Illness, hunger and theft can reduce output. The first month uses zero prior public purchases. Service purchases affect health and patrols in the next month. Research and trust update annually. New adopters retain AI status when unemployed.
- Each business pools its sector. Manufacturing sells equipment to other sectors. Orders for public services and investment precede private nonfood orders. Short private orders are filled proportionally. At the default settings, at most 80 vacancies per sector open each month. See the adjustable rules in the [README](README.md). Newly hired residents start earning next month, so month-end job seekers differ from residents off payroll that month.
- Housing demand starts at 0.2 units per resident. Short on rent counts insufficient cash before rationing. It does not measure eviction. Nonfood private orders go to manufacturing, retail and health in 40/35/25 proportions. Food has separate cart inventory. The model has no household loans or arrears. Unsold services can be carried forward like inventory.
- Firms distribute 20% of cash above 8,000 each month before private nonfood purchases. All residents split 40% of the payout and 500 fixed owners split 60%. Real income is smoothed with a 15% monthly weight. The middle band starts at 0.8 and the upper band at 1.5 in starting-price coins. Cash concentration measures the top tenth of household cash only. It excludes business assets and property.
- Prices move toward a stock-adjusted cost target within 0.45–3 times the initial price. Pay, hiring, productivity, dividends and technology respond to invented rules. During development, household spending, wage and stock responses were adjusted after unstable trial economies. This is exploratory tuning. The estimates are sensitive to those choices. There is no bank, trade, competitive entry, population growth or real-world calibration of these feedbacks.

## Checks completed

1. Recomputed all 76 summary rows from the raw endpoints in a separate Python calculation, including signs, means, relative changes and ranges. Checked seed uniqueness, cross-experiment baseline equality, user counts, bounds and missing values. With permanent adoption the expected endpoint is 10,000 − 6,516 × (1 − rate)²⁴. The two expectations are 7,655.68 and 8,245.40 users. The simulated means were 7,652.53 and 8,250.60.
2. Tested identical seeds, no further adoption, full adoption, valid street positions, unique names, cart placement, map boundaries and the 2050 stop. Checked total cash within 0.00001 of 140,000 at every default endpoint. Monthly tests at two policy extremes checked cash, public spending, employment, stock and hunger bounds.
3. Four counterchecks used seed 8. Matching adoption rates, removing the work bonus in the access comparison, setting training to zero and setting the research bonus to zero each removed the corresponding economic differences. The access comparison still had different user counts.
4. Tested local Chromium at desktop, tablet and narrow widths including 320, 375, 390, 768, 1024 and 1440 pixels. Checked both themes, switching cities and experiments, navigation, speed, stepping, replay, reset, map interaction, district 100, keyboard selection, all factor sliders and 19 outcomes. The 60 adoption rows exported by the browser matched the Node results after trimming the final newline. Both PNG download paths ran. Checked cancellation of a comparison.
5. Before the addition of adjustable labor settings, browser coverage recorded 111 named function entries across the app. The first pass exercised 110. A second focused check verified the remaining return-to-first-city handler. This is execution coverage. Anonymous callbacks, every branch, all possible settings, physical mobile devices, screen readers and other browsers were not exhaustively tested.

## Release checks

After labor settings became adjustable, reran all 240 endpoints. Every pre-existing data value matched. Tested custom starting unemployment of 5.25% (525 people per city), no searches, no vacancies, invalid input rejection and restoring the defaults. Confirmed the 178-to-110 job count transition in the interactive baseline. Data exports identify units in column headers. In comparisons.csv the difference unit for a share is percentage points. The relative change column is expressed as a percent. The consumption figures above use 2026 coins and output uses modeled units.

## Reproduction

Open the local HTML or extract the source archive and open index.html. With Node installed, run `node test.cjs rerun.csv --all` from the extracted source folder. Compare the result with [results.csv](results.csv). See [comparisons.csv](comparisons.csv) for every measured outcome. The [web app](https://projectlevelup.pages.dev/) runs the same JavaScript in your browser. The repository contains the source and results.
