import unittest
import numpy as np
from quality import summarize


class SpectralTests(unittest.TestCase):
    def setUp(self):
        self.cube = np.array([2., 4., 91., 88.]).reshape(2, 2, 1).repeat(16, axis=2)
        self.canopy = np.array([[True, True], [True, False]])
        self.occluded = np.array([[False, False], [True, True]])

    def test_separate_background_and_occlusion(self):
        r = summarize(self.cube, self.canopy, self.occluded)
        self.assertEqual((r.valid_pixels, r.occluded_pixels, r.background_pixels), (2,1,1))
        self.assertAlmostEqual(r.coverage, 2/3)
        np.testing.assert_allclose(r.mean_spectrum, 3.)

    def test_real_zero_retained_missing_band_excluded(self):
        self.cube[0, 0, :] = 0
        self.cube[0, 1, 4] = np.nan
        r = summarize(self.cube, self.canopy, self.occluded)
        self.assertEqual((r.valid_pixels, r.invalid_pixels), (1, 1))
        np.testing.assert_allclose(r.mean_spectrum, 0.)

    def test_no_observations_remain_missing(self):
        r = summarize(self.cube, self.canopy, np.ones_like(self.canopy))
        self.assertEqual(r.coverage, 0.)
        self.assertTrue(np.isnan(r.mean_spectrum).all())

    def test_rejects_bad_geometry_and_empty_footprint(self):
        for cube, plant in [(self.cube[..., :-1], self.canopy),
                            (self.cube, self.canopy[:1]),
                            (self.cube, np.zeros_like(self.canopy))]:
            with self.assertRaises(ValueError):
                summarize(cube, plant, self.occluded)


if __name__ == '__main__':
    unittest.main()
