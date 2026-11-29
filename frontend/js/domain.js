
const API_URL = "http://127.0.0.1:8000";

const domainInput = document.getElementById("domainInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const message = document.getElementById("domainMessage");

analyzeBtn.addEventListener("click", analyzeDomain);

domainInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") analyzeDomain();
});

async function analyzeDomain() {
    const domain = domainInput.value.trim()
        .replace(/^https?:\/\//i, "")
        .replace(/\/.*$/, "");

    if (!/^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/.test(domain)) {
        message.textContent = "Please enter a valid public domain, e.g. example.com";
        return;
    }

    message.textContent = "Connecting to the analysis service...";
    analyzeBtn.disabled = true;

    try {
        const response = await fetch(
            `${API_URL}/api/domain/${encodeURIComponent(domain)}`
        );

        if (!response.ok) {
            throw new Error("Domain API returned an error. Backend connection or endpoint needs checking.");
        }

        const data = await response.json();

        document.getElementById("resultDomain").textContent =
            data.domain || domain;

        document.getElementById("resultIP").textContent =
            data.ip || data.ip_address || "Not available";

        document.getElementById("resultDNS").textContent = "Resolved";

        document.getElementById("resultStatus").textContent = "Completed";

        document.getElementById("dnsDetails").textContent =
            JSON.stringify(data, null, 2);

        message.textContent = "Domain analysis completed.";

        // AUTOMATIC INVESTIGATION HISTORY
        const history = JSON.parse(
            localStorage.getItem("shadowtrace_history") || "[]"
        );

        history.unshift({
            type: "Domain Lookup",
            target: domain,
            status: "Completed",
            timestamp: new Date().toISOString()
        });

        localStorage.setItem(
            "shadowtrace_history",
            JSON.stringify(history)
        );

    } catch (error) {
        message.textContent = error.message;
    } finally {
        analyzeBtn.disabled = false;
    }
}

/* IMAGE EVIDENCE PREVIEW */

const evidenceInput = document.getElementById("evidenceInput");
const evidencePreview = document.getElementById("evidencePreview");

const selectedEvidence = [];

evidenceInput.addEventListener("change", () => {
    for (const file of evidenceInput.files) {
        if (!file.type.startsWith("image/")) continue;

        if (file.size > 5 * 1024 * 1024) {
            message.textContent = "Each image must be under 5 MB.";
            continue;
        }

        if (selectedEvidence.length >= 10) {
            message.textContent = "Maximum 10 images allowed.";
            break;
        }

        selectedEvidence.push(file);
    }

    renderEvidence();
    evidenceInput.value = "";
});

function renderEvidence() {
    evidencePreview.innerHTML = "";

    selectedEvidence.forEach((file, index) => {
        const item = document.createElement("div");
        item.className = "evidence-item";

        const img = document.createElement("img");
        const url = URL.createObjectURL(file);

        img.src = url;
        img.alt = file.name;

        img.onload = () => URL.revokeObjectURL(url);

        const name = document.createElement("p");
        name.textContent = file.name;

        const remove = document.createElement("button");
        remove.textContent = "REMOVE";
        remove.type = "button";

        remove.addEventListener("click", () => {
            selectedEvidence.splice(index, 1);
            renderEvidence();
        });

        item.append(img, name, remove);
        evidencePreview.appendChild(item);
    });
}
