"""Print-and-cut template for the insole, at real size on letter paper.

    pip install reportlab
    python builds/insole_template.py --foot 27 --domes 32 --out builds/insole_template.pdf
"""

import argparse

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

# Half-widths of a sole along its length, as shares of foot length: (distance from heel, left, right)
SOLE = [(0, 0, 0), (.012, .055, .055), (.055, .098, .098), (.15, .118, .118), (.25, .115, .118), (.38, .098, .128),
        (.50, .098, .145), (.60, .118, .160)]
SPOTS = (.10, .22, .34, .46)          # heel to midfoot, like the insole in the Italian trial


def draw(out: str, foot_cm: float, domes: int, dome_mm: float = 12) -> None:
    c, (w, h) = canvas.Canvas(out, pagesize=letter), letter
    c.setTitle("Insole template")
    size, x0, y0 = foot_cm * 10 * mm, w / 2, 24 * mm
    left = [(x0 - a * size, y0 + t * size) for t, a, _ in SOLE]
    right = [(x0 + b * size, y0 + t * size) for t, _, b in SOLE]
    path = c.beginPath()
    path.moveTo(*left[-1])
    for side in (left[::-1], right):                       # a smooth curve through the points of each side
        for i in range(len(side) - 1):
            p, a, b, q = side[max(i - 1, 0)], side[i], side[i + 1], side[min(i + 2, len(side) - 1)]
            path.curveTo(a[0] + (b[0] - p[0]) / 6, a[1] + (b[1] - p[1]) / 6, b[0] - (q[0] - a[0]) / 6, b[1] - (q[1] - a[1]) / 6, *b)
    path.close()
    c.setLineJoin(1)
    c.drawPath(path)
    c.setFont("Helvetica", 9)
    for i, t in enumerate(SPOTS):
        n, y, r = domes // 4 + (i < domes % 4), y0 + t * size, dome_mm / 2 * mm
        c.circle(x0, y, r)
        c.setDash(2, 2)
        c.line(x0 - r * 1.7, y - r * 1.7, x0 + r * 1.7, y + r * 1.7)
        c.line(x0 - r * 1.7, y + r * 1.7, x0 + r * 1.7, y - r * 1.7)
        c.setDash()
        c.drawString(x0 + r * 2, y - 3, f"{n} domes")
    c.setFont("Helvetica", 10)
    top = h - 18 * mm
    c.drawString(18 * mm, top, f"Heel and midfoot of a {foot_cm:g} cm foot. Cut two from stiff 1.5 mm plastic.")
    c.drawString(18 * mm, top - 5 * mm, "Stack the domes on the circles, curved side up, with every leg on a dashed line.")
    c.drawString(18 * mm, top - 10 * mm, "Print at 100%. This line must measure 5 cm:")
    c.setLineWidth(1.4)
    c.line(92 * mm, top - 9 * mm, 142 * mm, top - 9 * mm)
    for x in (92, 142):
        c.line(x * mm, top - 11 * mm, x * mm, top - 7 * mm)
    c.save()


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--foot", type=float, default=27, help="foot length in cm")
    a.add_argument("--domes", type=int, default=32)
    a.add_argument("--out", default="builds/insole_template.pdf")
    o = a.parse_args()
    draw(o.out, o.foot, o.domes)
