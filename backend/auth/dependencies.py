from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from bson import ObjectId
from bson.errors import InvalidId

from database import users_collection
from auth.security import verify_access_token

# Extract Bearer token from request headers
bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
):
    # Check whether token was provided
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        # Verify token and decode its contents
        payload = verify_access_token(credentials.credentials)

        # Extract student ID from token
        student_id = payload.get("sub")

        if not student_id:
            raise ValueError("Missing student ID")

        # Find student in MongoDB
        student = users_collection.find_one(
            {"_id": ObjectId(student_id)}, {"hashed_password": 0}
        )

        if not student:
            raise HTTPException(status_code=401, detail="Student account not found")

        # Only verified students can access protected routes
        if not student.get("is_verified", False):
            raise HTTPException(
                status_code=403, detail="Account verification is pending"
            )
        # Convert MongoDB ObjectId to string
        student["_id"] = str(student["_id"])

        return student

    except HTTPException:
        raise

    except (ValueError, InvalidId, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )
