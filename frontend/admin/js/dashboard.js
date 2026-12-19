document.addEventListener("DOMContentLoaded", async function () {

    const token = localStorage.getItem("adminToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const totalEvents = document.getElementById("totalEvents");
    const totalRegistrations = document.getElementById("totalRegistrations");
    const availableSeats = document.getElementById("availableSeats");
    const closedEvents = document.getElementById("closedEvents");

    async function loadDashboardStats() {

        try {

            const response = await fetch(
                "http://localhost:5000/api/admin/stats",
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const result = await response.json();

            console.log("Dashboard API Response:", result);

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to load dashboard statistics."
                );
            }

            const stats = result.stats || result;

            totalEvents.textContent =
                stats.totalEvents ?? stats.total_events ?? 0;

            totalRegistrations.textContent =
                stats.totalRegistrations ?? stats.total_registrations ?? 0;

            availableSeats.textContent =
                stats.availableSeats ?? stats.available_seats ?? 0;

            closedEvents.textContent =
                stats.closedEvents ?? stats.closed_events ?? 0;

        } catch (error) {

            console.error("Dashboard Error:", error);

            totalEvents.textContent = "Error";
            totalRegistrations.textContent = "Error";
            availableSeats.textContent = "Error";
            closedEvents.textContent = "Error";

        }
    }

    loadDashboardStats();

});