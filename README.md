# PairAI website starter

A responsive static frontend styled from the supplied PairAI logo/theme image.

## Files
- `index.html` — page structure
- `styles.css` — dark navy/black + cyan/violet styling
- `app.js` — UI behavior, examples, and a clearly-labeled local keyword preview
- `config.js` — Python API connection settings
- `assets/pairai-logo.jpg` — supplied logo/theme image

## Preview
Open `index.html` in a browser, or serve this folder using a local static server.

## Connect the Python API
In `config.js`, set `apiBaseUrl` to the reachable backend origin, e.g.
`apiBaseUrl: "https://your-api-host.example"`

The frontend sends:
```json
{"question1":"...","question2":"..."}
```
to `/api/analyze` by default.

Expected JSON response fields:
```json
{
  "verdict": "Related, but constraints differ",
  "similarity": 0.84,
  "summary": "Both questions ask about learning English offline.",
  "shared_intent": "Learn English without internet",
  "differences": ["Question 2 adds a no-cost constraint"],
  "why": "The questions share an intent but differ in an answer-changing condition."
}
```
`similarity` may be a 0–1 score or a 0–100 score. The UI displays it as a percentage; do not describe it as a probability unless the model is calibrated.

## Important
The built-in local preview is only a lightweight keyword overlap demo, not a trained NLP model. The real model must be provided by your team's Python backend. Configure CORS on the backend to allow the published frontend origin. Do not put secret API keys in frontend JavaScript.

This package does not publish or change any live hosting account. Access without VPN depends on the hosting provider, domain, and networks used by reviewers; test from both Iran and the UK before submission.
