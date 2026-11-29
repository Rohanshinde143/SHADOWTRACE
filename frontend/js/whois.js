
const API_URL = "http://127.0.0.1:8000";

const whoisDomain = document.getElementById("whoisDomain");
const whoisBtn = document.getElementById("whoisBtn");
const whoisMessage = document.getElementById("whoisMessage");

whoisBtn.addEventListener("click", searchWhois);

whoisDomain.addEventListener("keydown", (event) => {
    if (event.key === "Enter") searchWhois();
});

async function searchWhois() {
    const domain = whoisDomain.value.trim()
        .replace(/^https?:\/\//i, "")
        .replace(/\/.*$/, "");

    if (!/^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/.test(domain)) {
        whoisMessage.textContent = "Please enter a valid domain.";
        return;
    }

    whoisBtn.disabled = true;
    whoisMessage.textContent = "Retrieving WHOIS records...";

    try {
        const response = await fetch(
            `${API_URL}/api/whois/${encodeURIComponent(domain)}`
        );

        if (!response.ok) {
            throw new Error("WHOIS API returned an error. Please check the backend.");
        }

        const data = await response.json();

        document.getElementById("wDomain").textContent =
            data.domain || domain;

        document.getElementById("wRegistrar").textContent =
            data.registrar || "Not available";

        document.getElementById("wCreated").textContent =
            data.creation_date || "Not available";

        document.getElementById("wExpiry").textContent =
            data.expiration_date || "Not available";

        document.getElementById("wUpdated").textContent =
            data.updated_date || "Not available";

        document.getElementById("wStatus").textContent =
            Array.isArray(data.status)
                ? data.status.join(", ")
                : data.status || "Not available";

        document.getElementById("wNameservers").textContent =
            Array.isArray(data.name_servers)
                ? data.name_servers.join("\n")
                : data.name_servers || "Not available";

        document.getElementById("wRaw").textContent =
            typeof data.raw === "string"
                ? data.raw
                : JSON.stringify(data.raw || data, null, 2);

        whoisMessage.textContent = "WHOIS information retrieved.";

        // AUTOMATIC INVESTIGATION HISTORY
        const history = JSON.parse(
            localStorage.getItem("shadowtrace_history") || "[]"
        );

        history.unshift({
            type: "WHOIS Lookup",
            target: domain,
            status: "Completed",
            timestamp: new Date().toISOString()
        });

        localStorage.setItem(
            "shadowtrace_history",
            JSON.stringify(history)
        );

    } catch (error) {
        whoisMessage.textContent = error.message;
    } finally {
        whoisBtn.disabled = false;
    }
}

/* WHOIS EVIDENCE PREVIEW */

const whoisEvidence = document.getElementById("whoisEvidence");
const whoisPreview = document.getElementById("whoisPreview");
const whoisFiles = [];

whoisEvidence.addEventListener("change", () => {
    for (const file of whoisEvidence.files) {
        if (!file.type.startsWith("image/")) continue;

        if (file.size > 5 * 1024 * 1024) {
            whoisMessage.textContent = "Each image must be under 5 MB.";
            continue;
        }

        if (whoisFiles.length >= 10) {
            whoisMessage.textContent = "Maximum 10 images allowed.";
            break;
        }

        whoisFiles.push(file);
    }

    renderWhoisEvidence();
    whoisEvidence.value = "";
});

function renderWhoisEvidence() {
    whoisPreview.innerHTML = "";

    whoisFiles.forEach((file, index) => {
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
            whoisFiles.splice(index, 1);
            renderWhoisEvidence();
        });

        item.append(img, name, remove);
        whoisPreview.appendChild(item);
    });
}
