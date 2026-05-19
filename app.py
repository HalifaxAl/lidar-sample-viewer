import json
from datetime import datetime
from flask import Flask, jsonify, send_from_directory, Response

import config

app = Flask(__name__, static_folder="static", static_url_path="/static")


def load_analysis():
    with open(config.DATA_FILE, "r", encoding="utf-8") as fh:
        raw = json.load(fh)

    metadata = {}
    items = []
    for entry in raw:
        if entry.get("type") == "metadata":
            metadata = {k: v for k, v in entry.items() if k != "type"}
        else:
            items.append(entry)
    return metadata, items


def format_text_report(metadata, items):
    lines = []
    lines.append(config.INSTITUTION)
    lines.append(config.DEPARTMENT)
    lines.append("=" * 60)
    lines.append("Sample Analysis Report")
    lines.append("")
    lines.append(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    lines.append("")

    if metadata:
        lines.append("Sample Metadata")
        lines.append("-" * 60)
        if "date_captured" in metadata:
            lines.append(f"  Date captured : {metadata['date_captured']}")
        if "location" in metadata:
            lines.append(f"  Location      : {metadata['location']}")
        if "participants" in metadata:
            participants = metadata["participants"]
            if isinstance(participants, list):
                participants = ", ".join(participants)
            lines.append(f"  Participants  : {participants}")
        lines.append("")

    lines.append("Measurements")
    lines.append("-" * 60)
    lines.append(f"  {'#':>3}  {'Measurement':<32} {'Value':>10}  {'Units':<12}")
    for idx, item in enumerate(items, start=1):
        name = item.get("name", "")
        value = item.get("value", "")
        units = item.get("dimension", "")
        lines.append(f"  {idx:>3}  {name:<32} {value:>10}  {units:<12}")
    lines.append("")

    return "\n".join(lines) + "\n"


@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/analysis")
def api_analysis():
    try:
        metadata, items = load_analysis()
    except FileNotFoundError:
        return jsonify({"error": f"Data file not found: {config.DATA_FILE}"}), 500
    except json.JSONDecodeError as exc:
        return jsonify({"error": f"Data file is not valid JSON: {exc}"}), 500

    return jsonify({
        "institution": config.INSTITUTION,
        "department": config.DEPARTMENT,
        "metadata": metadata,
        "items": items,
        "generated_at": datetime.now().isoformat(timespec="seconds"),
    })


@app.route("/api/analysis.txt")
def api_analysis_txt():
    try:
        metadata, items = load_analysis()
    except (FileNotFoundError, json.JSONDecodeError) as exc:
        return Response(f"Error: {exc}\n", status=500, mimetype="text/plain")

    text = format_text_report(metadata, items)
    return Response(
        text,
        mimetype="text/plain",
        headers={"Content-Disposition": "attachment; filename=sample_analysis.txt"},
    )


if __name__ == "__main__":
    app.run(host=config.HOST, port=config.PORT, debug=config.DEBUG)
