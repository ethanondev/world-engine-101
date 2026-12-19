# Project World Engine 101

**How does AI use affect a city of 100 people over ten years?** Open `index.html`, pick one of four experiments and click **Run to 2036**. Select any outcome to see its rule. **Compare 30 runs** shows how the answer varies.

## Simulated results

Each row compares 30 matched pairs of fictional cities. A and B share the same people, events and random draws. Results use the default map. New York inspired the design. These results describe our rules and cannot predict what will happen in New York.

| Experiment | A → B | Average result by January 2036 |
| --- | --- | --- |
| AI adoption | 8% → 15% yearly chance per nonuser | AI use averaged 64.50% vs. 84.97%. Output was 2.72% higher in B. |
| AI vs. no AI | No AI → AI available | Output was 8.36% higher in B. Thefts rose 8.39%. |
| Time to adapt | 12 months → instant training | Output rose 1.58% with the same number of AI users. |
| Innovation | No AI research bonus → up to double the research | Cities unlocked 3.00 vs. 3.73 tools on average. Output rose 0.18%. |

**How to read the gap** — 84.97% minus 64.50% is **20.47 percentage points**. Relative to A, that’s **31.73% more users** using unrounded averages. The gap ranged from 15 to 29 people across pairs. This is a gap between scenarios in the same year. The earlier 17.6-point gap came from the retired model, which limited eligibility to connected residents.

In the adoption test, B produced more goods in all 30 pairs but recorded more hungry months in 8. The range reflects randomness within the model. It cannot tell us whether the rules are realistic.

## What we programmed

- **Population** — 100 fixed residents, five jobs and three income groups starting at 60 lower, 35 middle and 5 upper. One person represents one percentage point. No births, deaths or migration.
- **AI use** — 15 people start trained wherever AI is available. Every nonuser in those cities has a chance to join each January from 2027 through 2036. The default is 8% outside the faster scenario. Nobody quits.
- **Work** — Training cuts output by 12%. Trained workers produce 20% more than untrained nonusers and have better promotion odds. Hunger, illness and theft reduce output.
- **Innovation** — Research speeds up with the trained share. At 2.5, 5.5, 9 and 13 research points, cities unlock better kitchens, clinic triage, theft alerts and robots. Robots add 12% to output.
- **Food and health** — Residents seek food at 50% hunger. Trained chefs improve meals. Ten people start ill in 2026 and 2031. Close contact spreads illness. Trained medics help recovery.
- **Safety and budgets** — We assume AI skills also increase theft opportunities. Patrols and alerts deter theft. Theft and heavy patrols erode trust. A 25% tax funds care (30%), policing (15%), research (20%) and equal transfers (35%).
- **Counting** — Goods, thefts and hungry or sick person-months accumulate over ten years. Other measures are snapshots. January 2036 adopters count as users before they contribute any work.

## Data and sources

Microsoft estimated global generative AI use among ages 15–64 at [17.8% in Q1 2026](https://blogs.microsoft.com/on-the-issues/2026/05/07/the-state-of-global-ai-diffusion-in-2026/) and [18.8% in Q2](https://blogs.microsoft.com/on-the-issues/2026/09/21/the-continued-state-of-global-ai-diffusion-in-2026/). That’s **+1.0 percentage point or +5.6% relative growth in one quarter**.

[OpenAI’s plan](https://openai.com/index/built-to-benefit-everyone-our-plan/) and [research outlook](https://openai.com/index/research-acceleration-view-inside-openai/) motivated the innovation test. [Anthropic’s productivity analysis](https://www.anthropic.com/research/economic-index-primitives) motivated the work test. These sources provide context. We chose all simulation rates and effects ourselves.

## Reproduce

[Raw results](results.csv) contain 240 rows covering four experiments, 30 seeds and two cities. Run `node test.cjs rerun.csv --all` to regenerate them. The tests also check that identical adoption rates produce identical cities.
