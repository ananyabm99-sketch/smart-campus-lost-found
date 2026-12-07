from auth.security import create_access_token, verify_access_token

# Sample user information
user_data = {
    "sub": "student123",
    "role": "student"
}

# Generate token
token = create_access_token(user_data)

print("Generated JWT:")
print(token)

# Verify token
decoded_data = verify_access_token(token)

print("\nDecoded token data:")
print(decoded_data)

# Check user identity
print("\nUser ID:", decoded_data["sub"])
print("Role:", decoded_data["role"])