"""Turn a page of readings into an answer. Standard library only.

    python checks/readings.py builds/insole.csv --stack 8 --bet 12 16 --need 25

The file needs a header row: test,press,stack,reading_kg,clicked
"""

import argparse
import csv
from math import sqrt
from statistics import mean, stdev


def load(path: str, test: str = "", stack: int = 0) -> list[tuple[float, bool]]:
    """(reading in kg, did it click?) for the rows asked for. Blank readings raise, so nothing goes missing quietly."""
    out = []
    with open(path, newline="") as f:
        for n, row in enumerate(csv.DictReader(f), start=2):
            if (test and row["test"] != test) or (stack and int(row["stack"]) != stack):
                continue
            if not row["reading_kg"].strip():
                raise ValueError(f"line {n} has no reading. Write what the scale said, even if it looks wrong")
            out.append((float(row["reading_kg"]), row["clicked"].strip().lower() in {"yes", "y", "1", "true"}))
    return out


def likely_range(hits: int, n: int) -> tuple[float, float]:
    """Where the true success rate probably is (95% Wilson interval)."""
    if n == 0:
        return 0.0, 1.0
    z = 1.96
    p, d = hits / n, 1 + z * z / n
    mid, half = (p + z * z / (2 * n)) / d, z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return max(0.0, mid - half), min(1.0, mid + half)


def judge(rows: list[tuple[float, bool]], low: float, high: float, need: int) -> dict:
    """Did it do what we bet it would? A press that never clicked counts against it."""
    clicks = [kg for kg, clicked in rows if clicked]
    hits = sum(low <= kg <= high for kg in clicks)
    return {"presses": len(rows), "clicked": len(clicks), "in range": hits,
            "average": mean(clicks) if clicks else None, "spread": stdev(clicks) if len(clicks) > 1 else None,
            "rate": likely_range(hits, len(rows)),
            "verdict": "Too few presses to say" if len(rows) < 30 else "It works, by your own rule" if hits >= need
            else "It doesn't work, by your own rule"}


if __name__ == "__main__":
    a = argparse.ArgumentParser(description="Judge a page of readings against the bet you wrote down first.")
    a.add_argument("file")
    a.add_argument("--test", default="", help="only rows from this test")
    a.add_argument("--stack", type=int, default=0, help="only rows with this many domes")
    a.add_argument("--bet", type=float, nargs=2, required=True, metavar=("LOW", "HIGH"), help="the range in kg you bet on")
    a.add_argument("--need", type=int, required=True, help="how many presses had to land in it")
    o = a.parse_args()
    r = judge(load(o.file, o.test, o.stack), *o.bet, o.need)
    print(f"{r['presses']} presses, {r['clicked']} clicked, {r['in range']} between {o.bet[0]:g} and {o.bet[1]:g} kg")
    if r["average"] is not None:
        print(f"Average click: {r['average']:.2f} kg" + (f", give or take {r['spread']:.2f}" if r["spread"] is not None else ""))
    print(f"In the long run it would land in range {r['rate'][0]:.0%} to {r['rate'][1]:.0%} of the time")
    print(r["verdict"])
