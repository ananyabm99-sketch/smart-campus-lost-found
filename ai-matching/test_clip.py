
from transformers import CLIPModel, CLIPProcessor
from PIL import Image
import torch

MODEL_NAME = "openai/clip-vit-base-patch32"

print("Loading CLIP...")

model = CLIPModel.from_pretrained(MODEL_NAME)
processor = CLIPProcessor.from_pretrained(MODEL_NAME)

model.eval()

images = [
    Image.open("ai-matching/sample_images/water_bottle.jpg").convert("RGB"),
    Image.open("ai-matching/sample_images/backpack.jpg").convert("RGB"),
    Image.open("ai-matching/sample_images/notebook.jpg").convert("RGB")
]

labels = ["water bottle", "backpack", "notebook"]

inputs = processor(
    text=labels,
    images=images,
    return_tensors="pt",
    padding=True
)

with torch.no_grad():
    outputs = model(**inputs)

scores = outputs.logits_per_image.softmax(dim=1)

for i, item in enumerate(labels):
    print(f"\nImage: {item}")
    for j, label in enumerate(labels):
        print(f"{label}: {scores[i][j].item():.4f}")

print("\nCLIP image matching test completed!")
