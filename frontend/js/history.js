
const HISTORY_KEY = "shadowtrace_history";

const historyTableBody = document.getElementById("historyTableBody");
const historyTotal = document.getElementById("historyTotal");
const historySuccess = document.getElementById("historySuccess");
const historySearch = document.getElementById("historySearch");
const historyMessage = document.getElementById("historyMessage");

function getHistory() {
    try {
        const records = JSON.parse(
            localStorage.getItem(HISTORY_KEY) || "[]"
        );

        return Array.isArray(records) ? records : [];
    } catch {
        return [];
    }
}

function renderHistory() {
    const records = getHistory();
    const search = historySearch.value.trim().toLowerCase();

    historyTotal.textContent = records.length;

    const successful = records.filter(record =>
        ["success", "completed"].includes(
            String(record.status || "").toLowerCase()
        )
    );

    historySuccess.textContent = successful.length;

    const filtered = records.filter(record => {
        const searchable = [
            record.module,
            record.type,
            record.target,
            record.domain,
            record.ip,
            record.status
        ].join(" ").toLowerCase();

        return searchable.includes(search);
    });

    historyTableBody.replaceChildren();

    if (filtered.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.className = "history-empty";
        cell.textContent = records.length
            ? "No matching investigation records."
            : "No investigation history available yet.";

        row.appendChild(cell);
        historyTableBody.appendChild(row);

        historyMessage.textContent =
            "Records will appear here when investigations are saved.";

        return;
    }

    filtered.forEach(record => {
        const row = document.createElement("tr");

        // MODULE NAME
        const moduleCell = document.createElement("td");
        moduleCell.textContent =
            record.module || record.type || "OSINT";

        // TARGET
        const targetCell = document.createElement("td");
        targetCell.textContent =
            record.target || record.domain || record.ip || "Unknown";

        // STATUS
        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = "history-status";
        badge.textContent = record.status || "Recorded";

        statusCell.appendChild(badge);

        // DATE AND TIME
        const dateCell = document.createElement("td");
        const dateValue = record.timestamp || record.date;

        if (dateValue) {
            const parsedDate = new Date(dateValue);

            dateCell.textContent = Number.isNaN(parsedDate.getTime())
                ? String(dateValue)
                : parsedDate.toLocaleString();
        } else {
            dateCell.textContent = "Date unavailable";
        }

        row.append(
            moduleCell,
            targetCell,
            statusCell,
            dateCell
        );

        historyTableBody.appendChild(row);
    });

    historyMessage.textContent =
        `Showing ${filtered.length} of ${records.length} records.`;
}

// REFRESH
document.getElementById("refreshHistory")
    .addEventListener("click", renderHistory);

// SEARCH
historySearch.addEventListener("input", renderHistory);

// CLEAR HISTORY
document.getElementById("clearHistory")
    .addEventListener("click", () => {
        if (!confirm(
            "Are you sure you want to clear all investigation history?"
        )) {
            return;
        }

        localStorage.removeItem(HISTORY_KEY);
        renderHistory();

        historyMessage.textContent =
            "Local investigation history cleared.";
    });

// INITIAL LOAD
renderHistory();
