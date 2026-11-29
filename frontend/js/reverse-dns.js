
const API_URL = "http://127.0.0.1:8000";

const ipInput = document.getElementById("ipInput");
const lookupBtn = document.getElementById("lookupBtn");
const lookupMessage = document.getElementById("lookupMessage");
const lookupStatus = document.getElementById("lookupStatus");
const targetIP = document.getElementById("targetIP");
const hostname = document.getElementById("hostname");
const dnsRecords = document.getElementById("dnsRecords");

lookupBtn.addEventListener("click", reverseLookup);

async function reverseLookup() {
    const ip = ipInput.value.trim();

    const ipv4Pattern =
        /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;

    if (!ipv4Pattern.test(ip)) {
        lookupMessage.textContent = "Enter a valid IPv4 address.";
        return;
    }

    lookupBtn.disabled = true;
    lookupBtn.textContent = "LOOKING UP...";
    lookupMessage.textContent = "Connecting to backend...";
    lookupStatus.textContent = "PROCESSING";
    targetIP.textContent = ip;
    hostname.textContent = "--";
    dnsRecords.textContent = "Performing reverse DNS lookup...";

    try {
        const response = await fetch(
            `${API_URL}/api/reverse-dns/${encodeURIComponent(ip)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Reverse DNS lookup failed.");
        }

        const resolvedHostname =
            data.hostname || data.ptr || data.reverse_dns || "Not found";

        hostname.textContent = resolvedHostname;
        lookupStatus.textContent = "COMPLETED";
        lookupMessage.textContent =
            data.message || "Reverse DNS lookup completed.";

        dnsRecords.replaceChildren();

        const record = document.createElement("div");
        record.className = "dns-record-item";

        const heading = document.createElement("strong");
        heading.textContent = "PTR Record";

        const value = document.createElement("span");
        value.textContent = resolvedHostname;

        record.append(heading, value);
        dnsRecords.appendChild(record);

        if (data.records) {
            const details = document.createElement("pre");
            details.textContent = JSON.stringify(data.records, null, 2);
            dnsRecords.appendChild(details);
        }

        // Save successful lookup in History
        try {
            const history = JSON.parse(
                localStorage.getItem("shadowtrace_history") || "[]"
            );

            history.unshift({
                type: "Reverse DNS Lookup",
                target: ip,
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

    } catch (error) {
        lookupStatus.textContent = "ERROR";
        lookupMessage.textContent = error.message;
        dnsRecords.textContent =
            "Backend API is not connected or lookup failed.";
    } finally {
        lookupBtn.disabled = false;
        lookupBtn.textContent = "LOOKUP IP";
    }
}

/* Evidence screenshot preview */

const evidenceInput = document.getElementById("evidenceInput");
const evidencePreview = document.getElementById("evidencePreview");

let evidenceFiles = [];

evidenceInput.addEventListener("change", () => {
    Array.from(evidenceInput.files).forEach(file => {
        if (!file.type.startsWith("image/")) return;

        if (file.size > 5 * 1024 * 1024) {
            alert("Each screenshot must be under 5 MB.");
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

        const img = document.createElement("img");
        img.src = URL.createObjectURL(file);
        img.alt = "Investigation evidence";

        const name = document.createElement("p");
        name.textContent = file.name;

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.addEventListener("click", () => {
            evidenceFiles.splice(index, 1);
            renderEvidence();
        });

        item.append(img, name, remove);
        evidencePreview.appendChild(item);
    });
}
