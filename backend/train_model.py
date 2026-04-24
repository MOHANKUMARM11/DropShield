import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import joblib

np.random.seed(42)

samples = 500

attendance = np.random.randint(40, 100, samples)
gpa = np.round(np.random.uniform(1.5, 4.0, samples), 2)
assignments = np.random.randint(2, 10, samples)

stress_score = np.random.randint(10, 100, samples)
sleep_hours = np.random.randint(4, 9, samples)
study_hours = np.random.randint(1, 6, samples)

risk = []

for a, g, ass, stress, sleep, study in zip(
        attendance, gpa, assignments,
        stress_score, sleep_hours, study_hours):

    score = 0

    if a < 60:
        score += 1
    if g < 2.0:
        score += 1
    if ass < 5:
        score += 1
    if stress >= 60:
        score += 1
    if sleep < 5:
        score += 1
    if study < 2:
        score += 1

    risk.append(1 if score >= 3 else 0)

df = pd.DataFrame({
    "attendance": attendance,
    "gpa": gpa,
    "assignments": assignments,
    "stress_score": stress_score,
    "sleep_hours": sleep_hours,
    "study_hours": study_hours,
    "risk": risk
})

X = df.drop("risk", axis=1)
y = df["risk"]

model = RandomForestClassifier(n_estimators=200)
model.fit(X, y)

joblib.dump(model, "dropout_model.pkl")

print("SUCCESS: Advanced AI model trained successfully")