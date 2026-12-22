"""Rolling-origin baselines for one 15-minute load series and four weather series."""
import argparse
import math
from pathlib import Path

import numpy as np
from openpyxl import load_workbook

DAY, WEEK = 96, 672
NAMES = ('负荷', '温度', '湿度', '风速', '降雨')


def load_data(path):
    """Align day keys and intraday time slots before flattening the five tables."""
    book = load_workbook(path, read_only=True, data_only=True)
    expected = [f't{i // 4:02}{i % 4 * 15:02}' for i in range(DAY)]
    dates, cols = None, []
    try:
        for name in NAMES:
            rows = book[name].values
            header = next(rows)
            slots = [str(x).lower() for x in header[-DAY:]]
            if slots != expected:
                raise ValueError(f'Unexpected time columns in {name}')
            days, values = [], []
            for row in rows:
                days.append(row[0])
                values.extend(row[-DAY:])
            if None in days or len(set(days)) != len(days) or (
                dates is not None and days != dates
            ):
                raise ValueError(f'Inconsistent dates in {name}')
            dates = days
            cols.append(np.asarray(values, dtype=float))
    finally:
        book.close()
    data = np.column_stack(cols)
    if not np.isfinite(data).all():
        raise ValueError('Missing or non-finite cells')
    return data


def features(data, targets, horizon):
    """Every observation used to forecast t must be available by t - horizon."""
    if not 1 <= horizon <= DAY or targets.min() < WEEK + horizon:
        raise ValueError('Not enough past data or invalid horizon')
    origin = targets - horizon
    y = data[:, 0]
    phase = 2 * np.pi * targets / DAY
    return np.column_stack([
        y[origin], y[origin] - y[origin - 1], y[origin - DAY], y[origin - WEEK],
        y[targets - DAY], y[targets - WEEK],
        np.sin(phase), np.cos(phase), data[origin, 1:]
    ])


def ridge(train_x, train_y, test_x, penalty=1.0):
    # Fixed penalty and training-only standardization. The intercept is unpenalized.
    center, scale = train_x.mean(0), train_x.std(0)
    scale[scale == 0] = 1
    x = (train_x - center) / scale
    coef = np.linalg.solve(x.T @ x + penalty * np.eye(x.shape[1]),
                           x.T @ (train_y - train_y.mean()))
    return (test_x - center) / scale @ coef + train_y.mean()


def score(y, pred):
    """Rank by observations, with stable ties. Never use target ranks as inputs."""
    if y.shape != pred.shape or not y.size or not np.isfinite([y, pred]).all():
        raise ValueError('Invalid evaluation arrays')
    idx = np.argsort(-y, kind='stable')[:math.ceil(len(y) / 10)]
    err = pred - y
    return (np.abs(err).mean(), np.abs(err[idx]).mean(), (err[idx] < 0).mean() * 100)


def evaluate(data, test_days=31):
    cutoff = len(data) - test_days * DAY
    if test_days < 1 or cutoff <= WEEK + 2 * DAY:
        raise ValueError('Not enough data')
    y = data[:, 0]
    test = np.arange(cutoff, len(data))
    # One fixed training set for all horizons. It ends at the earliest forecast
    # origin, preventing even the first 96-step forecast from seeing later labels.
    train = np.arange(WEEK + DAY, cutoff - DAY + 1)
    for lag, name in [(DAY, 'day'), (WEEK, 'week')]:
        yield name, score(y[test], y[test - lag])
    for horizon in (1, 4, 96):
        x = features(data, train, horizon)
        z = features(data, test, horizon)
        delta = y[train] - y[train - DAY]
        pred = y[test - DAY] + ridge(x, delta, z)
        yield f'ridge-{horizon}', score(y[test], pred)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('workbook', type=Path)
    data = load_data(parser.parse_args().workbook)
    print(f"{len(data)} time steps / {31 * DAY} test points / {math.ceil(31 * DAY / 10)} peak points")
    print('model          MAE   peak-MAE   peak-under(%)')
    for label, result in evaluate(data):
        print(f'{label:<10}', *(f'{n:10.2f}' for n in result))
