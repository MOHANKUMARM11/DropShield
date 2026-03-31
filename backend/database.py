from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

# Define collections globally so they can be imported
client = None
db = None
students = None
mentors = None
admins = None
mental_health = None
psych_tests = None
wellness_logs = None
alerts = None
daily_updates = None
gamification = None
inkblot_tests = None
behavioral_insights = None

def init_db():
    global client, db, students, mentors, admins, mental_health, \
           psych_tests, wellness_logs, alerts, daily_updates, \
           gamification, inkblot_tests, behavioral_insights

    try:
        # Optimization for Atlas: specify appName and better timeouts
        client = MongoClient(MONGO_URI, 
                             serverSelectionTimeoutMS=5000, 
                             connectTimeoutMS=10000,
                             socketTimeoutMS=10000,
                             tls=True,
                             tlsAllowInvalidCertificates=True)
        
        db = client["dropout_prediction_db"]
        
        # Test connection immediately
        client.admin.command("ping")
        print("✓ MongoDB Database Layer Connected Successfully!")
        
        # Initialize collections
        students = db["students"]
        mentors = db["mentors"]
        admins = db["admins"]
        mental_health = db["mental_health"]
        alerts = db["alerts"]
        daily_updates = db["daily_updates"]
        psych_tests = db["psych_tests"]
        wellness_logs = db["wellness_logs"]
        gamification = db["gamification"]
        inkblot_tests = db["inkblot_tests"]
        behavioral_insights = db["behavioral_insights"]

        # Ensure indexes (only if connected)
        try:
            students.create_index("email", unique=True)
            mentors.create_index("email", unique=True)
            admins.create_index("email", unique=True)
            daily_updates.create_index("student_email")
            alerts.create_index("student_email")
            alerts.create_index("mentor_name")
            mental_health.create_index("student_email")
            mental_health.create_index("created_at")
            daily_updates.create_index("date")
            print("✓ Database indexes verified")
        except Exception as e:
            print(f"⚠ Index verification skipped: {e}")

        return True
    except Exception as e:
        print("\n" + "!"*60)
        print("FATAL DATABASE ERROR: Could not connect to MongoDB.")
        print("1. Please check if your current IP is whitelisted on MongoDB Atlas.")
        print("2. Ensure your Atlas Cluster is not 'Paused'.")
        print(f"Error Details: {e}")
        print("!"*60 + "\n")
        return False

# Initialize only in the main worker process to avoid WinError 10038 and duplicate connections
if os.environ.get("WERKZEUG_RUN_MAIN") == "true" or os.environ.get("FLASK_DEBUG") != "1":
    is_connected = init_db()
else:
    # In the reloader parent process, we can skip the full connection
    is_connected = False
