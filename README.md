# Project World Engine 101

**What changes when more people use AI at work?** This open-source simulation follows 100 fictional workers in a New York–inspired city from 2026 through 2050.

[Download the code](https://github.com/ethanondev/world-engine-101/archive/refs/heads/main.zip), unzip it and open `index.html`. Choose an experiment, adjust **Factors**, then select **Run to 2050**. No installation or API key is required.

## Results under the default assumptions

Each experiment uses 30 pairs with matching residents and random draws. Only the tested condition changes. Goods are cumulative game units. User shares are January 2050 averages.

| Experiment | City A vs. City B | Model result |
| --- | --- | --- |
| Adoption | 4.17% vs. 5.32% yearly chance per nonuser | 76.20% vs. 82.77% using AI. B produced 0.16% more goods. |
| AI access | No AI vs. AI available | B produced 1.93% more goods. |
| Adaptation | 12 months vs. instant training | B produced 0.04% more goods. |
| Innovation | No AI research boost vs. up to 90% | B produced 2.44% more goods and recorded 6.30% fewer thefts as tools arrived sooner. |

The adoption gap averaged **6.57 percentage points**, or **8.62% more users relative to A**. It ranged from 2 to 12 people. This compares two simulated cities in the same year. The range captures random variation only. The rules shape the outcomes, so these results cannot predict 2050 or establish real AI effects.

## What we measured

The [Real-Time Population Survey on FRED](https://fred.stlouisfed.org/data/RPSGENAIUSAGESHARELWWORK) asks employed US adults aged 18–64 about generative AI at work in the previous week.

| Q3 2024 | Q3 2025 | Q2 2026 | Q3 2026 |
| --- | --- | --- | --- |
| 28.19% | 32.01% | 39.23% | 34.84% |

The latest available year gained **2.83 percentage points** (+8.85% relative). The latest quarter fell **4.39 points**.

- **Starting users** — Round 34.84% to 35 residents, all initially trained wherever AI is available.
- **Annual chances** — Divide the annual change by the previous nonuser share. With unrounded values, 2025–26 implies 4.17% and 2024–25 implies 5.32%. Neither is a directly observed probability. Nobody quits in the model, so it cannot reproduce the quarterly decline. We hold each pace fixed for 24 years.
- **Work** — [Reported time savings](https://fred.stlouisfed.org/data/RPSGENAITSALL) were 2.08% of work hours in Q3 2026. Assuming equal hours, 2.08 ÷ 34.84 suggests about 6% saved per user. We assume half becomes output, giving a 3% bonus after training. Source for both series: Bick, Blandin and Deming, [The Rapid Adoption of Generative AI](https://doi.org/10.1287/mnsc.2025.02523).

## What we programmed

- **Population** — Five jobs and 60 lower-, 35 middle- and 5 upper-income residents. Nobody ages or moves away. Nonusers can adopt each January starting in 2027. The last group joins in January 2050 after production ends.
- **Research** — Only experiment 04 accelerates research in B, in proportion to the trained share. [OpenAI scientists surveyed](https://openai.com/index/science-at-the-frontier/) estimated their tasks would take 1.9 times as long without AI. Applying that to all research is an optimistic stress test. An [Anthropic study](https://www.anthropic.com/research/working-papers/2026-03/coding-agents-in-the-social-sciences.pdf) found no increase in completed papers at six months.
- **City** — Research unlocks kitchens, triage, theft alerts and robots at 2.5, 5.5, 9 and 13 points. Residents seek food at 50% hunger. Ten start ill in 2026 and 2031. Contact spreads illness. Hunger, illness and theft reduce output. AI confers no automatic promotion, crime or recovery effect.
- **Budget and trust** — A 25% tax funds care (30%), patrols (15%), research (20%) and transfers (35%). Each January, the trust score keeps 85% of its old value and takes 15% from a target shaped by transfers, theft and heavy patrols. It starts at 70/100. Matching inputs can produce identical trust. This fictional score is separate from survey measures of trust in AI.

**References** inside the app explains all 13 sources reviewed December 19, 2026, including OpenAI, Anthropic, Microsoft, Google DeepMind, the US Census Bureau and UK government studies.

## Change it and check it

Choose **Compare A & B** for both outcomes. Replay keeps your selected city and settings and restores the original map. Only your theme is stored. No play sessions are logged. **Compare 30 pairs** computes a separate batch in memory.

Change defaults in [model.js](model.js) or city rules in [engine.js](engine.js). With Node installed, run `node test.cjs rerun.csv --all` and compare with [the 240 published rows](results.csv). Seeds 1–30 reproduce the paired random draws.

[MIT license](LICENSE). Source publications retain their own rights.
