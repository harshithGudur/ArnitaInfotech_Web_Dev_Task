const API_URL = "http://localhost:5000/api";

let events = [];

// Fetch events from MySQL
async function loadEvents() {
    try {
        const response = await fetch(`${API_URL}/events`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Unable to load events.");
        }

        events = data.events.map(event => ({
            id: event.id,
            name: event.name,
            category: event.category.toLowerCase().startsWith("workshop")
    ? "Workshops"
    : event.category,
            date: event.event_date,
            time: event.event_time,
            venue: event.venue,
            organizer: event.organizer,
            price: Number(event.price),
            totalSeats: event.total_seats,
            availableSeats: event.available_seats,
            image: getEventImage(event.category),
            description: event.description
        }));

        return events;

    } catch (error) {
        console.error("Events Loading Error:", error);
        return [];
    }
}

// Default event images
function getEventImage(category) {

    const images = {
        Music: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea",
        Technology: "https://images.unsplash.com/photo-1518770660439-4636190af475",
        Workshop: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261",
        Workshops: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261",
        Business: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4"
    };

    return images[category] ||
        "https://images.unsplash.com/photo-1505373877841-8d25f7d46678";
}

// Find event by ID
function getEventById(id) {
    return events.find(event => event.id === Number(id));
}

// Format event date
function getEventDate(date) {

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// Render events
function renderEvents(containerId, limit = events.length, filter = {}) {

    const container = document.getElementById(containerId);

    if (!container) return;

    let filteredEvents = events.filter(event => {

        const matchesCategory = !filter.category ||
            event.category.toLowerCase() === filter.category.toLowerCase();

        const matchesSearch = !filter.search ||
            event.name.toLowerCase().includes(filter.search.toLowerCase()) ||
            event.category.toLowerCase().includes(filter.search.toLowerCase()) ||
            event.venue.toLowerCase().includes(filter.search.toLowerCase());

        return matchesCategory && matchesSearch;
    });

    filteredEvents = filteredEvents.slice(0, limit);

    container.innerHTML = "";

    if (filteredEvents.length === 0) {
        container.innerHTML = "<p>No events found.</p>";
        return;
    }

    filteredEvents.forEach(event => {

        container.innerHTML += `
            <div class="event-card">

                <img src="${event.image}" alt="${event.name}">

                <div class="event-info">

                    <p>${event.category}</p>

                    <h3>${event.name}</h3>

                    <p>📅 ${getEventDate(event.date)}</p>

                    <p>📍 ${event.venue}</p>

                    <p>🎟 Starting ₹${event.price}</p>

                    <p>🎫 ${event.availableSeats} seats available</p>

                    <a href="event-details.html?id=${event.id}">
                        View Event →
                    </a>

                </div>

            </div>
        `;
    });
}