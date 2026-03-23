def preprocess(df):
    df = df[df['loan_status'].isin(['Fully Paid', 'Charged Off'])]

    df['target'] = df['loan_status'].apply(
        lambda x: 1 if x == 'Charged Off' else 0
    )

    features = [
        'loan_amnt', 'int_rate', 'annual_inc',
        'dti', 'open_acc', 'revol_bal'
    ]

    df = df[features + ['target']]

    df['int_rate'] = df['int_rate'].astype(str).str.replace('%', '').astype(float)

    df = df.dropna()

    return df