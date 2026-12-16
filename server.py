import os
import re
import json
import numpy as np
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from fastembed import TextEmbedding

app = Flask(__name__)

CORS(app, resources={
    r"/api/*": {
        "origins": "https://mirzaeeali9410-alt.github.io"
    }
})

print("Loading PairAI semantic model...")
model = TextEmbedding(model_name="sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
print("PairAI model loaded!")

THRESHOLD = float(os.getenv("PAIRAI_THRESHOLD", "0.75"))


def encode(texts):
    prepared = ["query: " + text for text in texts]
    return np.array(list(model.embed(prepared)))


def compare(a, b):
    vectors = encode([a, b])
    return float(vectors[0] @ vectors[1])


@app.get("/")
def home():
    return send_from_directory(".", "index.html")


@app.get("/<path:name>")
def static_file(name):
    if name in ("app.js", "styles.css", "config.js", "metrics.json") or name == "assets/pairai-logo.jpg":
        return send_from_directory(".", name)
    return "", 404


@app.post("/api/analyze")
def analyze():
    data = request.get_json(silent=True) or {}
    a = data.get("question1", "")
    b = data.get("question2", "")

    if not all(isinstance(x, str) and 0 < len(x.strip()) <= 700 for x in (a, b)):
        return jsonify(error="Two questions of 1–700 characters required"), 400

    score = compare(a, b)

    wa = list(dict.fromkeys(re.findall(r"\w+", a.lower())))[:24]
    wb = list(dict.fromkeys(re.findall(r"\w+", b.lower())))[:24]

    links = []
    if wa and wb:
        x = encode(wa)
        y = encode(wb)
        matrix = x @ y.T

        for i, word in enumerate(wa):
            j = int(np.argmax(matrix[i]))
            similarity = float(matrix[i, j])
            if similarity >= 0.35:
                links.append({
                    "a": word,
                    "b": wb[j],
                    "score": similarity
                })

    variants = [
        re.sub(r"\b" + re.escape(word) + r"\b", "", a, flags=re.I)
        for word in wa
    ]

    importance = []
    if variants:
        vectors = encode(variants + [b])
        importance = [
            {
                "word": word,
                "delta": float((score - vector @ vectors[-1]) * 100)
            }
            for word, vector in zip(wa, vectors[:-1])
        ]
        importance.sort(key=lambda item: abs(item["delta"]), reverse=True)

    out = {
        "mode": "semantic",
        "similarity": round(max(0, score) * 100, 1),
        "verdict": "Similar meaning" if score >= THRESHOLD else "Different or uncertain meaning",
        "summary": "Multilingual semantic embedding cosine similarity, not a calibrated probability.",
        "shared_intent": "Related terms: " + ", ".join(
            link["a"] + " / " + link["b"] for link in links[:8]
        ),
        "differences": "Unmatched wording: " + ", ".join(set(wb) - set(wa)),
        "why": "Threshold is provisional until evaluated on labeled data.",
        "links": links,
        "importance": importance
    }

    return jsonify(out)


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 8000))
    )