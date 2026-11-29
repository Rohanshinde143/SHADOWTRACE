
const API_URL = "http://127.0.0.1:8000";

const domainInput = document.getElementById("subdomainInput");
const scanBtn = document.getElementById("scanBtn");
const scanMessage = document.getElementById("scanMessage");
const resultsBox = document.getElementById("subdomainResults");
const totalBox = document.getElementById("totalSubdomains");
const resolvedBox = document.getElementById("resolvedHosts");
const countBox = document.getElementById("resultCount");

scanBtn.addEventListener("click", scanSubdomains);

async function scanSubdomains() {
    const domain = domainInput.value.trim().toLowerCase();

    const validDomain =
        /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain);

    if (!validDomain) {
        scanMessage.textContent = "Please enter a valid domain name.";
        return;
    }

    scanBtn.disabled = true;
    scanBtn.textContent = "SCANNING...";
    scanMessage.textContent = "Connecting to SHADOWTRACE backend...";
    resultsBox.textContent = "Scanning in progress...";

    try {
        const response = await fetch(
            `${API_URL}/api/subdomains/${encodeURIComponent(domain)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Subdomain scan failed.");
        }

        const subdomains = data.subdomains || [];

        totalBox.textContent = subdomains.length;
        resolvedBox.textContent = subdomains.filter(item =>
            typeof item === "object" && item.ip
        ).length;
        countBox.textContent = `${subdomains.length} FOUND`;

        resultsBox.replaceChildren();

        if (subdomains.length === 0) {
            resultsBox.textContent = "No subdomains discovered.";
        } else {
            subdomains.forEach(item => {
                const hostname =
                    typeof item === "string" ? item : item.hostname;

                const ip = typeof item === "object" ? item.ip : "";

                const row = document.createElement("div");
                row.className = "subdomain-item";
                row.textContent = ip
                    ? `${hostname} — ${ip}`
                    : hostname || "Unknown host";

                resultsBox.appendChild(row);
            });
        }

        // Save successful scan in History
        try {
            const history = JSON.parse(
                localStorage.getItem("shadowtrace_history") || "[]"
            );

            history.unshift({
                type: "Subdomain Scanner",
                target: domain,
                status: "Completed",
                timestamp: new Date().toISOString()
            });

            localStorage.setItem(
                "shadowtrace_history",
                JSON.stringify(history)
            );
        } catch (historyError) {
            console.error("History save failed:", historyError);
        }

        scanMessage.textContent =
            data.message || "Subdomain scan completed.";

    } catch (error) {
        resultsBox.textContent = "Backend API is not connected yet.";
        scanMessage.textContent = error.message;
    } finally {
        scanBtn.disabled = false;
        scanBtn.textContent = "SCAN DOMAIN";
    }
}

/* Evidence screenshot preview */

const evidenceInput = document.getElementById("evidenceInput");
const evidencePreview = document.getElementById("evidencePreview");

let evidenceFiles = [];

evidenceInput.addEventListener("change", () => {
    const files = Array.from(evidenceInput.files);

    files.forEach(file => {
        if (!file.type.startsWith("image/")) return;

        if (file.size > 5 * 1024 * 1024) {
            alert(`${file.name} is larger than 5 MB.`);
            return;
        }

        if (evidenceFiles.length >= 10) {
            alert("Maximum 10 screenshots allowed.");
            return;
        }

        evidenceFiles.push(file);
    });

    renderEvidence();
    evidenceInput.value = "";
});

function renderEvidence() {
    evidencePreview.replaceChildren();

    evidenceFiles.forEach((file, index) => {
        const item = document.createElement("div");
        item.className = "evidence-item";

        const image = document.createElement("img");
        image.src = URL.createObjectURL(file);
        image.alt = "Investigation evidence";

        const name = document.createElement("p");
        name.textContent = file.name;

        const remove = document.createElement("button");
        remove.textContent = "Remove";

        remove.addEventListener("click", () => {
            evidenceFiles.splice(index, 1);
            renderEvidence();
        });

        item.append(image, name, remove);
        evidencePreview.appendChild(item);
    });
}
