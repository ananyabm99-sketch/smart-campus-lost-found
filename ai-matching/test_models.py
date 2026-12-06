

from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

print("Loading text model...")

model = SentenceTransformer("all-MiniLM-L6-v2")

description1 = "Black water bottle with a silver metal lid"
description2 = "Dark reusable bottle with a metallic cap"
description3 = "Blue leather school backpack"

embeddings = model.encode([
    description1,
    description2,
    description3
])

similarity = cosine_similarity(embeddings)

print("\nSimilarity between descriptions:")
print(f"Description 1 vs 2: {similarity[0][1]:.4f}")
print(f"Description 1 vs 3: {similarity[0][2]:.4f}")

print("\nText similarity test completed!")
