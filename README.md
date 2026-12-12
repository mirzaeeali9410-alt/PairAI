# PairAI 2.0
Original branding retained. GitHub Pages supports the lexical preview only; Python requires a server.

## Run real semantic analysis
Install Python 3.10+ and run `pip install -r requirements.txt`, then `python server.py`. Open http://127.0.0.1:8000. First startup downloads the pretrained MiniLM model; internet access or a locally cached model is needed. Set PAIRAI_MODEL to a compatible local SentenceTransformer directory to avoid downloads. No team model was supplied. The 0.75 threshold is provisional; cosine similarity is not a probability.

Optional: set OPENAI_API_KEY on the server (never in JavaScript) for question rewrites and answer comparison. These features send questions to the configured external model and may incur costs. Without it, they are explicitly unavailable. For public deployment add authentication/rate limiting before enabling paid APIs.

Evaluate with `python evaluate.py heldout.csv` (columns question1, question2, is_duplicate; labels 0 or 1). Use a separate held-out test set. metrics.json is generated from real measurements, not invented. Word importance is a removal-based score change for question 1; relationships use isolated token embeddings, not attention.

## Deploy
Use a Python-capable Linux host with sufficient RAM, model files and HTTPS. Run `gunicorn --timeout 120 --workers 1 --bind 0.0.0.0:8000 server:app` behind an HTTPS reverse proxy. Access from Iran must be tested on the intended network. GitHub Pages cannot run Python. For static hosting other than GitHub Pages, set apiBaseUrl to an empty string in config.js to enable preview. For a separate backend, configure its URL and appropriate CORS rules. History stays in the browser; Clear history removes it.

## Project title and objective
**PairAI — Two Questions. One Meaning.** (Duplicate Question Detective)

The goal is to determine whether two questions express the same meaning, identify differences in wording and intent, and explain the comparison through an interactive interface.

## Libraries and tools
| Library / tool | Purpose |
| --- | --- |
| Flask | Python web server and analysis API |
| sentence-transformers | Pretrained sentence and word embeddings |
| NumPy | Vector operations and token matching |
| scikit-learn | Accuracy, precision, recall, F1 and confusion matrix |
| OpenAI | Optional answer comparison and question rewriting |
| Gunicorn | Production web server |
| HTML, CSS, JavaScript | Responsive interface and visualizations |
| GitHub Pages | Static preview hosting |

Python standard-library modules include os, re, json, pathlib, csv, sys and time. They do not require pip installation.

## Project workflow
1. Collect labeled question pairs and prepare a separate evaluation CSV (dataset not included).
2. Enter two questions in the interface and validate their lengths.
3. Encode both questions with the pretrained all-MiniLM-L6-v2 model.
4. Calculate cosine similarity and compare it with the provisional threshold of 0.75.
5. Match token embeddings and estimate word importance by removing words and recomputing similarity.
6. Display the score, animated relationships and importance values.
7. Optionally generate rewrites and compare answers through the configured language model.
8. Evaluate on held-out labeled data and report measured metrics.

## Algorithms
- SentenceTransformer / MiniLM: pretrained transformer-based semantic embeddings; no custom training is included.
- Cosine similarity: normalized vector dot product.
- Threshold-based binary classification: similar or different/uncertain.
- Token matching: highest cosine similarity between isolated word embeddings.
- Removal-based importance: change in similarity after removing a word.
- Jaccard similarity: shared keywords divided by unique keywords in the static preview.

## Project files
- `index.html`, `styles.css`, `app.js`: user interface.
- `config.js`: API connection settings.
- `server.py`: semantic analysis and optional language model integration.
- `evaluate.py`: held-out dataset evaluation.
- `requirements.txt`: external Python dependencies.
- `assets/`: project branding.

## Current limitations
The static preview is not semantic AI. The default pretrained model is primarily intended for English. No labeled dataset, trained team model, measured evaluation results or deployed backend URL was supplied. The optional language model needs server-side credentials. Word importance and token relationships are approximate explanations, not transformer attention weights.
