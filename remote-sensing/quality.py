"""Summarize measured multispectral values without treating missing pixels as zero."""
from dataclasses import dataclass
import numpy as np


@dataclass(frozen=True)
class PlotSummary:
    mean_spectrum: np.ndarray
    valid_pixels: int
    occluded_pixels: int
    invalid_pixels: int
    background_pixels: int
    coverage: float


def summarize(cube, canopy, occluded):
    """Take a [height,width,16] cube and two *input* masks for one sample area.

    canopy denotes the intended plant footprint, including its occluded parts.
    Both masks must be boolean and spatially registered. An invalid band removes
    its entire pixel so all 16 means describe the same set of observations.
    """
    cube = np.asarray(cube, dtype=float)
    canopy, occluded = np.asarray(canopy), np.asarray(occluded)
    if cube.ndim != 3 or cube.shape[-1] != 16:
        raise ValueError('Expected 16 spectral bands per pixel')
    for mask in (canopy, occluded):
        if mask.dtype != np.bool_ or mask.shape != cube.shape[:2]:
            raise ValueError('Expected a registered boolean mask')
    footprint = int(canopy.sum())
    if not footprint:
        raise ValueError('No plant footprint in this area')
    visible = canopy & ~occluded
    valid = visible & np.isfinite(cube).all(axis=-1)
    n = int(valid.sum())
    spectrum = cube[valid].mean(axis=0) if n else np.full(16, np.nan)
    return PlotSummary(
        mean_spectrum=spectrum,
        valid_pixels=n,
        occluded_pixels=int((canopy & occluded).sum()),
        invalid_pixels=int(visible.sum()) - n,
        background_pixels=canopy.size - footprint,
        coverage=n / footprint,
    )
