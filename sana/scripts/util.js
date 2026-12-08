// Store the nav button//
const navBtn = document.querySelector("#nav-button");
const navLinks = document.querySelector("#navigation");

if (navBtn && navLinks) {
    navBtn.addEventListener("click", () => {
        const isExpanded = navBtn.getAttribute("aria-expanded") === "true";
        navBtn.setAttribute("aria-expanded", String(!isExpanded));
        navBtn.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
        navBtn.classList.toggle("show", !isExpanded);
        navLinks.classList.toggle("show", !isExpanded);
    });
}

const modal = document.querySelector("#modal");
const modalOpen = document.querySelector("#modalOpen");
const modalClose = document.querySelector("#modalClose");

if (modal instanceof HTMLDialogElement && modalOpen && modalClose) {
    modalOpen.addEventListener("click", () => modal.showModal());
    modalClose.addEventListener("click", () => modal.close());
}

const tourismDataUrl = "./data/western_uganda_tourism_data.json";
const currencyFormatter = new Intl.NumberFormat("en-UG", {
    maximumFractionDigits: 0
});

function createTextElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) {
        element.className = className;
    }
    element.textContent = text;
    return element;
}

function appendImage(card, imagePath, altText) {
    if (!imagePath || altText.startsWith("Placeholder image")) {
        return;
    }

    const image = document.createElement("img");
    image.src = `./${imagePath}`;
    image.alt = altText;
    image.loading = "lazy";
    image.addEventListener("error", () => image.remove(), { once: true });
    card.append(image);
}

function formatPrice(price) {
    return `UGX ${currencyFormatter.format(price)}`;
}

function renderDestinations(destinations) {
    const container = document.querySelector("[data-hot-destinations]");
    if (!container) {
        return;
    }

    const hotDestinations = destinations.filter((destination) => destination.is_hot);
    hotDestinations.forEach((destination) => {
        const card = document.createElement("article");
        card.className = "destination-card";
        appendImage(card, destination.image, destination.image_alt || "");

        const content = document.createElement("div");
        content.className = "destination-card-content";
        content.append(
            createTextElement("p", "card-category", destination.category),
            createTextElement("h3", "", destination.name),
            createTextElement("p", "card-meta", destination.location),
            createTextElement("p", "", destination.description),
            createTextElement(
                "p",
                "card-meta",
                `Illustrative travel estimate: ${formatPrice(destination.travel_fee_ugx)}`
            )
        );

        const highlights = document.createElement("div");
        (destination.highlights || []).slice(0, 2).forEach((highlight) => {
            highlights.append(createTextElement("span", "card-highlight", highlight));
        });
        content.append(highlights);
        card.append(content);
        container.append(card);
    });

    if (hotDestinations.length === 0) {
        container.append(createTextElement("p", "", "No featured destinations are available right now."));
    }
}

function renderExperiences(records, containerSelector, errorSelector, isEvent) {
    const container = document.querySelector(containerSelector);
    if (!container) {
        return;
    }

    [...records]
        .sort((first, second) => new Date(first.date || first.start_date) - new Date(second.date || second.start_date))
        .forEach((record) => {
            const card = document.createElement("article");
            card.className = "experience-card";
            appendImage(card, record.image, record.image_alt || "");

            const content = document.createElement("div");
            content.className = "experience-card-content";
            const date = isEvent ? record.date : `${record.start_date} to ${record.end_date}`;
            const details = isEvent
                ? `${record.event_type} | ${record.time} | ${record.venue}`
                : `${record.duration} | ${record.destination} | ${record.available_seats} seats`;

            content.append(
                createTextElement("p", "card-meta", date),
                createTextElement("h3", "", record.title),
                createTextElement("p", "", details),
                createTextElement("p", "", `From ${formatPrice(record.price_ugx || record.starting_price_ugx)}`),
                createTextElement("p", "card-status", record.status)
            );
            card.append(content);
            container.append(card);
        });

    if (records.length === 0) {
        container.append(createTextElement("p", "", "No upcoming experiences are currently listed."));
    }

    const error = document.querySelector(errorSelector);
    if (error) {
        error.hidden = true;
    }
}

async function loadTourismData() {
    const shouldLoadData = document.querySelector("[data-hot-destinations], [data-upcoming-tours], [data-upcoming-events]");
    if (!shouldLoadData) {
        return;
    }

    try {
        const response = await fetch(tourismDataUrl);
        if (!response.ok) {
            throw new Error(`Tourism data request failed with status ${response.status}`);
        }

        const data = await response.json();
        document.querySelectorAll("[data-company-note]").forEach((note) => {
            note.textContent = data.company.content_note;
        });
        renderDestinations(data.tourism_places || []);
        renderExperiences(data.upcoming_tours || [], "[data-upcoming-tours]", "[data-tours-error]", false);
        renderExperiences(data.upcoming_events || [], "[data-upcoming-events]", "[data-events-error]", true);
    } catch (error) {
        console.error("Unable to load tourism data.", error);
        [
            ["[data-destinations-error]", "Featured destinations could not be loaded. Please reload the page."],
            ["[data-tours-error]", "Upcoming tours could not be loaded. Please reload the page."],
            ["[data-events-error]", "Upcoming events could not be loaded. Please reload the page."]
        ].forEach(([selector, message]) => {
            const errorMessage = document.querySelector(selector);
            if (errorMessage) {
                errorMessage.textContent = message;
                errorMessage.hidden = false;
            }
        });
    }
}

loadTourismData();
