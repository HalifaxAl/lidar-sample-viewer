# LiDAR Sample Analysis Viewer

Web viewer for LiDAR sample analysis results.

**Dalhousie University — Department of Cosmic Ray Isotope Sciences**

## Quick start

```bash
cd /home/alexg/GTG/Project1/web
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Then open <http://localhost:5000>.

## Layout

- `app.py` — Flask backend. Routes: `/`, `/api/analysis`, `/api/analysis.txt`.
- `config.py` — file paths and server settings.
- `static/` — frontend (`index.html`, `style.css`, `print.css`, `app.js`).

The source data file lives at `../LiDAR/sample_analysis/analysis_results` and is read on every request, so edits show up on reload without restarting the server.
