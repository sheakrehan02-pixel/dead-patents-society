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
