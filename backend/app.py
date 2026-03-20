from flask import Flask, request, jsonify
from flask_cors import CORS
from bson.objectid import ObjectId
from bson.errors import InvalidId
from database import db, students, mentors, admins, mental_health, alerts, daily_updates, psych_tests, wellness_logs, gamification, inkblot_tests, behavioral_insights
from pymongo import errors
import random
import json
import joblib
import pandas as pd
import os
import requests
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

HF_API_TOKEN = os.getenv("HF_API_TOKEN")


model = joblib.load("dropout_model.pkl")

app = Flask(__name__)
CORS(app)


def error_response(message, status_code=400):
    return jsonify({"message": message}), status_code


def get_json_data():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return None
    return data


def parse_required_float(data, field_name):
    value = data.get(field_name)
    if value is None or value == "":
        raise ValueError(f"{field_name} is required")

    try:
        return float(value)
    except (TypeError, ValueError):
        raise ValueError(f"{field_name} must be a number")


# ================= STUDENT SIGNUP =================
@app.route("/api/student/signup", methods=["POST"])
def student_signup():
    try:
        data = get_json_data()

        if data is None:
            return error_response("Invalid request body", 400)

        name = data.get("name")
        email = data.get("email")
        password = data.get("password")

        if not name or not email or not password:
            return error_response("All fields are required", 400)

        existing = students.find_one({"email": email})
        if existing is not None:
            return error_response("Student already exists", 400)

        students.insert_one({
            "name": name,
            "email": email,
            "password": password,
            "status": "pending",
            "mentor": None,
            "gpa": 0,
            "attendance": 0,
            "feedback": ""
        })

        return jsonify({"message": "Signup request submitted successfully"}), 201

    except Exception as e:
        return error_response(str(e), 500)


# ================= LOGIN =================
@app.route("/api/login", methods=["POST"])
def login():
    try:
        data = get_json_data()

        if data is None:
            return error_response("Invalid request body", 400)

        role = data.get("role")
        email = data.get("email")
        password = data.get("password")

        if not role or not email or not password:
            return error_response("Role, email and password required", 400)

        collection = {
            "student": students,
            "mentor": mentors,
            "admin": admins
        }.get(role)

        # ✅ FIXED HERE
        if collection is None:
            return error_response("Invalid role", 400)

        user = collection.find_one({
            "email": email,
            "password": password
        })

        if user is None:
            return error_response("Invalid email or password", 401)

        if role == "student" and user.get("status") != "approved":
            return error_response("Pending admin approval", 403)

        return jsonify({
            "status": "success",
            "user": {
                "name": user.get("name"),
                "email": user.get("email"),
                "mentor": user.get("mentor")
            }
        }), 200

    except Exception as e:
        return error_response(str(e), 500)


# ================= ADMIN STATS =================
@app.route("/api/admin/stats", methods=["GET"])
def admin_stats():
    try:
        total_students = students.count_documents({})
        total_mentors = mentors.count_documents({})
        pending = students.count_documents({"status": "pending"})

        return jsonify({
            "data": {
                "total_students": total_students,
                "total_mentors": total_mentors,
                "pending_requests": pending,
                "total_users": total_students + total_mentors
            }
        }), 200

    except Exception as e:
        return error_response(str(e), 500)


# ================= GET ALL MENTORS =================
@app.route("/api/admin/mentors", methods=["GET"])
def get_mentors():
    try:
        mentor_list = list(mentors.find({}, {"password": 0}))
        for m in mentor_list:
            m["_id"] = str(m["_id"])
        return jsonify(mentor_list), 200

    except Exception as e:
        return error_response(str(e), 500)


# ================= GET ALL STUDENTS =================
@app.route("/api/admin/students", methods=["GET"])
def get_students():
    try:
        student_list = list(students.find({}, {"password": 0}))
        for s in student_list:
            s["_id"] = str(s["_id"])
        return jsonify(student_list), 200

    except Exception as e:
        return error_response(str(e), 500)


