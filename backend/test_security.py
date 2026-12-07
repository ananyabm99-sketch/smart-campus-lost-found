from auth.security import hash_password, verify_password

password = "TrovioTest123"

# Generate password hash
hashed = hash_password(password)

print("Original password:", password)
print("Hashed password:", hashed)

# Test correct password
print("Correct password:", verify_password(password, hashed))

# Test incorrect password
print("Wrong password:", verify_password("WrongPassword", hashed))
