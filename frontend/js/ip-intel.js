
const API_URL = "http://127.0.0.1:8000";

const ipInput = document.getElementById("ipInput");
const ipButton = document.getElementById("ipAnalyzeBtn");
const ipMessage = document.getElementById("ipMessage");

ipButton.addEventListener("click", analyzeIP);

ipInput.addEventListener("keydown", event => {
    if (event.key === "Enter") analyzeIP();
});

function validIPv4(ip) {
    const parts = ip.split(".");

    return parts.length === 4 && parts.every(part =>
        /^\d{1,3}$/.test(part) &&
        Number(part) >= 0 &&
        Number(part) <= 255
    );
}

async function analyzeIP() {
    const ip = ipInput.value.trim();

    if (!validIPv4(ip)) {
        ipMessage.textContent = "Please enter a valid IPv4 address.";
        return;
    }

    ipButton.disabled = true;
    ipMessage.textContent = "Investigating IP address...";

    try {
        const response = await fetch(
            `${API_URL}/api/ip-intel/${encodeURIComponent(ip)}`
        );

        if (!response.ok) {
            throw new Error("IP API unavailable. Please check the backend.");
        }

        const data = await response.json();

        document.getElementById("ipAddress").textContent =
            data.ip || ip;

        document.getElementById("ipCountry").textContent =
            data.country_name || data.country || "Not available";

        document.getElementById("ipCity").textContent =
            data.city || "Not available";

        document.getElementById("ipRegion").textContent =
            data.region || "Not available";

        document.getElementById("ipISP").textContent =
            data.org || data.isp || "Not available";

        document.getElementById("ipTimezone").textContent =
            data.timezone || "Not available";

        document.getElementById("ipLatitude").textContent =
            data.latitude ?? "Not available";

        document.getElementById("ipLongitude").textContent =
            data.longitude ?? "Not available";

        document.getElementById("ipPostal").textContent =
            data.postal || "Not available";

        document.getElementById("ipOrganization").textContent =
            data.org || "Not available";

        document.getElementById("ipCountryCode").textContent =
            data.country_code || "Not available";

        document.getElementById("ipRawDetails").textContent =
            JSON.stringify(data, null, 2);

        ipMessage.textContent = "IP intelligence retrieved.";

        // AUTOMATIC INVESTIGATION HISTORY
        const history = JSON.parse(
            localStorage.getItem("shadowtrace_history") || "[]"
        );

        history.unshift({
            type: "IP Intelligence",
            target: ip,
            status: "Completed",
            timestamp: new Date().toISOString()
        });

        localStorage.setItem(
            "shadowtrace_history",
            JSON.stringify(history)
        );

    } catch (error) {
        ipMessage.textContent = error.message;
    } finally {
        ipButton.disabled = false;
    }
}

/* IP EVIDENCE PREVIEW */

const ipEvidence = document.getElementById("ipEvidence");
const ipPreview = document.getElementById("ipEvidencePreview");
const ipFiles = [];

ipEvidence.addEventListener("change", () => {
    for (const file of ipEvidence.files) {
        if (!file.type.startsWith("image/")) continue;

        if (file.size > 5 * 1024 * 1024) {
            ipMessage.textContent = "Each image must be under 5 MB.";
            continue;
        }

        if (ipFiles.length >= 10) {
            ipMessage.textContent = "Maximum 10 images allowed.";
            break;
        }

        ipFiles.push(file);
    }

    renderIPEvidence();
    ipEvidence.value = "";
});

function renderIPEvidence() {
    ipPreview.innerHTML = "";

    ipFiles.forEach((file, index) => {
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
            ipFiles.splice(index, 1);
            renderIPEvidence();
        });

        item.append(img, name, remove);
        ipPreview.appendChild(item);
    });
}