# ================= GET SIGNUP REQUESTS =================
@app.route("/api/admin/signup-requests", methods=["GET"])
def get_signup_requests():
    try:
        pending = list(students.find({"status": "pending"}, {"password": 0}))
        for s in pending:
            s["_id"] = str(s["_id"])
        return jsonify(pending), 200

    except Exception as e:
        return error_response(str(e), 500)


# ================= APPROVE SIGNUP =================
@app.route("/api/admin/signup-requests/<student_id>/approve", methods=["POST"])
def approve_signup(student_id):
    try:
        object_id = ObjectId(student_id)

        mentor_name = assign_random_mentor()

        result = students.update_one(
            {"_id": object_id},
            {"$set": {
                "status": "approved",
                "mentor": mentor_name
            }}
        )

        if result.matched_count == 0:
            return error_response("Student not found", 404)

        return jsonify({"message": "Student approved successfully"}), 200

    except InvalidId:
        return error_response("Invalid student ID", 400)
    except Exception as e:
        return error_response(str(e), 500)


# ================= REJECT SIGNUP =================
@app.route("/api/admin/signup-requests/<student_id>/reject", methods=["POST"])
def reject_signup(student_id):
    try:
        object_id = ObjectId(student_id)

        result = students.update_one(
            {"_id": object_id},
            {"$set": {"status": "rejected"}}
        )

        if result.matched_count == 0:
            return error_response("Student not found", 404)

        return jsonify({"message": "Student rejected successfully"}), 200

    except InvalidId:
        return error_response("Invalid student ID", 400)
    except Exception as e:
        return error_response(str(e), 500)


# ================= ADD MENTOR =================
@app.route("/api/admin/add-mentor", methods=["POST"])
def add_mentor():
    try:
        data = get_json_data()

        if data is None:
            return error_response("Invalid request body", 400)

        name = data.get("name")
        designation = data.get("designation")
        email = data.get("email")
        password = data.get("password")

        if not name or not designation or not email or not password:
            return error_response("All fields required", 400)

        existing = mentors.find_one({"email": email})
        if existing is not None:
            return error_response("Mentor already exists", 400)

        mentors.insert_one({
            "name": name,
            "designation": designation,
            "email": email,
            "password": password
        })

        return jsonify({"message": "Mentor added successfully"}), 201

    except Exception as e:
        return error_response(str(e), 500)


# ================= ADD STUDENT =================
@app.route("/api/admin/add-student", methods=["POST"])
def add_student():
    try:
        data = get_json_data()

        if data is None:
            return error_response("Invalid request body", 400)

        name = data.get("name")
        email = data.get("email")
        password = data.get("password")

        if not name or not email or not password:
            return error_response("All fields required", 400)

        existing = students.find_one({"email": email})
        if existing:
            return error_response("Student already exists", 400)

        mentor_name = assign_random_mentor()

        students.insert_one({
            "name": name,
            "email": email,
            "password": password,
            "status": "approved",
            "mentor": mentor_name,
            "gpa": 0,
            "attendance": 0,
            "feedback": ""
        })

        

        return jsonify({"message": "Student added successfully"}), 201

    except Exception as e:
        return error_response(str(e), 500)


# ================= STUDENT DATA =================
@app.route("/api/student/data", methods=["GET"])
def get_student_data():
    try:
        email = request.args.get("email")

        if not email:
            return error_response("Email required", 400)

        student = students.find_one({"email": email}, {"_id": 0})

        mentor = mentors.find_one({"name": student.get("mentor")})

        if mentor:
            student["mentor_designation"] = mentor.get("designation")
            student["mentor_email"] = mentor.get("email")
        else:
            student["mentor_designation"] = ""
            student["mentor_email"] = ""

        if student is None:
            return error_response("Student not found", 404)

        return jsonify({
            "data": student,
            "final_risk": student.get("final_risk", None)
        }), 200

    except Exception as e:
        return error_response(str(e), 500)
    
#====================Prediction===================

