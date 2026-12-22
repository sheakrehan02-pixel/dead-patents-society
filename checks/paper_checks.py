"""Do the numbers inside a dead patent add up? One function per check, standard library only.

    python checks/paper_checks.py
"""

from math import ceil, pi

MMHG = 133.322          # pascals in one mmHg


# US 5,779,659: elastic bandage whose rectangles turn into squares

# (extension %, limb circumference cm, pressure mmHg), from Table I of the patent.
TABLE_I = [(50, 18, 36), (50, 26, 25), (50, 27, 24), (50, 35, 18),
           (75, 18, 50), (75, 26, 37), (75, 27, 37), (75, 35, 28), (75, 36, 28), (75, 50, 19)]


def limb_that_fits(tension_n: float, pressure_mmhg: float, width_m: float = 0.10, layers: int = 2) -> float:
    """Circumference in cm of the limb where a stretched bandage gives this pressure.

    Laplace's law for a wrapped cylinder: pressure = layers x tension / (radius x width).
    Half overlap, which the patent calls conventional, puts two layers everywhere.
    """
    radius_m = layers * tension_n / (pressure_mmhg * MMHG * width_m)
    return 200 * pi * radius_m


def laplace_constant(extension: int) -> list[int]:
    """Pressure times circumference for each table entry. Laplace's law says these should all match."""
    return [c * p for e, c, p in TABLE_I if e == extension]


# US 6,405,606 and US 7,493,810: an insole that clicks when you put too much weight on a leg

def domes_needed(body_kg: float, share: float, dome_gf: float) -> int:
    """Snap domes that must buckle together at this share of body weight. Stacked domes add up."""
    return ceil(body_kg * share * 1000 / dome_gf)


# US 5,758,638: a whistle that says when to press the inhaler

def litres_per_minute(litres_per_second: float) -> float:
    return litres_per_second * 60


# US 6,458,089: a weight on a spring that calms a trembling arm

def tremor_change(mass_ratio: float, tuning: float, damping: float = 0.10) -> float:
    """Percent change in tremor size. Negative is calmer, positive is worse.

    mass_ratio  hanging weight / moving mass of the arm
    tuning      tremor frequency / natural frequency of the weight on its spring
    damping     fraction of critical damping in the spring

    The arm is treated as a free mass pushed by a steady rhythmic force. Real arms have stiff
    joints and tremor that drifts, so this gives the direction and rough size, not a prediction.
    """
    d = 2j * damping * tuning
    felt = (1 + d) / (1 - tuning ** 2 + d)          # how heavy the weight feels to the arm, per kg
    return 100 * (1 / abs(1 + mass_ratio * felt) - 1)


def spring_sag_cm(hz: float) -> float:
    """How far a spring must sag under its weight to bounce at this frequency."""
    return 981 / (2 * pi * hz) ** 2


if __name__ == "__main__":
    print("Bandage. Pressure x circumference at 50%:", laplace_constant(50), " at 75%:", laplace_constant(75))
    print(f"  1 N, 45 mmHg, 10 cm wide: fits a limb {limb_that_fits(1, 45):.1f} cm around")
    print(f"  1 N per cm of width:      fits a limb {limb_that_fits(10, 45):.1f} cm around")
    print("Insole. 70 kg person, 20% limit:", {g: domes_needed(70, .2, g) for g in (340, 450, 900)}, "domes by strength in grams")
    print("Whistle sounds at", [round(litres_per_minute(x), 1) for x in (.08, .13, .18)], "litres a minute")
    print("Tremor weight, one tenth of the arm's moving mass:")
    for r in (.8, .9, 1, 1.1, 1.2):
        print(f"  tremor at {r:.0%} of the tuned speed: {tremor_change(.1, r):+.0f}%")
    print(f"  a spring tuned to 5 beats a second sags {spring_sag_cm(5):.1f} cm")
