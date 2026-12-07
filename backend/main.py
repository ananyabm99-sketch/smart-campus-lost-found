from bson import ObjectId
from bson.errors import InvalidId
from models.claim import ClaimCreate
from database import claims_collection
from fastapi import Depends
from auth.dependencies import get_current_user
from models.user import UserCreate, UserLogin
from auth.security import verify_password, create_access_token
from pymongo.errors import DuplicateKeyError
from models.user import UserCreate
from auth.security import hash_password
from database import users_collection, create_user_indexes
from fastapi import FastAPI, HTTPException
from database import check_database_connection, items_collection
from models.item import ItemCreate
from typing import Optional, Literal

app = FastAPI(
    title="TROVIO API",
    description="Backend for Smart Campus Lost and Found",
    version="1.0.0",
)


@app.get("/")
def home():
    return {"message": "Welcome to TROVIO Backend", "status": "running"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "application": "TROVIO"}


@app.get("/health/db")
def database_health():
    try:
        check_database_connection()
        return {"status": "connected", "database": "trovio"}

    except Exception:
        raise HTTPException(status_code=503, detail="Database connection failed")


@app.post("/items/")
def create_item(item: ItemCreate, current_user: dict = Depends(get_current_user)):
    try:
        item_data = item.model_dump(mode="json")
        item_data["reported_by"] = current_user["_id"]

        result = items_collection.insert_one(item_data)

        return {
            "message": "Item reported successfully",
            "item_id": str(result.inserted_id),
        }

    except Exception:
        raise HTTPException(status_code=500, detail="Failed to save item")


@app.get("/items/")
def get_items():
    try:
        # Public users can retrieve only Lost Items
        query = {"type": "lost"}

        # Exclude private ownership clues
        items = items_collection.find(query, {"private_clue": 0})

        item_list = []

        for item in items:
            item["_id"] = str(item["_id"])
            item_list.append(item)

        return {"items": item_list}

    except Exception:
        raise HTTPException(status_code=500, detail="Failed to retrieve items")


@app.post("/auth/register", status_code=201)
def register_student(user: UserCreate):
    try:
        # Ensure unique indexes exist
        create_user_indexes()

        # Hash the student's password
        hashed_password = hash_password(user.password)

        # Prepare student data
        user_data = {
            "full_name": user.full_name,
            "usn": user.usn.strip().upper(),
            "email": str(user.email).strip().lower(),
            "hashed_password": hashed_password,
            "role": "student",
            "is_verified": False,
        }

        # Save student in MongoDB
        result = users_collection.insert_one(user_data)

        return {
            "message": "Registration successful. Verification pending.",
            "user_id": str(result.inserted_id),
            "is_verified": False,
        }

    except DuplicateKeyError:
        raise HTTPException(
            status_code=409, detail="Email or USN is already registered"
        )

    except Exception:
        raise HTTPException(status_code=500, detail="Registration failed")


@app.post("/auth/login")
def login_student(user: UserLogin):
    try:
        # Find student using email
        student = users_collection.find_one({"email": str(user.email).strip().lower()})

        # Check whether student exists
        if not student:
            raise HTTPException(status_code=401, detail="Invalid email or password")

        # Verify password
        if not verify_password(user.password, student["hashed_password"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        # Check account verification
        if not student.get("is_verified", False):
            raise HTTPException(
                status_code=403, detail="Account verification is pending"
            )

        # Generate JWT token
        access_token = create_access_token(
            {"sub": str(student["_id"]), "role": student["role"]}
        )

        return {
            "message": "Login successful",
            "access_token": access_token,
            "token_type": "bearer",
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(status_code=500, detail="Login failed")


@app.get("/auth/me")
def get_my_profile(current_user: dict = Depends(get_current_user)):
    return {
        "message": "Authenticated successfully",
        "student": {
            "id": current_user["_id"],
            "full_name": current_user["full_name"],
            "email": current_user["email"],
            "usn": current_user["usn"],
            "role": current_user["role"],
        },
    }


@app.get("/items/mine")
def get_my_items(current_user: dict = Depends(get_current_user)):
    try:
        query = {"reported_by": current_user["_id"]}

        items = items_collection.find(query, {"private_clue": 0})

        item_list = []

        for item in items:
            item["_id"] = str(item["_id"])
            item_list.append(item)

        return {"items": item_list}

    except Exception:
        raise HTTPException(status_code=500, detail="Failed to retrieve your items")


@app.post("/claims/", status_code=201)
def create_claim(claim: ClaimCreate, current_user: dict = Depends(get_current_user)):
    try:
        if not ObjectId.is_valid(claim.item_id):
            raise HTTPException(status_code=400, detail="Invalid item ID")

        item = items_collection.find_one(
            {"_id": ObjectId(claim.item_id), "type": "found"}
        )

        if not item:
            raise HTTPException(status_code=404, detail="Found item not found")

        claim_data = {
            "item_id": claim.item_id,
            "claimed_by": current_user["_id"],
            "ownership_proof": claim.ownership_proof,
            "status": "pending",
        }

        result = claims_collection.insert_one(claim_data)

        return {
            "message": "Claim submitted successfully",
            "claim_id": str(result.inserted_id),
            "status": "pending",
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to submit claim")


@app.get("/claims/mine")
def get_my_claims(current_user: dict = Depends(get_current_user)):
    try:
        claims = claims_collection.find(
            {"claimed_by": current_user["_id"]}, {"ownership_proof": 0}
        )

        claim_list = []

        for claim in claims:
            claim["_id"] = str(claim["_id"])
            claim_list.append(claim)

        return {"claims": claim_list}

    except Exception:
        raise HTTPException(status_code=500, detail="Failed to retrieve claims")


@app.patch("/items/{item_id}/resolve")
def resolve_item(item_id: str, current_user: dict = Depends(get_current_user)):
    try:
        if not ObjectId.is_valid(item_id):
            raise HTTPException(status_code=400, detail="Invalid item ID")

        result = items_collection.update_one(
            {
                "_id": ObjectId(item_id),
                "reported_by": current_user["_id"],
                "type": "lost",
                "status": {"$ne": "resolved"},
            },
            {"$set": {"status": "resolved"}},
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=404, detail="Lost item not found or already resolved"
            )

        return {"message": "Item marked as recovered", "status": "resolved"}

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to update item status")