@app.route("/api/student/predict-risk", methods=["POST"])
def predict_risk():
    try:

        data = get_json_data()

        if data is None:
            return jsonify({"message": "Invalid request body"}), 400


        # ================= STUDENT EMAIL =================
        email = data.get("email")

        if not email:
            return jsonify({"message": "Student email required"}), 400

        student = students.find_one({"email": email})

        if not student:
            return jsonify({"message": "Student not found"}), 404


        # ================= INPUT FEATURES =================
        try:
            attendance = float(data.get("attendance") or 0)
            gpa = float(data.get("gpa", 0))
            assignments = int(data.get("assignments", 0))

            stress_score = float(data.get("stress_score", 0))
            sleep_hours = float(data.get("sleep_hours", 0))
            study_hours = float(data.get("study_hours", 0))

        except ValueError:
            return jsonify({"message": "Invalid numeric input"}), 400


        # ================= CREATE MODEL INPUT =================
        input_df = pd.DataFrame([{
            "attendance": attendance,
            "gpa": gpa,
            "assignments": assignments,
            "stress_score": stress_score,
            "sleep_hours": sleep_hours,
            "study_hours": study_hours
        }])


        # ================= AI PREDICTION =================
        probability = model.predict_proba(input_df)[0][1]

        risk_score = round(probability * 100, 2)


        # ================= CLASSIFICATION =================
        if risk_score < 40:
            risk = "Low"
        elif risk_score < 70:
            risk = "Medium"
        else:
            risk = "High"


        # ================= STORE RESULT =================
        mental_health.insert_one({
            "student_email": email,
            "attendance": attendance,
            "gpa": gpa,
            "assignments": assignments,
            "stress_score": stress_score,
            "sleep_hours": sleep_hours,
            "study_hours": study_hours,
            "risk_score": risk_score,
            "final_risk": risk,
            "created_at": datetime.utcnow()
        })


        # ================= UPDATE STUDENT RECORD =================
        students.update_one(
            {"email": email},
            {
                "$set": {
                    "final_risk": risk
                }
            }
        )


        # ================= CREATE MENTOR ALERT =================
        if risk == "High":

            mentor_name = student.get("mentor")

            if mentor_name:

                alerts.insert_one({
                    "student_email": email,
                    "student_name": student.get("name"),
                    "mentor_name": mentor_name,
                    "risk_level": risk,
                    "created_at": datetime.utcnow(),
                    "status": "unread"
                })


        # ================= RETURN RESPONSE =================
        return jsonify({
            "risk": risk,
            "risk_score": risk_score
        }), 200


    except Exception as e:
        print("Prediction Error:", str(e))
        return jsonify({"message": str(e)}), 500

##====================MENTAL HEALTH ANALYSIS===================

@app.route("/api/student/analyze-mental-health", methods=["POST"])
def analyze_mental_health():
    try:
        data = get_json_data()

        if data is None:
            return error_response("Invalid request body", 400)

        student_text = data.get("response")

        if not student_text:
            return error_response("Response required", 400)

        # Hugging Face Sentiment Model
        API_URL = "https://router.huggingface.co/hf-inference/models/cardiffnlp/twitter-roberta-base-sentiment"

        headers = {
            "Authorization": f"Bearer {HF_API_TOKEN}"
        }

        payload = {
            "inputs": student_text
        }

        hf_response = requests.post(API_URL, headers=headers, json=payload)
        result = hf_response.json()

        if isinstance(result, dict) and result.get("error"):
            return error_response(result["error"], 500)

        # Get highest score label
        predictions = result[0]
        best = max(predictions, key=lambda x: x["score"])

        label = best["label"]
        score = round(best["score"] * 100, 2)

        # Convert to stress level
        if label == "LABEL_2":   # Positive
            stress_level = "Low"
        elif label == "LABEL_1": # Neutral
            stress_level = "Medium"
        else:                    # Negative
            stress_level = "High"

        return jsonify({
            "sentiment": label,
            "stress_level": stress_level,
            "confidence": score
        }), 200

    except Exception as e:
        return error_response(str(e), 500)

# ================= MENTOR ALERTS =================
@app.route("/api/mentor/alerts", methods=["GET"])
def mentor_alerts():
    try:
        mentor_email = request.args.get("email")
        if not mentor_email:
            return error_response("Mentor email required", 400)

        mentor = mentors.find_one({"email": mentor_email})
        if not mentor:
            return error_response("Mentor not found", 404)

        mentor_name = mentor.get("name")

        # 1. Get Students with High Academic Risk
        high_risk_students = list(students.find({
            "mentor": mentor_name,
            "final_risk": {"$regex": "High", "$options": "i"} 
        }))

        # 2. Get Specific Unread AI Alerts (Inkblot/ESN Escalations)
        new_alerts = list(alerts.find({
            "status": "unread"
        }).sort("timestamp", -1))

        # Filter alerts for this mentor's students
        mentor_student_emails = [s["email"] for s in high_risk_students]
        filtered_alerts = []
        for a in new_alerts:
            if a.get("student_email") in mentor_student_emails:
                a["_id"] = str(a["_id"])
                filtered_alerts.append(a)

        return jsonify({
            "high_risk_count": len(high_risk_students),
            "alerts": filtered_alerts, # NEW UI ALERTS
            "high_risk_students": [
                {
                    "name": s["name"],
                    "email": s["email"],
                    "risk": s["final_risk"]
                } for s in high_risk_students
            ]
        }), 200

    except Exception as e:
        return error_response(str(e), 500)


@app.route("/api/student/generate-questions", methods=["GET"])
def generate_questions():
    try:
        API_URL = "https://router.huggingface.co/v1/chat/completions"

        headers = {
            "Authorization": f"Bearer {HF_API_TOKEN}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": "meta-llama/Meta-Llama-3-8B-Instruct",
            "messages": [
                {
                    "role": "user",
                    "content": "Generate exactly 3 short mental health assessment questions about stress, anxiety and motivation. Return only the questions separated by newline."
                }
            ],
            "temperature": 0.7,
            "max_tokens": 200
        }

        response = requests.post(API_URL, headers=headers, json=payload)

        print("HF STATUS:", response.status_code)
        print("HF TEXT:", response.text)

        if response.status_code != 200:
            return error_response(response.text, 500)

        result = response.json()
        text = result["choices"][0]["message"]["content"]

        questions = [q.strip() for q in text.split("\n") if q.strip()]
        return jsonify({"questions": questions[:3]}), 200

    except Exception as e:
        return error_response(str(e), 500)

@app.route("/api/student/mental-history", methods=["GET"])
def get_mental_history():
    try:
        email = request.args.get("email")

        if not email:
            return error_response("Email required", 400)

        records = list(
            mental_health.find(
                {"student_email": email},
                {"_id": 0}
            ).sort("created_at", 1)
        )

        for r in records:
            r["created_at"] = r["created_at"].strftime("%Y-%m-%d %H:%M")

        return jsonify({"history": records}), 200

    except Exception as e:
        return error_response(str(e), 500)

#====================STUDENT RISK TREND===================

@app.route("/api/mentor/student-trend", methods=["GET"])
def student_trend():
    try:
        email = request.args.get("email")

        if not email:
            return error_response("Student email required", 400)

        records = list(
            mental_health.find(
                {"student_email": email},
                {"_id": 0}
            ).sort("created_at", 1)
        )

        trend = []

        for r in records:
            created = r.get("created_at")

            # Safe date handling
            if isinstance(created, datetime):
                date_str = created.strftime("%Y-%m-%d")
            else:
                date_str = str(created)

            trend.append({
                "date": date_str,
                "risk_score": r.get("risk_score", 50)  # ✅ USE STORED SCORE
            })

        return jsonify({"trend": trend}), 200

    except Exception as e:
        print("STUDENT TREND ERROR:", e)
        return error_response(str(e), 500)
    

