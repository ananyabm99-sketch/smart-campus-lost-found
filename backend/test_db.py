

from database import check_database_connection, db

try:
    if check_database_connection():
        print("MongoDB connected successfully!")
        print("Database name:", db.name)

except Exception as error:
    print("MongoDB connection failed!")
    print("Error:", error)
