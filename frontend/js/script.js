document.addEventListener("DOMContentLoaded", async function () {

    // First, fetch events from MySQL
    await loadEvents();

    const params = new URLSearchParams(window.location.search);

    const category = params.get("category");
    const search = params.get("q");

    // Homepage: show featured events
    renderEvents("featuredEvents", 3);

    // Events page: show selected category or search results
    renderEvents("allEvents", events.length, {
        category: category,
        search: search
    });

    // Homepage search
    const homeSearch = document.getElementById("homeSearch");

    if (homeSearch) {

        homeSearch.addEventListener("submit", function (e) {

            e.preventDefault();

            const value = document.getElementById("homeSearchInput").value.trim();

            window.location.href =
                "events.html?q=" + encodeURIComponent(value);

        });

    }

});