# ================= MENTOR STATS =================
@app.route("/api/mentor/stats", methods=["GET"])
def mentor_stats():
    try:
        mentor_email = request.args.get("email")

        if not mentor_email:
            return error_response("Mentor email required", 400)

        mentor = mentors.find_one({"email": mentor_email})
        if not mentor:
            return error_response("Mentor not found", 404)

        mentor_name = mentor.get("name")

        total_students = students.count_documents({
            "mentor": mentor_name
        })

        high_risk_count = students.count_documents({
            "mentor": mentor_name,
            "final_risk": "High"
        })

        return jsonify({
            "total_students": total_students,
            "high_risk_count": high_risk_count
        }), 200

    except Exception as e:
        return error_response(str(e), 500)

# ================= MENTOR RISK TREND (SAFE NUMERIC) =================
@app.route("/api/mentor/risk-trend", methods=["GET"])
def mentor_risk_trend():
    try:
        mentor_email = request.args.get("email")

        if not mentor_email:
            return error_response("Mentor email required", 400)

        # ===== Find Mentor =====
        mentor = mentors.find_one({"email": mentor_email})

        if not mentor:
            return error_response("Mentor not found", 404)

        mentor_name = mentor.get("name")

        # ===== Get Students Under Mentor =====
        student_list = list(students.find({"mentor": mentor_name}))

        trend = []

        for student in student_list:

            records = list(
                mental_health.find(
                    {"student_email": student.get("email")},
                    {"_id": 0}
                ).sort("created_at", 1)
            )

            for record in records:

                created = record.get("created_at")

                # Safe date formatting
                if isinstance(created, datetime):
                    date_str = created.strftime("%Y-%m-%d")
                else:
                    date_str = str(created)

                trend.append({
                    "date": date_str,
                    "risk_score": record.get("risk_score", 50)
                })

        # ===== Handle No Data =====
        if not trend:
            return jsonify({"trend": []}), 200

        return jsonify({"trend": trend}), 200

    except Exception as e:
        print("RISK TREND ERROR:", e)
        return error_response(str(e), 500)
    

def assign_random_mentor():
    mentor_list = list(mentors.find({}))
    if not mentor_list:
        return "Not Assigned"
    return random.choice(mentor_list)["name"]

#====================STUDENT DAILY UPDATE===================


@app.route("/api/student/daily-update", methods=["POST"])
def daily_update():

    try:

        data = get_json_data()
        
        if data is None:
             return jsonify({"message": "Invalid request body"}), 400

        email = data.get("email")
        gpa = data.get("gpa")
        attendance = data.get("attendance")
        assignments = data.get("assignments")
        study_hours = data.get("study_hours")
        sleep_hours = data.get("sleep_hours")

        if not email:
            return jsonify({"message": "Email required"}), 400

        # ================= SAVE DAILY UPDATE =================
        now = datetime.utcnow()

        daily_updates.insert_one({
            "student_email": email,
            "gpa": gpa,
            "attendance": attendance,
            "assignments": assignments,
            "study_hours": study_hours,
            "sleep_hours": sleep_hours,
            "date": now.strftime("%Y-%m-%d"),
            "created_at": now
        })

        students.update_one(
    {"email": email},
    {
        "$set": {
            "gpa": gpa,
            "attendance": attendance,
            "assignments": assignments,
            "study_hours": study_hours,
            "sleep_hours": sleep_hours
        }
    }
)
        
        return jsonify({"message": "Daily update saved"}), 200

    except Exception as e:
        return jsonify({"message": str(e)}), 500

##====================CHECK DAILY UPDATE ====================

@app.route("/api/student/check-daily-update", methods=["GET"])
def check_daily_update():

    email = request.args.get("email")

    today = datetime.utcnow().strftime("%Y-%m-%d")

    record = daily_updates.find_one({
        "student_email": email,
        "date": today
    })

    return jsonify({
        "updated": record is not None
    })

#====================GET LAST RISK ====================

