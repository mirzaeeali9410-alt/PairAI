// Set apiBaseUrl only after your team provides the deployed Python API URL.
// Example local development: "http://127.0.0.1:8000"
window.PAIRAI_CONFIG = {
  apiBaseUrl: location.hostname.endsWith('github.io') || location.protocol === 'file:' ? '' : location.origin,
  analyzePath: "/api/analyze"
};
