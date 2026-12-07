from models.item import ItemCreate

# Test 1: Valid lost item
lost_item = ItemCreate(
    item_name="Black Laptop",
    category="Electronics",
    type="lost",
    location="College Library",
    date="2026-12-05",
    description="Black Dell laptop with a charger",
)

print("Lost item validation successful!")

# Test 2: Valid found item
found_item = ItemCreate(
    item_name="Blue Water Bottle",
    category="Accessories",
    type="found",
    location="College Canteen",
    date="2026-12-05",
    description="Blue bottle with a steel cap",
    private_clue="Small sticker at the bottom",
)

print("Found item validation successful!")

# Test 3: Found item without private clue
try:
    invalid_item = ItemCreate(
        item_name="Black Bag",
        category="Accessories",
        type="found",
        location="College Library",
        date="2026-12-05",
        description="Black backpack found in library"
    )

    print("ERROR: Invalid item was accepted!")

except Exception as error:
    print("Correctly rejected:", error)
