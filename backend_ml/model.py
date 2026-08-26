import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix
import matplotlib.pyplot as plt
import seaborn as sns
import joblib
import os

def generate_synthetic_data(num_samples=1000):
    np.random.seed(42)
    
    # Generate random average hearing levels (0 to 100 dB HL)
    avg_left = np.random.uniform(0, 100, num_samples)
    avg_right = np.random.uniform(0, 100, num_samples)
    
    # Calculate overall average
    overall_avg = (avg_left + avg_right) / 2
    
    # Assign labels based on rules
    labels = []
    for avg in overall_avg:
        if avg < 25:
            labels.append("Normal")
        elif avg <= 40:
            labels.append("Mild")
        else:
            labels.append("Moderate")
            
    df = pd.DataFrame({
        'avg_left': avg_left,
        'avg_right': avg_right,
        'label': labels
    })
    
    return df

def main():
    # 1. Generate Dataset
    print("Generating synthetic dataset...")
    df = generate_synthetic_data()
    df.to_csv("dataset.csv", index=False)
    print("Dataset saved to dataset.csv")
    
    # 2. Prepare Data for Training
    X = df[['avg_left', 'avg_right']]
    y = df['label']
    
    # Split train/test
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # 3. Train Random Forest
    print("Training Random Forest Classifier...")
    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X_train, y_train)
    
    joblib.dump(clf, "rf_model.pkl")
    print("Model saved to rf_model.pkl")
    
    # 4. Evaluate
    y_pred = clf.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Accuracy: {accuracy * 100:.2f}%")
    
    # 5. Confusion Matrix
    labels = ["Normal", "Mild", "Moderate"]
    cm = confusion_matrix(y_test, y_pred, labels=labels)
    print("Confusion Matrix:")
    print(cm)
    
    # 6. Plot Confusion Matrix
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', xticklabels=labels, yticklabels=labels)
    plt.xlabel('Predicted')
    plt.ylabel('Actual')
    plt.title('Confusion Matrix')
    
    # Save plot instead of showing it to ensure it runs without blocking
    plt.savefig('confusion_matrix.png')
    print("Confusion matrix plot saved to confusion_matrix.png")

if __name__ == "__main__":
    main()
