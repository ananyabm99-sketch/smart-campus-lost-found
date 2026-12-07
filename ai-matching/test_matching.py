
from matching import match_reports

# Test 1: Same image compared with itself
lost_report = {
    "photo": "ai-matching/sample_images/water_bottle.jpg",
    "item_name": "Water Bottle",
    "category": "Electronics",
    "description": "Black reusable water bottle",
    "date": "2026-12-05",
    "time": "10:00",
    "location": "College Library"
}

found_report = {
    "photo": "ai-matching/sample_images/water_bottle.jpg",
    "item_name": "Water Bottle",
    "category": "Electronics",
    "description": "Black reusable water bottle",
    "date": "2026-12-05",
    "time": "11:00",
    "location": "College Library"
}

print("\nTEST 1: Same photograph")
result = match_reports(lost_report, found_report)

for key, value in result.items():
    print(f"{key}: {value}")


# Test 2: Different item photographs
found_report["photo"] = "ai-matching/sample_images/backpack.jpg"
found_report["item_name"] = "Backpack"
found_report["category"] = "Bags"
found_report["description"] = "Blue school backpack"

print("\nTEST 2: Different photographs")
result = match_reports(lost_report, found_report)

for key, value in result.items():
    print(f"{key}: {value}")
# Test 3: Two different photographs of water bottles
found_report["photo"] = "ai-matching/sample_images/water_bottle_2.png"
found_report["item_name"] = "Water Bottle"
found_report["category"] = "Electronics"
found_report["description"] = "Lavender reusable water bottle"

print("\nTEST 3: Different water bottle photographs")
result = match_reports(lost_report, found_report)

for key, value in result.items():
    print(f"{key}: {value}")
