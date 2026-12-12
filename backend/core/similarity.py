from difflib import SequenceMatcher

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .encoder import get_model


def get_embeddings(texts):
    if not texts:
        return []
    encoder = get_model()
    documents = [list(encoder.chunks(text)) for text in texts]
    vectors = encoder.encode([chunk for document in documents for chunk in document])
    result = []
    start = 0
    for document in documents:
        end = start + len(document)
        result.append(vectors[start:end])
        start = end
    return result


# =========================
# 🔹 TF-IDF
# =========================
def tfidf_similarity(text1, text2):
    vectorizer = TfidfVectorizer()
    analyze = vectorizer.build_analyzer()
    if not analyze(text1) and not analyze(text2):
        return 0.0
    vectors = vectorizer.fit_transform([text1, text2])
    score = cosine_similarity(vectors[0], vectors[1])[0][0]
    return round(score * 100, 2)


# =========================
# 🔹 SEMANTIC (FIXED)
# =========================
def semantic_similarity_from_embeddings(e1, e2):
    scores = cosine_similarity(e1, e2).clip(0, 1)
    # Balance the best local match against coverage in both directions.
    coverage = (scores.max(axis=0).mean() + scores.max(axis=1).mean()) / 2
    return round(float(0.6 * coverage + 0.4 * scores.max()) * 100, 2)


# =========================
# 🔹 NGRAM
# =========================
def ngram_similarity(text1, text2, n=3):
    tokens1 = text1.split()
    tokens2 = text2.split()

    ngrams1 = set(zip(*(tokens1[i:] for i in range(n))))
    ngrams2 = set(zip(*(tokens2[i:] for i in range(n))))

    if not ngrams1 or not ngrams2:
        return 0.0

    intersection = ngrams1 & ngrams2
    union = ngrams1 | ngrams2

    return round((len(intersection) / len(union)) * 100, 2)


# =========================
# 🔹 MATCHED SENTENCES
# =========================
def simple_sentence_split(text):
    return [s.strip() for s in text.split('.') if len(s.strip()) > 5]


def get_matched_sentences(text1, text2):
    sents1 = simple_sentence_split(text1)
    sents2 = simple_sentence_split(text2)

    matches = []

    for s1 in sents1:
        for s2 in sents2:
            if SequenceMatcher(None, s1, s2).ratio() > 0.7:
                if s1 not in matches:
                    matches.append(s1)

    return matches


# =========================
# 🔹 MAIN COMPARE (UPDATED)
# =========================
def compare(text1, text2, emb1, emb2):
    tfidf = tfidf_similarity(text1, text2)
    semantic = semantic_similarity_from_embeddings(emb1, emb2)
    ngram = ngram_similarity(text1, text2)

    length = min(len(text1.split()), len(text2.split()))

    # ✅ SAME LOGIC (UNCHANGED)
    if length < 5:
        final_score = semantic
    elif length < 15:
        final_score = (0.2 * tfidf) + (0.2 * ngram) + (0.6 * semantic)
    else:
        final_score = (0.3 * tfidf) + (0.3 * ngram) + (0.4 * semantic)

    return {
        "tfidf_score": tfidf,
        "semantic_score": semantic,
        "ngram_score": ngram,
        "final_score": round(final_score, 2),
        "matched_sentences": get_matched_sentences(text1, text2),
        "length": length
    }