@app.route("/api/student/last-risk", methods=["GET"])
def get_last_risk():

    try:

        email = request.args.get("email")

        if not email:
            return jsonify({"message": "Email required"}), 400

        # Get latest mental health record
        record = mental_health.find_one(
            {"student_email": email},
            sort=[("created_at", -1)]
        )

        if not record:
            return jsonify({
                "risk": None,
                "risk_score": None
            }), 200

        return jsonify({
            "risk": record.get("final_risk"),
            "risk_score": record.get("risk_score")
        }), 200

    except Exception as e:
        return jsonify({"message": str(e)}), 500

# ================= WELLNESS SUGGESTIONS (Phase 3) =================
@app.route("/api/student/wellness-suggestions", methods=["GET"])
def wellness_suggestions():
    try:
        email = request.args.get("email")
        if not email:
            return jsonify({"message": "Email required"}), 400

        # Get latest risk record from mental_health
        latest_risk = mental_health.find_one(
            {"student_email": email},
            sort=[("created_at", -1)]
        )

        suggestions = []
        if not latest_risk:
            suggestions = [
                "Complete your first mental health assessment to get personalized tips.",
                "Maintain a consistent sleep schedule for better focus.",
                "Set small, achievable daily goals to build momentum."
            ]
        else:
            risk = latest_risk.get("final_risk", "Low")
            gpa = latest_risk.get("gpa", 4.0)

            if "High" in risk: # Handle High and High (Inkblot Escalation)
                suggestions = [
                    "Schedule a meeting with your mentor immediately for guidance.",
                    "Take short, active breaks every 60 minutes to reduce stress.",
                    "Practice mindfulness or deep breathing for 5 minutes daily.",
                    "Consider visiting the student counseling center for support."
                ]
            elif risk == "Medium":
                suggestions = [
                    "Focus on prioritizing your assignments to avoid overload.",
                    "Ensure you're getting at least 7-8 hours of sleep.",
                    "Join a study group to stay motivated and reduce academic isolation.",
                    "Try using a digital planner to track all your deadlines."
                ]
            else:
                suggestions = [
                    "You're doing great! Keep up your current routine.",
                    "Consider reading ahead to maintain your academic momentum.",
                    "Try exploring a new hobby to maintain your positive outlook.",
                    "Stay active—physical exercise can further boost your mental clarity."
                ]
            
            if gpa < 2.0:
                suggestions.append("Reach out to the department for academic tutoring resources.")

        return jsonify({"suggestions": suggestions}), 200

    except Exception as e:
        return jsonify({"message": str(e)}), 500

# ==================== PHASE 4: ADVANCED GAMIFICATION ====================

@app.route("/api/gamification/status", methods=["GET"])
def get_gamification_status():
    try:
        email = request.args.get("email")
        if not email:
            return jsonify({"message": "Email required"}), 400

        record = gamification.find_one({"student_email": email}, {"_id": 0})
        if not record:
            # Create default
            record = {
                "student_email": email,
                "points": 0,
                "level": 1,
                "streak": 0,
                "last_active_date": ""
            }
            gamification.insert_one(record.copy())

        return jsonify(record), 200
    except Exception as e:
        return jsonify({"message": str(e)}), 500

@app.route("/api/gamification/update", methods=["POST"])
def update_gamification():
    try:
        data = get_json_data() or {}
        email = data.get("email")
        points_to_add = int(data.get("points", 0))
        
        if not email:
            return jsonify({"message": "Email required"}), 400

        record = gamification.find_one({"student_email": email})
        now_date = datetime.utcnow().strftime("%Y-%m-%d")
        
        if not record:
            record = {
                "student_email": email, "points": 0, "level": 1, 
                "streak": 0, "last_active_date": ""
            }

        # Calculate streak
        last_date = str(record.get("last_active_date", ""))
        streak = int(record.get("streak", 0))
        
        if last_date and last_date != now_date:
            last_dt = datetime.strptime(last_date, "%Y-%m-%d")
            now_dt = datetime.strptime(now_date, "%Y-%m-%d")
            if (now_dt - last_dt).days == 1:
                streak += 1
            else:
                streak = 1 # Reset if missed a day
        elif not last_date:
            streak = 1
                
        # Calculate level
        points = int(record.get("points", 0)) + points_to_add
        level = 1
        if points >= 250:
            level = 3
        elif points >= 100:
            level = 2

        updated_record = {
            "points": points,
            "level": level,
            "streak": streak,
            "last_active_date": now_date
        }

        gamification.update_one(
            {"student_email": email},
            {"$set": updated_record},
            upsert=True
        )

        return jsonify(updated_record), 200

    except Exception as e:
        return jsonify({"message": str(e)}), 500

