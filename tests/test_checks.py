import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).parents[1] / "checks"))
from paper_checks import (domes_needed, laplace_constant, limb_that_fits, litres_per_minute,  # noqa: E402
                          spring_sag_cm, tremor_change)


def test_table_follows_laplaces_law():
    for extension in (50, 75):
        k = laplace_constant(extension)
        assert max(abs(x - sum(k) / len(k)) for x in k) / (sum(k) / len(k)) < 0.08


def test_one_newton_only_fits_a_pencil():
    assert limb_that_fits(1, 45) == pytest.approx(2.1, abs=.05)


def test_one_newton_per_centimetre_fits_an_ankle():
    assert limb_that_fits(10, 45) == pytest.approx(20.9, abs=.1)
    assert limb_that_fits(15, 45) == pytest.approx(31.4, abs=.1)


def test_domes():
    assert domes_needed(70, .2, 450) == 32
    assert domes_needed(70, .2, 900) == 16


def test_whistle_range():
    assert litres_per_minute(.13) == pytest.approx(7.8)


def test_weight_helps_only_when_tuned():
    assert tremor_change(.1, 1.0) < -15
    assert tremor_change(.1, 1.1) > 10


def test_no_weight_no_change():
    assert tremor_change(0, 1.0) == pytest.approx(0)


def test_very_stiff_spring_is_just_added_mass():
    assert tremor_change(.1, .001) == pytest.approx(100 * (1 / 1.1 - 1), abs=.01)


def test_sag():
    assert spring_sag_cm(5) == pytest.approx(.99, abs=.01)


# readings

from readings import judge, likely_range, load  # noqa: E402


def test_judge_counts_a_press_that_never_clicked():
    rows = [(14.0, True)] * 26 + [(22.0, False)] * 4
    r = judge(rows, 12, 16, 25)
    assert (r["clicked"], r["in range"], r["verdict"]) == (26, 26, "It works, by your own rule")
    assert judge(rows, 12, 16, 27)["verdict"] == "It doesn't work, by your own rule"


def test_too_few_presses_gets_no_verdict():
    assert judge([(14.0, True)] * 29, 12, 16, 1)["verdict"] == "Too few presses to say"


def test_likely_range():
    low, high = likely_range(27, 30)
    assert low == pytest.approx(.744, abs=.002) and high == pytest.approx(.965, abs=.002)


def test_a_blank_reading_is_not_skipped(tmp_path):
    f = tmp_path / "r.csv"
    f.write_text("test,press,stack,reading_kg,clicked\none,1,8,3.6,yes\none,2,8,,no\n")
    with pytest.raises(ValueError, match="line 3"):
        load(str(f))


def test_load_picks_rows(tmp_path):
    f = tmp_path / "r.csv"
    f.write_text("test,press,stack,reading_kg,clicked\none,1,8,3.6,yes\none,2,4,1.8,yes\ntwo,1,8,14.2,no\n")
    assert load(str(f), stack=8) == [(3.6, True), (14.2, False)]
    assert load(str(f), test="two") == [(14.2, False)]
