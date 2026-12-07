import os

from dotenv import load_dotenv
from pymongo import MongoClient

# Load environment variables
load_dotenv()

# MongoDB configuration
MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME", "trovio")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI is missing from .env")

# Connect to MongoDB
client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)

db = client[DATABASE_NAME]


def check_database_connection():
    client.admin.command("ping")
    return True


# MongoDB collections
users_collection = db["users"]
items_collection = db["items"]
claims_collection = db["claims"]
notifications_collection = db["notifications"]
messages_collection = db["messages"]


# Prevent duplicate student accounts
def create_user_indexes():
    users_collection.create_index("email", unique=True)
    users_collection.create_index("usn", unique=True)