# ==================== PHASE 4: DYNAMIC INKBLOT & NLP ====================

INKBLOT_IMAGES = [
    "https://upload.wikimedia.org/wikipedia/commons/7/70/Rorschach_blot_01.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/54/Rorschach_blot_02.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/f/ff/Rorschach_blot_03.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/29/Rorschach_blot_04.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/1/1a/Rorschach_blot_05.jpg"
]

@app.route("/api/inkblot/random", methods=["GET"])
def random_inkblot():
    return jsonify({"image_url": random.choice(INKBLOT_IMAGES)}), 200

@app.route("/api/inkblot/analyze", methods=["POST"])
def analyze_inkblot():
    try:
        # Pre-Check the DB to avoid dead-end HF API Calls
        try:
            db.command("ping")
        except Exception:
            return jsonify({"message": "Database connection failed. Please try again."}), 503
            
        data = get_json_data() or {}
        email = data.get("email")
        response_text = data.get("response")

        if not email or not response_text:
            return jsonify({"message": "Email and response required"}), 400

        # LLM text generation fallback via HF Inference API
        # Since standard inference API can be tricky with LLaMA endpoints without PRO tier, 
        # we will simulate the LLM extraction logic explicitly if timeout/error occurs, 
        # but attempt a proxy inference first.
        API_URL = "https://router.huggingface.co/v1/chat/completions"
        headers = {"Authorization": f"Bearer {HF_API_TOKEN}", "Content-Type": "application/json"}
        prompt = f"Analyze this psychological inkblot response. Identify emotional tone, stress level (Low/Medium/High), and exactly 3 keywords. Respond ONLY in valid JSON format like: {{\"stress_level\": \"High\", \"keywords\": [\"a\",\"b\",\"c\"], \"explanation\": \"...\", \"emotional_tone\": \"...\"}}. The response: '{response_text}'"

        try:
            hf_res = requests.post(API_URL, headers=headers, json={
                "model": "meta-llama/Meta-Llama-3-8B-Instruct",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.2
            }, timeout=7)
            
            result = hf_res.json()
            out_str = result["choices"][0]["message"]["content"]
            
            # Simple cleanup to capture JSON
            start = out_str.find('{')
            end = out_str.rfind('}') + 1
            if start != -1 and end != -1:
                analysis = json.loads(out_str[start:end])
            else:
                raise ValueError("No JSON found")
        except Exception as e:
            # Fallback local analyzer if HF times out or quota exceeded
            print("HF Prompt Failed, Fallback rule-based execution:", e)
            safe_text = str(response_text) if response_text else ""
            lower_res = safe_text.lower()
            stress = "High" if any(w in lower_res for w in ["fear", "dark", "blood", "death", "scary", "monster", "alone"]) else "Low"
            analysis = {
                "stress_level": stress,
                "keywords": [word for word in safe_text.split() if len(word) > 4][:3],
                "explanation": "Fallback analysis applied due to API limit.",
                "emotional_tone": "Anxious" if stress == "High" else "Neutral"
            }

        # Module 4 & 5: Save interpretation & Auto-update system risk
        # Safely wrap the Data insertions with precise exception capturing
        try:
            inkblot_tests.insert_one({
                "student_email": email,
                "response_text": response_text,
                "ai_analysis": analysis,
                "created_at": datetime.utcnow()
            })
            
            # Cross-module Risk Injection
            if "High" in str(analysis.get("stress_level", "")):
                # Update Mental Health Collection
                latest_mh = mental_health.find_one({"student_email": email}, sort=[("created_at", -1)])
                if latest_mh:
                    mental_health.update_one(
                        {"_id": latest_mh["_id"]}, 
                        {"$set": {"final_risk": "High (Inkblot Escalation)", "stress_score": 90}}
                    )
                
                # Sync with Student Master Record (CRITICAL for Dashboard Sync)
                students.update_one(
                    {"email": email},
                    {"$set": {"final_risk": "High (Inkblot Escalation)"}}
                )
                
                # Add an explicit alert
                alerts.insert_one({
                    "student_email": email,
                    "student_name": students.find_one({"email": email}).get("name", "Unknown"),
                    "risk_level": "High (Inkblot Escalation)",
                    "details": f"AI identified High stress in inkblot response: {', '.join(analysis.get('keywords', []))}",
                    "timestamp": datetime.utcnow(),
                    "status": "unread"
                })
        except errors.PyMongoError as pgError:
            print(f"MongoDB Operation Failed: {str(pgError)}")
            return jsonify({"message": "Database connection failed while saving analysis."}), 503
        
        # Trigger Behavioral Insight pipeline internally
        generate_behavioral_insight(email)

        return jsonify({"analysis": analysis}), 200

    except Exception as e:
        return jsonify({"message": str(e)}), 500

