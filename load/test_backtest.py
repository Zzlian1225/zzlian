import unittest
import numpy as np
from backtest import DAY, features, score, evaluate, ridge


class ForecastTests(unittest.TestCase):
    def setUp(self):
        self.data = np.random.default_rng(2026).normal(size=(45 * DAY, 5))

    def test_future_observations_do_not_change_features(self):
        for h in (1, 4, 96):
            target = np.array([2000])
            changed = self.data.copy()
            changed[2000-h+1:] += 1000
            np.testing.assert_array_equal(features(self.data, target, h),
                                          features(changed, target, h))

    def test_peak_membership_uses_observed_values(self):
        y = np.arange(1., 21.)
        pred = y.copy()
        pred[0] = 100
        pred[-2:] += [-2, 4]
        self.assertEqual(score(y, pred), (5.25, 3, 50))

    def test_constant_training_series(self):
        x = np.ones((4, 3))
        np.testing.assert_allclose(ridge(x, np.ones(4), x), 1)

    def test_results_finite_and_complete(self):
        results = dict(evaluate(self.data))
        self.assertEqual(set(results), {'day','week','ridge-1','ridge-4','ridge-96'})
        self.assertTrue(np.isfinite(list(results.values())).all())

    def test_invalid_horizon_or_test_split(self):
        with self.assertRaises(ValueError):
            features(self.data, np.array([2000]), 97)
        with self.assertRaises(ValueError):
            list(evaluate(self.data, test_days=44))


if __name__ == '__main__':
    unittest.main()
