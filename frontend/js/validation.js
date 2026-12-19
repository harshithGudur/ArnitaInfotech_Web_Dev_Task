document.addEventListener("DOMContentLoaded", async function () {

    console.log("Registration JavaScript loaded.");

    const form = document.getElementById("registrationForm");
    const eventSelect = document.getElementById("event");
    const formMessage = document.getElementById("formMessage");
    const submitButton = document.getElementById("submitButton");

    if (!form || !eventSelect || !formMessage || !submitButton) {
        console.error("Registration form elements are missing.");
        return;
    }

    // Display success and error messages
    function showMessage(message, type) {

        formMessage.textContent = message;
        formMessage.className = "message " + type;

    }

    // Load events into dropdown
    try {

        await loadEvents();

        if (!Array.isArray(events) || events.length === 0) {
            throw new Error("No events are currently available.");
        }

        eventSelect.innerHTML = '<option value="">Select an event</option>';

        events.forEach(function (event) {

            const option = document.createElement("option");

            option.value = event.id;
            option.textContent = event.name;

            eventSelect.appendChild(option);

        });

        console.log("Events loaded successfully:", events.length);

    } catch (error) {

        console.error("Event Loading Error:", error);

        eventSelect.innerHTML =
            '<option value="">Unable to load events</option>';

        showMessage(
            "Unable to load events. Please refresh the page.",
            "error"
        );

        return;

    }

    // Automatically select event from event details page
    const params = new URLSearchParams(window.location.search);
    const selectedEventId = params.get("eventId");

    if (selectedEventId) {
        eventSelect.value = selectedEventId;
    }

    // Handle registration submission
    form.addEventListener("submit", async function (e) {

        e.preventDefault();

        console.log("Registration form submitted.");

        showMessage("", "success");

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const mobile = document.getElementById("mobile").value.trim();
        const college = document.getElementById("college").value.trim();
        const eventId = eventSelect.value;

        // NAME VALIDATION
        if (!/^[A-Za-z ]{2,60}$/.test(name)) {

            showMessage("Please enter a valid name.", "error");
            return;

        }

        // EMAIL VALIDATION
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            showMessage("Please enter a valid email address.", "error");
            return;

        }

        // MOBILE VALIDATION
        if (!/^[6-9]\d{9}$/.test(mobile)) {

            showMessage(
                "Please enter a valid 10-digit mobile number.",
                "error"
            );

            return;

        }

        // COLLEGE VALIDATION
        if (college.length < 2) {

            showMessage(
                "Please enter your college or organization.",
                "error"
            );

            return;

        }

        // EVENT VALIDATION
        if (!eventId) {

            showMessage("Please select an event.", "error");
            return;

        }

        // PREVENT MULTIPLE SUBMISSIONS
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        try {

            // SEND DATA TO BACKEND
            const response = await fetch(`${API_URL}/register`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name: name,
                    email: email,
                    mobile: mobile,
                    college: college,
                    event_id: Number(eventId)

                })

            });

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message || "Registration failed."
                );

            }

            // REGISTRATION SUCCESS
            showMessage(
                `Registration successful! Your Registration ID is ${result.registrationId}.`,
                "success"
            );

            form.reset();

        } catch (error) {

            console.error("Registration Error:", error);

            showMessage(
                error.message || "Unable to complete registration.",
                "error"
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Submit Registration";

        }

    });

});