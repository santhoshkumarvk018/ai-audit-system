import pandas as pd

def load_data(path):
    df = pd.read_csv(path, skiprows=1, low_memory=False)
    df.columns = df.columns.str.strip()
    return df