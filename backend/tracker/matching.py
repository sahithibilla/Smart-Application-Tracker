"""
Resume-to-job-description matching using Sentence Transformers.

Loaded once at module import so the model isn't reloaded on every request.
"""
from functools import lru_cache
from sentence_transformers import SentenceTransformer, util


@lru_cache(maxsize=1)
def get_model():
    # Small, fast, good-enough model for semantic similarity on short text.
    return SentenceTransformer("all-MiniLM-L6-v2")


def match_bullets_to_jd(job_description: str, bullets: list[str]) -> dict:
    """
    Encodes the job description and each resume bullet, scores cosine similarity,
    and returns an overall match score plus the top-ranked bullets.
    """
    if not job_description.strip() or not bullets:
        return {"match_score": 0.0, "top_bullets": []}

    model = get_model()
    jd_embedding = model.encode(job_description, convert_to_tensor=True)
    bullet_embeddings = model.encode(bullets, convert_to_tensor=True)

    scores = util.cos_sim(jd_embedding, bullet_embeddings)[0]  # shape: (num_bullets,)
    scored = sorted(
        zip(bullets, scores.tolist()), key=lambda pair: pair[1], reverse=True
    )

    top_bullets = [
        {"text": text, "score": round(score, 4)} for text, score in scored[:5]
    ]
    overall_score = round(sum(s for _, s in scored) / len(scored), 4)

    return {"match_score": overall_score, "top_bullets": top_bullets}
