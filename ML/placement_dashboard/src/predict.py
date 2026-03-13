from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, Optional, Tuple

import joblib
import numpy as np
import pandas as pd

from .data_preprocessing import PROJECT_ROOT, load_dataset, prepare_features_and_target


MODEL_PATH = PROJECT_ROOT / "models" / "placement_model.pkl"


@dataclass
class PredictionResult:
    placed: bool
    probability: float
    raw_proba: Tuple[float, float]


_MODEL_CACHE: Optional[Any] = None
_FEATURE_COLUMNS: Optional[list[str]] = None


def _load_model():
    global _MODEL_CACHE, _FEATURE_COLUMNS
    if _MODEL_CACHE is not None and _FEATURE_COLUMNS is not None:
        return _MODEL_CACHE, _FEATURE_COLUMNS

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Trained model not found at {MODEL_PATH}. "
            "Train it first using `python -m src.train_model`."
        )

    model = joblib.load(MODEL_PATH)

    # Infer feature columns from the original dataset
    df = load_dataset()
    X, _, _, _ = prepare_features_and_target(df)
    feature_columns = X.columns.tolist()

    _MODEL_CACHE = model
    _FEATURE_COLUMNS = feature_columns
    return model, feature_columns


def predict_placement(input_features: Dict[str, Any]) -> PredictionResult:
    """
    Predict placement readiness for a single student.

    Parameters
    ----------
    input_features:
        Dictionary mapping feature names to values. Missing
        features will be filled with NaN and handled by the
        preprocessing pipeline.
    """
    model, feature_columns = _load_model()

    # Ensure consistent ordering and include all model features
    row = {col: input_features.get(col, np.nan) for col in feature_columns}
    df_input = pd.DataFrame([row])

    proba = model.predict_proba(df_input)[0]
    placed_idx = int(np.argmax(proba))
    placed = bool(placed_idx == 1)
    prob_placed = float(proba[1]) if proba.size > 1 else float(proba[0])

    return PredictionResult(
        placed=placed,
        probability=prob_placed,
        raw_proba=(float(proba[0]), float(proba[1]) if proba.size > 1 else 0.0),
    )

