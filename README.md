# Project Level Up

[Run the free simulation](https://projectlevelup.pages.dev/) · [References and methods](https://projectlevelup.pages.dev/#references) · [Audit](AUDIT.md)

**What happens to household spending, work and production when AI adoption changes?** Run two versions of the same fictional city from January 2026 to January 2050. Open `index.html` locally. Choose a question, select **Run to 2050**, then **Compare cities**. Select any row for its definition. No API key or installation is needed to play.

## Run your own experiment

Open **Factors**. Type values or use the sliders. **Done** applies them to both cities and restarts at January 2026. The selected experiment determines which AI condition differs. **Reset** preserves factors. Use **Restore defaults** and **Done** to reproduce the tables. The figures in References describe defaults only.

Under **Labor market**, set the starting unemployment share, monthly base job loss, monthly chance of searching and maximum jobs per sector per month. Try starting at 5% unemployment and lowering search from 40% to 20%. Compare 30 pairs for each setting and save both CSVs. Keep every other factor fixed to isolate the search change.

| Assumption | Default | Allowed range |
| --- | ---: | ---: |
| Initially without work | 0% of 10,000 people | 0–100% |
| Base job loss | 0.6% per employed person per month | 0–100% |
| Chance to try a random sector | 40% per jobless person per month | 0–100% |
| Hiring cap | 80 openings per sector per month | 0–10,000 |

The model treats every resident as part of the labor force. Overstaffing and low reserves can add up to 3 and 8 percentage points respectively to monthly separation risk, capped in effect at 100%. The hiring rule allows a 12-job buffer above target staffing, constrained by available cash and the cap. No vacancy guarantees a hire. A person may start work in any sector without a retraining delay.

The chart counts people after hiring. The jobless-month measure counts people missing payroll before hiring. In the default baseline replay in December 2049, 178 people missed payroll and 68 then found work. The January 2050 chart shows 110 people without a job, or 1.10%. This low rate emerges from the rules. It is not calibrated to US unemployment.

## What happened under the defaults

Each row compares the second city with the first. Both cities have 10,000 residents. We used the same 30 seeds for each experiment. Questions are exploratory and were refined after earlier runs. These are model outcomes. The simulation cannot establish the effects of AI in the real economy.

| Question | First city → second city | Average result | Pairs where the second city was higher |
| --- | --- | --- | ---: |
| Does faster adoption raise purchases at constant prices? | 4.17% → 5.32% annual adoption | +0.13%, or 3,840 more coins at 2026 prices | 30/30 |
| Does AI access raise output? | No AI → AI access | +1.68%, or 53,221 more output units | 30/30 |
| Does instant training reduce time out of work? | 12 months → instant | Mixed, averaging 17.53 **more** jobless person-months | 16/30 |
| Does a research bonus bring tools into use sooner? | Standard → AI-assisted research | 132 more tool months, both finish with four tools | 30/30 |

Adoption reached 76.53% versus 82.51%, a gap of 5.98 percentage points or about 598 people. The gap ranged from 536 to 644 people. One resident represents 0.01 percentage points. The 7.82% relative increase uses the baseline user count as its denominator. A single replay uses seed 1, so its numbers differ from the means.

## Data and assumptions

- **Baseline.** The [US Real-Time Population Survey](https://fred.stlouisfed.org/data/RPSGENAIUSAGESHARELWWORK) measures generative AI use at work in the preceding week among employed adults aged 18–64. Q3 estimates were 28.19% in 2024, 32.01% in 2025 and 34.84% in 2026. We use Q3 2026 as a proxy for January 2026. Every city except No AI starts with 3,484 trained users. No AI starts at zero and stays there.
- **Adoption.** Divide the annual percentage-point change by the previous nonuser percentage. Using unrounded estimates gives a 4.17% annual chance per nonuser for 2025–26 and 5.32% for 2024–25. These are implied chances. Weekly use fell from 39.23% to 34.84% in Q2–Q3 2026. Our model rules out quitting, even between jobs. Only the adoption comparison varies the positive rate by default.
- **Work.** [Reported time savings](https://fred.stlouisfed.org/data/RPSGENAITSALL) were 2.08% of total work hours in Q3 2026. Equal hours and converting half the estimated saving per user into output imply roughly 3% extra output after training. Both assumptions are speculative. Source for both series is Bick, Blandin and Deming, [The Rapid Adoption of Generative AI](https://doi.org/10.1287/mnsc.2025.02523).
- **Research.** [OpenAI survey respondents](https://openai.com/index/science-at-the-frontier/) estimated that tasks would take 1.9 times as long without AI. The fourth experiment tests an optimistic 90% maximum research bonus scaled by the trained share. [A randomized access study](https://www.anthropic.com/research/working-papers/2026-03/coding-agents-in-the-social-sciences.pdf) found no rise in completed papers after six months. Neither study establishes the bonus. See **References** for all 13 sources.

## How the economy works

- Each person starts with 10 coins. Each of five businesses starts with 8,000. Monthly transactions move 140,000 coins between households and firms. Residents change jobs, receive pay and dividends, pay wage tax, rent housing and buy goods. Cash balances cannot fund purchases beyond their value.
- Sector inventories and demand affect hiring and prices. Businesses under pressure lay off staff. Equipment raises productivity and depreciates 2% monthly. Firms outside manufacturing spend 4% of cash above 6,500 on equipment if supply allows. Workers receive 40% of productivity gains through the pay formula before any cash constraint.
- Wage tax is 25%. The city budgets 30% of receipts for care, 15% for patrols and 20% for research. Remaining money and unfilled orders become equal transfers. Services affect illness, theft and innovation. Trust updates annually using 85% of its previous value and 15% of a target driven by real transfers, thefts and intense policing.
- The map shows one of 100 districts. The counter is unsold food packs in local carts. Each district starts with 204 packs. A pack costs the current food price and reduces hunger by 43 points, or 46 with smart kitchens. Illness spreads locally. Ten residents per district start ill in 2026 and 2031.
- The 288 months of production end in December 2049. New adoption happens each January starting in 2027. January 2050 adopters count toward use but have produced no AI-assisted output yet. Purchases are valued at starting prices. Output includes unsold goods. The price index weights sectors equally.

## Limits and reproduction

The population is fixed. One firm represents each sector. There is no credit, monetary policy, trade, migration, demographic change or competing firm within a sector. Initial skills, ownership, budgets, wages, illnesses, class thresholds and prices are invented. Results depend on these choices. Seed ranges exclude model uncertainty. Higher simulated output alone cannot establish a welfare gain.

**Reset** clears added carts. **Compare 30 pairs** uses the original map and current factors. Close it to stop calculation. Only theme preference persists. With Node installed, run `node test.cjs rerun.csv --all` and compare with [results.csv](results.csv). See [the audit](AUDIT.md) and [all 76 comparisons](comparisons.csv). Model settings are in [model.js](model.js), the economy in [economy.js](economy.js) and monthly rules in [engine.js](engine.js).

[MIT license](LICENSE). Source publications retain their own rights.
