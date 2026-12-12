from .similarity import compare, get_embeddings


REVIEW_STATUSES = {"Suspicious", "Highly Similar"}


def classify(result):
    score = result["final_score"]
    semantic = result["semantic_score"]
    length = result.get("length", 0)

    if length < 5:
        result["status"] = "Ignore"
        result["reason"] = "Text too short to evaluate"
        return result

    # 🔥 SMART LOGIC (FIXED)
    if score >= 85 or semantic >= 90:
        status = "Highly Similar"
        reason = "Strong similarity detected (possible copying)"
    elif score >= 60 or semantic >= 75:
        status = "Suspicious"
        reason = "Moderate similarity detected"
    else:
        status = "Normal"
        reason = "No significant similarity"

    result["status"] = status
    result["reason"] = reason

    return result


def analyze_pairs(texts):
    """Compute each unordered pair once for both the matrix and report."""
    size = len(texts)
    matrix = [[100.0 if i == j else 0.0 for j in range(size)] for i in range(size)]
    embeddings = get_embeddings(texts)
    flagged = []
    for i, text in enumerate(texts):
        for j in range(i + 1, size):
            result = classify(compare(text, texts[j], embeddings[i], embeddings[j]))
            matrix[i][j] = matrix[j][i] = result["final_score"]
            if result["status"] in REVIEW_STATUSES:
                flagged.append((i, j, result))
    return matrix, flagged
