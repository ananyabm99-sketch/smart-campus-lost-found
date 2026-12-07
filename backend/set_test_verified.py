from database import users_collection

result = users_collection.update_one(
    {"email": "teststudent@example.com"}, {"$set": {"is_verified": False}}
)

print("Matched:", result.matched_count)
print("Modified:", result.modified_count)
