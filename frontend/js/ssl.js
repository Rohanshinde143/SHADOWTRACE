
const API_URL = "http://127.0.0.1:8000";

const sslDomain = document.getElementById("sslDomain");
const sslButton = document.getElementById("sslAnalyzeBtn");
const sslMessage = document.getElementById("sslMessage");

sslButton.addEventListener("click", analyzeSSL);

sslDomain.addEventListener("keydown", (event) => {
    if (event.key === "Enter") analyzeSSL();
});

// Convert certificate objects into readable text
function formatSSLValue(value) {
    if (!value) return "Not available";

    if (typeof value === "object") {
        return Object.entries(value)
            .map(([key, val]) => `${key}: ${val}`)
            .join(", ");
    }

    return value;
}

async function analyzeSSL() {
    const domain = sslDomain.value.trim()
        .replace(/^https?:\/\//i, "")
        .replace(/\/.*$/, "");

    if (!/^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/.test(domain)) {
        sslMessage.textContent = "Enter a valid public domain.";
        return;
    }

    sslButton.disabled = true;
    sslMessage.textContent = "Checking SSL certificate...";

    try {
        const response = await fetch(
            `${API_URL}/api/ssl/${encodeURIComponent(domain)}`
        );

        if (!response.ok) {
            throw new Error("SSL API returned an error. Please check the backend.");
        }

        const data = await response.json();

        document.getElementById("sslStatus").textContent =
            data.status || data.validity || "Retrieved";

        document.getElementById("sslIssuer").textContent =
            formatSSLValue(data.issuer);

        document.getElementById("sslFrom").textContent =
            data.valid_from || data.not_before || "Not available";

        document.getElementById("sslUntil").textContent =
            data.valid_until || data.not_after || "Not available";

        document.getElementById("sslSubject").textContent =
            formatSSLValue(data.subject) || domain;

        document.getElementById("sslSerial").textContent =
            data.serial_number || "Not available";

        document.getElementById("sslAlgorithm").textContent =
            data.signature_algorithm || "Not available";

        document.getElementById("sslProtocol").textContent =
            data.protocol || "Not available";

        document.getElementById("sslRawDetails").textContent =
            JSON.stringify(data, null, 2);

        sslMessage.textContent = "SSL information retrieved.";

        // AUTOMATIC INVESTIGATION HISTORY
        const history = JSON.parse(
            localStorage.getItem("shadowtrace_history") || "[]"
        );

        history.unshift({
            type: "SSL Certificate Analysis",
            target: domain,
            status: "Completed",
            timestamp: new Date().toISOString()
        });

        localStorage.setItem(
            "shadowtrace_history",
            JSON.stringify(history)
        );

    } catch (error) {
        sslMessage.textContent = error.message;
    } finally {
        sslButton.disabled = false;
    }
}

/* SSL EVIDENCE PREVIEW */

const sslEvidence = document.getElementById("sslEvidence");
const sslPreview = document.getElementById("sslEvidencePreview");
const sslFiles = [];

sslEvidence.addEventListener("change", () => {
    for (const file of sslEvidence.files) {
        if (!file.type.startsWith("image/")) continue;

        if (file.size > 5 * 1024 * 1024) {
            sslMessage.textContent = "Each image must be under 5 MB.";
            continue;
        }

        if (sslFiles.length >= 10) {
            sslMessage.textContent = "Maximum 10 images allowed.";
            break;
        }

        sslFiles.push(file);
    }

    renderSSLEvidence();
    sslEvidence.value = "";
});

function renderSSLEvidence() {
    sslPreview.innerHTML = "";

    sslFiles.forEach((file, index) => {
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
        remove.type = "button";
        remove.textContent = "REMOVE";

        remove.addEventListener("click", () => {
            sslFiles.splice(index, 1);
            renderSSLEvidence();
        });

        item.append(img, name, remove);
        sslPreview.appendChild(item);
    });
}
