const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

const startButton = document.querySelector(".start-button");
if (startButton) {
    document.addEventListener("keydown", event => {
        if (event.key !== "Enter" || event.repeat) return;
        event.preventDefault();
        window.location.assign(startButton.href);
    });
}

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(open));
    });
}

const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 })
    : null;

document.querySelectorAll(".reveal").forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    if (revealObserver) revealObserver.observe(element);
    else element.classList.add("visible");
});

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
        button.classList.add("active");
        const filter = button.dataset.filter;
        document.querySelectorAll(".project-card").forEach(card => {
            card.classList.toggle("hidden", filter !== "all" && card.dataset.category !== filter);
        });
    });
});

if (document.getElementById("contactMap") && window.L) {
    const locations = [
        ["Northern Bukidnon State College", 8.3601644, 124.8683384],
        ["Jollibee Manolo Fortich", 8.3674375, 124.8654375],
        ["Immaculate Conception Parish", 8.368593888447721, 124.86579096119075],
        ["Manolo Fortich Municipal Hall", 8.371743092787833, 124.85643984885469],
        ["Manolo Fortich National High School", 8.3690208807966, 124.8627366992806],
        ["Del-Monte Pineapple Monument", 8.330406271291219, 124.81427313362833],
        ["Garban House", 8.422169363925045, 124.81188821518535],
        ["Balay ni Dodong", 8.42266893527143, 124.81457933489045],
        ["Balay ni Bryle", 8.34769592304101, 124.81386592619036],
        ["Balay ni Lian", 8.420647738123371, 124.81183400965716],
        ["Balay ni Wanwan", 8.423905563257819, 124.81157769621531],
        ["Balay ni Raineir", 8.419909334339609, 124.81297120133922]
    ];

    const map = L.map("contactMap");
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    const markers = [];
    const select = document.getElementById("locationSelect");
    locations.forEach((location, index) => {
        const marker = L.circleMarker([location[1], location[2]], {
            radius: 8, color: "#dec991", weight: 2, fillColor: "#c7a86a", fillOpacity: .9
        }).addTo(map).bindPopup(`<strong>${location[0]}</strong>`);
        markers.push(marker);
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = location[0];
        select.appendChild(option);
    });

    const bounds = L.latLngBounds(locations.map(location => [location[1], location[2]]));
    map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });

    select.addEventListener("change", () => {
        if (select.value === "") return;
        const marker = markers[Number(select.value)];
        map.flyTo(marker.getLatLng(), 16, { duration: 1.2 });
        marker.openPopup();
    });
    window.addEventListener("load", () => map.invalidateSize());
}
