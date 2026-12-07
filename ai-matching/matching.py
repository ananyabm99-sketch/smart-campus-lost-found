
from datetime import datetime
from pathlib import Path

import torch
import cv2
from PIL import Image
from transformers import CLIPModel, CLIPProcessor
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity


# Load AI models
print("Loading AI models...")

CLIP_NAME = "openai/clip-vit-base-patch32"

clip_model = CLIPModel.from_pretrained(CLIP_NAME)
clip_processor = CLIPProcessor.from_pretrained(CLIP_NAME)
clip_model.eval()

text_model = SentenceTransformer("all-MiniLM-L6-v2")

print("AI models loaded successfully!")



def compare_text(lost_text, found_text):
    """Compare two item descriptions using Sentence Transformers."""

    embeddings = text_model.encode([lost_text, found_text])

    score = cosine_similarity(
        [embeddings[0]],
        [embeddings[1]]
    )[0][0]

    return max(0.0, min(1.0, float(score)))


def compare_category(lost_category, found_category):
    """Compare item categories."""

    return 1.0 if lost_category.lower() == found_category.lower() else 0.0

def compare_images(lost_photo, found_photo):
    """Compare two item photographs using CLIP image embeddings."""

    images = [
        Image.open(lost_photo).convert("RGB"),
        Image.open(found_photo).convert("RGB")
    ]

    inputs = clip_processor(
        images=images,
        return_tensors="pt"
    )

    with torch.no_grad():
        output = clip_model.get_image_features(**inputs)

    features = output.pooler_output if hasattr(
        output, "pooler_output"
    ) else output

    features = features / features.norm(dim=-1, keepdim=True)

    score = torch.sum(features[0] * features[1]).item()

    return max(0.0, min(1.0, score))


def compare_time(lost_date, lost_time, found_date, found_time):
    """Check whether lost and found reports have a sensible time order."""

    lost_datetime = datetime.strptime(
        f"{lost_date} {lost_time}", "%Y-%m-%d %H:%M"
    )

    found_datetime = datetime.strptime(
        f"{found_date} {found_time}", "%Y-%m-%d %H:%M"
    )

    if found_datetime < lost_datetime:
        return 0.0

    hours = (found_datetime - lost_datetime).total_seconds() / 3600

    return max(0.0, 1.0 - hours / (24 * 30))


def compare_location(lost_location, found_location):
    """Basic location comparison. Exact campus mapping can be added later."""

    lost = lost_location.strip().lower()
    found = found_location.strip().lower()

    if lost == found:
        return 1.0

    if lost in found or found in lost:
        return 0.7

    return 0.0

def match_reports(lost_report, found_report):
    """Compare a lost report with a found report."""

    image_score = compare_images(
        lost_report["photo"],
        found_report["photo"]
    )

    sift_score = compare_image_features(
        lost_report["photo"],
        found_report["photo"]
    )

    lost_description = (
        lost_report["item_name"] + " " +
        lost_report["description"]
    )

    found_description = (
        found_report["item_name"] + " " +
        found_report["description"]
    )

    text_score = compare_text(
        lost_description,
        found_description
    )

    category_score = compare_category(
        lost_report["category"],
        found_report["category"]
    )

    time_score = compare_time(
        lost_report["date"],
        lost_report["time"],
        found_report["date"],
        found_report["time"]
    )

    location_score = compare_location(
        lost_report["location"],
        found_report["location"]
    )

    final_score = (
        image_score * 0.40 +
        sift_score * 0.10 +
        text_score * 0.35 +
        category_score * 0.10 +
        time_score * 0.025 +
        location_score * 0.025
    )
    if category_score == 0.0:
        decision = "UNLIKELY MATCH"
    elif image_score < 0.30 and text_score < 0.40:
        decision = "UNLIKELY MATCH"
    elif sift_score < 0.05 and final_score >= 0.75:
        decision = "NEEDS VERIFICATION"
    elif final_score >= 0.75:
        decision = "POTENTIAL MATCH"
    elif final_score >= 0.50:
        decision = "NEEDS VERIFICATION"
    else:
        decision = "UNLIKELY MATCH"
    
    return {
        "image_score": round(image_score, 4),
        "sift_score": round(sift_score, 4),
        "description_score": round(text_score, 4),
        "category_score": round(category_score, 4),
        "time_score": round(time_score, 4),
        "location_score": round(location_score, 4),
        "combined_score": round(final_score, 4),
        "decision": decision
    }


def compare_image_features(lost_photo, found_photo):
    """Compare distinctive visual features using OpenCV SIFT."""

    image1 = cv2.imread(str(lost_photo), cv2.IMREAD_GRAYSCALE)
    image2 = cv2.imread(str(found_photo), cv2.IMREAD_GRAYSCALE)

    if image1 is None or image2 is None:
        raise ValueError("Could not load one or both images.")

    sift = cv2.SIFT_create()

    keypoints1, descriptors1 = sift.detectAndCompute(image1, None)
    keypoints2, descriptors2 = sift.detectAndCompute(image2, None)

    if descriptors1 is None or descriptors2 is None:
        return 0.0

    matcher = cv2.BFMatcher()
    matches = matcher.knnMatch(descriptors1, descriptors2, k=2)

    good_matches = [
        m for m, n in matches
        if m.distance < 0.75 * n.distance
    ]

    return len(good_matches) / max(
        1, min(len(keypoints1), len(keypoints2))
    )