# ==================== PHASE 4: BEHAVIORAL INSIGHT PIPELINE ====================

def generate_behavioral_insight(email):
    try:
        # Fetch components
        latest_mh = mental_health.find_one({"student_email": email}, sort=[("created_at", -1)])
        latest_ib = inkblot_tests.find_one({"student_email": email}, sort=[("created_at", -1)])
        gam_stat = gamification.find_one({"student_email": email})

        mh_str = f"Academic Risk: {latest_mh.get('final_risk', 'Unknown')}." if latest_mh else "No MH data."
        ib_str = f"Emotional Tone: {latest_ib['ai_analysis'].get('emotional_tone', 'Unknown')}. Keywords: {', '.join(latest_ib['ai_analysis'].get('keywords', []))}." if latest_ib else "No Inkblot data."
        
        insight_string = f"Student shows {mh_str} {ib_str} Current Gamification engagement level: {gam_stat.get('level', 1) if gam_stat else 1}. Mentor intervention is "
        if (latest_mh and latest_mh.get('final_risk') == "High") or (latest_ib and latest_ib['ai_analysis'].get('stress_level') == "High"):
            insight_string += "HIGHLY RECOMMENDED."
        else:
            insight_string += "NOT URGENT."

        behavioral_insights.insert_one({
            "student_email": email,
            "final_insight": insight_string,
            "generated_at": datetime.utcnow()
        })
    except Exception as e:
        print("Behavioral pipeline error:", e)

@app.route("/api/mentor/behavioral-insights", methods=["GET"])
def get_behavioral_insights():
    try:
        # Get by mentor email conceptually, but for now we aggregate all for mentor dashboard
        email = request.args.get("student_email")
        if not email:
            # We can return all insights if needed, but let's query by student
            pass

        insights = list(behavioral_insights.find({"student_email": email}, {"_id": 0}).sort("generated_at", -1).limit(5))
        return jsonify({"insights": insights}), 200
    except Exception as e:
        return jsonify({"message": str(e)}), 500



@app.route("/api/mentor/mark-alert-read", methods=["POST"])
def mark_alert_read():
    try:
        data = get_json_data() or {}
        alert_id = data.get("alert_id")
        if not alert_id:
            return jsonify({"message": "Alert ID required"}), 400
            
        alerts.update_one({"_id": ObjectId(alert_id)}, {"$set": {"status": "read"}})
        return jsonify({"message": "Alert marked as read"}), 200
    except Exception as e:
        return jsonify({"message": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
