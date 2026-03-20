from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

# Default values (safety if DB fails)
client = None
db = None
students = None
mentors = None
admins = None
mental_health = None
# psych_tests = None # Phase 3: Psychological Tests (Commented out old lack of initialization)
# wellness_logs = None # Phase 3: Wellness Suggestions Log
psych_tests = None
wellness_logs = None
alerts = None
# Phase 4 Collections
gamification = None
inkblot_tests = None
behavioral_insights = None

try:
    # ==== INCORRECT CODE (Lazy Connection) ====
    # client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    #
    # # Test connection
    # client.admin.command("ping")
    # print("✓ Connected to MongoDB successfully")
    #
    # # ===== DATABASE =====
    # db = client["dropout_prediction_db"]
    
    # ==== CORRECTED CODE (Eager Connection + SSL Fix) ====
    # Force full topology discovery immediately, higher timeout
    # Adding tlsAllowInvalidCertificates=True to bypass common SSL/DNS issues on home routers
    client = MongoClient(MONGO_URI, 
                         serverSelectionTimeoutMS=10000, 
                         connect=True, 
                         tls=True,
                         tlsAllowInvalidCertificates=True)
    
    # ===== DATABASE =====
    db = client["dropout_prediction_db"]
    
    db_connected = False
    try:
        # Force an actual read operation to warm up TCP pooling
        client.admin.command("ping")
        db_connected = True
        print("✓ MongoDB Database Layer Connected Successfully!")
    except Exception as e:
        print("\n" + "!"*60)
        print("FATAL DATABASE ERROR: Could not connect to MongoDB.")
        print("1. Please check if your current IP is whitelisted on MongoDB Atlas.")
        print("2. Ensure your Atlas Cluster is not 'Paused'.")
        print(f"Error Details: {e}")
        print("!"*60 + "\n")
        db_connected = False

    # ===== COLLECTIONS =====
    students = db["students"]
    mentors = db["mentors"]
    admins = db["admins"]
    mental_health = db["mental_health"]
    # psych_tests = db["psych_tests"] # Phase 3: Added collection
    # wellness_logs = db["wellness_logs"] # Phase 3: Added collection
    alerts = db["alerts"]
    daily_updates = db["daily_updates"]
    psych_tests = db["psych_tests"]
    wellness_logs = db["wellness_logs"]
    
    # Phase 4 Collections
    gamification = db["gamification"]
    inkblot_tests = db["inkblot_tests"]
    behavioral_insights = db["behavioral_insights"]

    # ===== INDEXES (Safe Wrap) =====
    if db_connected:
        try:
            # Unique email indexes
            students.create_index("email", unique=True)
            mentors.create_index("email", unique=True)
            admins.create_index("email", unique=True)
            daily_updates.create_index("student_email")

            # Alert indexes
            alerts.create_index("student_email")
            alerts.create_index("mentor_name")

            # Mental health indexes (for graphs)
            mental_health.create_index("student_email")
            mental_health.create_index("created_at")

            # Daily updates index
            daily_updates.create_index("date")

            print("✓ Database indexes verified successfully")
        except Exception as e:
            print(f"⚠ Index creation skipped (non-fatal): {e}")
    else:
        print("⚠ ALERT: Database is currently offline. Skipping index verification.")

except (ConnectionFailure, ServerSelectionTimeoutError) as e:
    print("✗ MongoDB connection failed")
    print(e)