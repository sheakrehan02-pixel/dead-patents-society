# The insole that clicks

**Patents:** US 6,405,606 (lapsed June 18, 2014) and US 7,493,810 (lapsed February 24, 2021), Rensselaer Polytechnic Institute.
**Status:** not built. This is the plan.

**Someone got there first.** In a [2025 trial](https://doi.org/10.3390/app15105784) in Italy, 34 patients were split into two groups, and one group wore a rubber insole with four steel snap buttons. 88% of them hit the target weight, against 24% of the others. US 10,847,051, granted in 2020, also covers dome springs in a shoe insert. So this build repeats a known result with cheaper parts. Don't expect a patent from it.

## The question

Can a handful of keyboard parts tell a person, by feel, that they've put 20% of their weight on one foot?

## Why it matters

After some leg operations, people are told to put only part of their weight on that leg. They're bad at it. In [one study](https://doi.org/10.1186/s13018-023-03807-4), 24 healthy people aged 61 to 80 practiced on a bathroom scale and then walked. 52.7% of their steps on flat ground were too heavy. A beeping electronic device cut that to 25%.

## Parts

| Part | How many | Note |
|---|---|---|
| Four-leg metal domes, 12 mm, about 450 gram force (Snaptron F12450 or similar) | 40 | Check the price before ordering. The 340 gram version was listed at £0.29 |
| Stiff plastic sheet, 1.5 mm | 2 pieces | Cut to the shape of the heel and midfoot |
| Thin double-sided tape and clear tape | | Tape holds each stack in line |
| Bathroom scale that shows a live reading | 1 | |
| Kitchen scale, 5 kg or more | 1 | For testing one stack |

`domes_needed(body_kg, 0.20, 450)` in `checks/paper_checks.py` gives the number. For 70 kg it's 32, in four stacks of eight.

**Print the [template](insole_template.pdf)** at 100% and check that the ruler line measures 5 cm. It's for a 27 cm foot and 32 domes. For yours, run `python builds/insole_template.py --foot 25 --domes 28`.

**Line the legs up.** The second patent says stacked discs only add up if their legs point the same way.

## Bet first

Fill this in and commit it **before** building. Don't change it afterwards.

> It works if, in 30 presses, the click comes between ____% and ____% of body weight at least ____ times.

## Test 1: does one stack add up?

1. Put one dome on the kitchen scale. Press down slowly with a pencil eraser until it clicks. Write down the highest reading.
2. Do that 30 times. Repeat with stacks of 2, 4 and 8.
3. If the patent is right, the stack of 8 clicks at 8 times the single dome.

## Test 2: the whole insole

1. Put it on the bathroom scale. Stand on the other foot, next to the scale, and hold a counter.
2. Press down slowly until you feel the click. A friend reads the scale. You don't look.
3. Do 30 presses. Then do 30 more with a sock and shoe on.

Save every reading in [`insole.csv`](insole.csv), including presses that never clicked. Then let the computer judge, using the bet you wrote down first:

```
python checks/readings.py builds/insole.csv --test two --bet 12 16 --need 25
```

It won't give a verdict on fewer than 30 presses.

## What we expect to go wrong

- **The shoe steals some of the load.** Force that goes around the domes never reaches them, so the click comes late. Four stacks under the heel and midfoot won't notice weight on the toes.
- **You stop noticing.** A click on step 1 is obvious. On step 500, maybe not.
- **One size doesn't fit.** Every body weight needs a different number of domes.
- **Speed.** A fast step may not click at the same load as a slow press.

## Safety

Healthy people only, standing next to a counter or a wall. Never use it on someone with an injury, and never tell anyone it can replace what their doctor said.
