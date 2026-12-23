# Dead Patents Society

When the owner stops paying the fee, a patent dies and anyone can usually build the invention. This project took five medical ones and checked, on paper, whether their numbers add up.

The patent office reads about inventions. It doesn't test them. [Janet Freilich](https://scholarship.law.bu.edu/faculty_scholarship/3965), a law professor, graded the experiments in 500 patents and concluded that most inventions in patents likely don't work. She judged the quality of the experiments and didn't rebuild any.

Other people have built from old patents. [Glia](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0193087) made and tested a stethoscope based on an old design, and TV's *The Re-Inventors* built odd ones. I haven't found anyone who does it steadily for medical patents, says beforehand what counts as working, and publishes the failures too.

**Where it stands: five patents checked on paper, and finished.** Nothing was built. Open `docs/index.html` to play with all five.

**Why it stopped.** The plan was to build one. The insole has already been [tested on patients](https://doi.org/10.3390/app15105784). The bandage is [still on sale](https://www.molnlycke.com/en-au/products/wound-care/fixation--compression-therapy/setopress), printed rectangles and all. Building either one wouldn't tell anybody something new. The plans are still in `builds/` if you want them.

| Patent | What it is | Died | What the paper check found |
|---|---|---|---|
| [US 6,405,606](https://patents.google.com/patent/US6405606B1/en), [US 7,493,810](https://patents.google.com/patent/US7493810B2/en) | Insole that clicks when you put too much weight on a healing leg | 2014, 2021 | Doesn't say which disc to use. With keyboard domes that click at 450 g, a 70 kg person needs 32. A [2025 trial](https://doi.org/10.3390/app15105784) found that a very similar insole works |
| [US 5,779,659](https://patents.google.com/patent/US5779659A/en) | Bandage printed with rectangles that turn square at the right pull | 2015 (full life) | Its table fits physics to within 7%. Its "1 N" is missing a "per cm": as written, it only works on something as thin as a pencil |
| [US 6,458,089](https://patents.google.com/patent/US6458089B1/en) | Weight on a spring that calms a trembling arm | 2006 | No measurements. In a simple model it helps by up to a quarter, but makes the tremor 14% worse if the tremor speeds up by 10% |
| [US 5,758,638](https://patents.google.com/patent/US5758638A/en) | Inhaler that whistles when it's time to press | 2006 | Whistles from about 8 liters a minute. The usual advice is about 30, and it never warns you that you're too fast |
| [US 4,768,520](https://patents.google.com/patent/US4768520A/en) | Lung meter with a magnet instead of a spring | 1992 | Says it's more accurate. Contains no measurements |

Dates come from the legal events on Google Patents. Google says its status is not a legal conclusion.

## Run the checks

```
python checks/paper_checks.py
python -m pytest tests
```

The checks use only the standard library.

## How a patent goes through

1. **Paper.** Do its own numbers agree with each other, and with physics? Put the sum in `checks/`.
2. **Bet.** Write down what "it works" means, as a number, before building anything.
3. **Build** it with parts anyone can buy.
4. **Test** it at least 30 times. Keep every reading, including the bad ones.
5. **Publish** the verdict: works, half works or doesn't.

There are plans for [the bandage](builds/bandage.md) and [the insole](builds/insole.md). If you want to pick one that nobody has tested, the lung meter is the best bet. Its patent says it's more accurate and gives no measurements.

## Two rules that never bend

- **Nothing here goes on a patient or near real medicine.** Test on scales, water, air and healthy volunteers who know what it is. These are not medical devices.
- **Every number says where it came from.** If we didn't measure it or read it, it doesn't go in.

## What could be wrong here

- The tremor check treats the arm as a free weight pushed by a steady force. Real arms have stiff joints, and a real tremor drifts. It shows the direction and rough size only.
- The bandage check assumes two layers all the way up, which is what wrapping with half overlap gives.
- The inhaler advice of about 30 liters a minute is for inhalers used with a spacer. The patent's device clips onto one without.
- I read these patents on Google Patents, not the original scans.

Rehan Sheak, Frisco, Texas
