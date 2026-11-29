
const HISTORY_KEY = "shadowtrace_history";

function loadDashboard() {
    try {
        const history = JSON.parse(
            localStorage.getItem(HISTORY_KEY) || "[]"
        );

        const records = Array.isArray(history) ? history : [];

        const total = records.length;

        const successful = records.filter(record =>
            ["completed", "success"].includes(
                String(record.status || "").toLowerCase()
            )
        ).length;

        const failed = records.filter(record =>
            ["failed", "error"].includes(
                String(record.status || "").toLowerCase()
            )
        ).length;

        const totalBox = document.getElementById("totalInvestigations");
        const successBox = document.getElementById("successfulInvestigations");
        const failedBox = document.getElementById("failedInvestigations");
        const recent = document.getElementById("recentActivity");

        if (totalBox) totalBox.textContent = total;
        if (successBox) successBox.textContent = successful;
        if (failedBox) failedBox.textContent = failed;

        if (recent) {
            recent.replaceChildren();

            if (records.length === 0) {
                recent.textContent = "No recent investigations available.";
            } else {
                records.slice(0, 5).forEach(record => {
                    const item = document.createElement("div");
                    item.className = "recent-activity-item";

                    const module = document.createElement("strong");
                    module.textContent =
                        record.module || record.type || "OSINT Investigation";

                    const target = document.createElement("p");
                    target.textContent =
                        record.target || record.domain || record.ip || "Unknown target";

                    const status = document.createElement("span");
                    status.textContent = record.status || "Recorded";

                    item.append(module, target, status);
                    recent.appendChild(item);
                });
            }
        }

    } catch (error) {
        console.error("Unable to load dashboard:", error);
    }
}

loadDashboard();
