const METADATA_LABELS = {
    date_captured: "Date captured",
    location: "Location",
    participants: "Participants",
};

async function loadReport() {
    const errorEl = document.getElementById("error");
    errorEl.hidden = true;

    let data;
    try {
        const resp = await fetch("/api/analysis");
        if (!resp.ok) {
            const body = await resp.json().catch(() => ({}));
            throw new Error(body.error || `Server returned ${resp.status}`);
        }
        data = await resp.json();
    } catch (err) {
        errorEl.textContent = `Could not load report: ${err.message}`;
        errorEl.hidden = false;
        return;
    }

    renderReport(data);
}

function renderReport(data) {
    if (data.institution) document.getElementById("institution").textContent = data.institution;
    if (data.department) document.getElementById("department").textContent = data.department;
    if (data.institution && data.department) {
        document.getElementById("footer-attribution").textContent =
            `${data.institution} · ${data.department}`;
    }

    renderMetadata(data.metadata || {});
    renderRows(data.items || []);

    const ts = data.generated_at ? new Date(data.generated_at) : new Date();
    document.getElementById("footer-timestamp").textContent =
        `Generated ${ts.toLocaleString()}`;
}

function renderMetadata(metadata) {
    const panel = document.getElementById("metadata-panel");
    const dl = document.getElementById("metadata-list");
    dl.replaceChildren();

    const entries = Object.entries(metadata);
    if (entries.length === 0) {
        panel.hidden = true;
        return;
    }
    panel.hidden = false;

    for (const [key, value] of entries) {
        const dt = document.createElement("dt");
        dt.textContent = METADATA_LABELS[key] || key;
        const dd = document.createElement("dd");
        dd.textContent = Array.isArray(value) ? value.join(", ") : value;
        dl.append(dt, dd);
    }
}

function renderRows(items) {
    const tbody = document.getElementById("data-rows");
    tbody.replaceChildren();

    items.forEach((item, idx) => {
        const tr = document.createElement("tr");

        const num = document.createElement("td");
        num.className = "col-num";
        num.textContent = idx + 1;

        const name = document.createElement("td");
        name.className = "col-name";
        name.textContent = item.name ?? "";

        const value = document.createElement("td");
        value.className = "col-value";
        value.textContent = item.value ?? "";

        const units = document.createElement("td");
        units.className = "col-units";
        const dim = item.dimension ?? "";
        units.textContent = dim === "n/a" ? "" : dim;

        const notes = document.createElement("td");
        notes.className = "col-notes";
        notes.textContent = item.help ?? "";

        tr.append(num, name, value, units, notes);
        tbody.append(tr);
    });
}

function setupActions() {
    document.getElementById("print-btn").addEventListener("click", () => {
        window.print();
    });

    document.getElementById("download-btn").addEventListener("click", async () => {
        try {
            const resp = await fetch("/api/analysis.txt");
            if (!resp.ok) throw new Error(`Server returned ${resp.status}`);
            const blob = await resp.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "sample_analysis.txt";
            document.body.append(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        } catch (err) {
            const errorEl = document.getElementById("error");
            errorEl.textContent = `Could not download report: ${err.message}`;
            errorEl.hidden = false;
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    setupActions();
    loadReport();
});
