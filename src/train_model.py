import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score
from src.preprocessing import load_and_clean_data

print("🚀 Training started...")
def train():
    # Load dataset
    df = load_and_clean_data('../data/LoanStats3a.csv')

    # Split features and target
    X = df.drop('target', axis=1)
    y = df['target']

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    # ✅ 3 Models
    models = {
        "RandomForest": RandomForestClassifier(),
        "LogisticRegression": LogisticRegression(max_iter=1000),
        "DecisionTree": DecisionTreeClassifier()
    }

    best_model = None
    best_score = 0

    print("----- Model Training Started -----\n")

    # Train all models
    for name, model in models.items():
        model.fit(X_train, y_train)

        preds = model.predict(X_test)
        acc = accuracy_score(y_test, preds)

        print(f"{name} Accuracy: {acc:.4f}")

        # Select best model
        if acc > best_score:
            best_score = acc
            best_model = model

    print("\n----- Best Model Selected -----")
    print("Best Accuracy:", best_score)

    # Save best model
    joblib.dump(best_model, '../models/model.pkl')
    print("\nModel saved as model.pkl")


if __name__ == "__main__":
    train()
print("✅ Training completed")