import pandas as pd

def detect_drift(reference, current):
    drift_report = {}

    for col in reference.columns:
        ref_mean = reference[col].mean()
        curr_mean = current[col].mean()

        drift = abs(ref_mean - curr_mean)
        drift_report[col] = drift

    return drift_report