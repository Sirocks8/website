// ================================
// POKEMON GALLERY CONFIGURATION
// ================================

const GITHUB_USERNAME = "Sirocks8";
const GITHUB_REPOSITORY = "website";
const GITHUB_BRANCH = "main";
const PHOTO_FOLDER = "photos-pokemon";

const API_URL =
    `https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPOSITORY}/contents/${PHOTO_FOLDER}?ref=${GITHUB_BRANCH}`;

const RAW_IMAGE_BASE =
    `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${GITHUB_REPOSITORY}/${GITHUB_BRANCH}/${PHOTO_FOLDER}`;


// ================================
// HTML ELEMENTS
// ================================

const gallery = document.getElementById("pokemon-gallery");
const galleryCount = document.getElementById("gallery-count");
const galleryStatus = document.getElementById("gallery-status");
const searchInput = document.getElementById("pokemon-search");


// ================================
// POKEMON DATA
// ================================

let allPokemon = [];

// ================================
// ZOOM VIEWER (ENLARGED CARD)
// ================================

let viewer = null;
let viewerCard = null;
let viewerFront = null;
let viewerBack = null;
let viewerSourceCard = null;
let viewerPreviousFocus = null;

function buildViewer() {

    viewer = document.createElement("div");
    viewer.className = "card-viewer";
    viewer.setAttribute("role", "dialog");
    viewer.setAttribute("aria-modal", "true");
    viewer.setAttribute("aria-label", "Enlarged card");

    const closeButton = document.createElement("button");
    closeButton.className = "card-viewer-close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close enlarged card");
    closeButton.textContent = "✕";

    viewerCard = document.createElement("button");
    viewerCard.className = "kaart kaart-large";
    viewerCard.type = "button";
    viewerCard.setAttribute("aria-label", "Flip card");
    viewerCard.setAttribute("aria-pressed", "false");

    const inner = document.createElement("span");
    inner.className = "kaart-binnen";

    viewerFront = document.createElement("img");
    viewerFront.className = "front";

    viewerBack = document.createElement("img");
    viewerBack.className = "back";

    inner.append(viewerFront, viewerBack);
    viewerCard.appendChild(inner);

    const hint = document.createElement("p");
    hint.className = "card-viewer-hint";
    hint.textContent = "Click the card to flip it";

    viewer.append(closeButton, viewerCard, hint);
    document.body.appendChild(viewer);

    // Flip the enlarged card
    viewerCard.addEventListener("click", (event) => {
        event.stopPropagation();
        viewerCard.classList.toggle("omgedraaid");
        viewerCard.setAttribute(
            "aria-pressed",
            viewerCard.classList.contains("omgedraaid")
        );
    });

    // Close: X button, click outside the card, or Escape
    closeButton.addEventListener("click", closeViewer);
    viewer.addEventListener("click", closeViewer);

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeViewer();
    });

}

function openViewer(displayName, front, back, sourceCard) {

    if (!viewer) buildViewer();

    viewerSourceCard = sourceCard;
    viewerPreviousFocus = document.activeElement;

    viewerFront.src = front.src;
    viewerFront.alt = `${displayName} card front`;
    viewerBack.src = back.src;
    viewerBack.alt = `${displayName} card back`;

    // Open in the same state (front or back) as the small card
    const flipped = sourceCard.classList.contains("omgedraaid");
    viewerCard.classList.toggle("omgedraaid", flipped);
    viewerCard.setAttribute("aria-pressed", flipped);

    viewer.classList.add("active");
    document.body.style.overflow = "hidden";
    viewerCard.focus();

}

function closeViewer() {

    if (!viewer || !viewer.classList.contains("active")) return;

    // Keep the small card in the same state as the enlarged one
    if (viewerSourceCard) {
        const flipped = viewerCard.classList.contains("omgedraaid");
        viewerSourceCard.classList.toggle("omgedraaid", flipped);
        viewerSourceCard.setAttribute("aria-pressed", flipped);
    }

    viewer.classList.remove("active");
    document.body.style.overflow = "";

    if (viewerPreviousFocus) viewerPreviousFocus.focus();

    viewerSourceCard = null;

}

// ================================
// CREATE A POKEMON CARD
// ================================

function createPokemonCard(name, images) {

    const displayName = name
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());

    const cardItem = document.createElement("div");
    cardItem.className = "item";

    const button = document.createElement("button");
    button.className = "kaart";
    button.type = "button";
    button.setAttribute(
        "aria-label",
        `Flip ${displayName} card`
    );
    button.setAttribute("aria-pressed", "false");

    const inner = document.createElement("span");
    inner.className = "kaart-binnen";

    const front = document.createElement("img");
    front.className = "front";
    front.src = `${RAW_IMAGE_BASE}/${encodeURIComponent(images.front)}`;
    front.alt = `${displayName} card front`;
    front.loading = "lazy";

    const back = document.createElement("img");
    back.className = "back";
    back.src = `${RAW_IMAGE_BASE}/${encodeURIComponent(images.back)}`;
    back.alt = `${displayName} card back`;
    back.loading = "lazy";

    inner.append(front, back);
    button.appendChild(inner);

    // CARD FLIPPING

    button.addEventListener("click", () => {

        button.classList.toggle("omgedraaid");

        const flipped =
            button.classList.contains("omgedraaid");

        button.setAttribute("aria-pressed", flipped);

    });

    // NAME + PRICE

    const title = document.createElement("h2");
    title.className = "naam";
    title.textContent = displayName;

    if (images.price) {
        const price = document.createElement("span");
        price.className = "price";
        price.textContent = `€${images.price}`;
        title.append(" ", price);
    }

        // ZOOM BUTTON (sits on top of the card, opens the enlarged view)

    const cardWrap = document.createElement("div");
    cardWrap.className = "kaart-wrap";

    const zoomButton = document.createElement("button");
    zoomButton.className = "zoom-btn";
    zoomButton.type = "button";
    zoomButton.setAttribute("aria-label", `Enlarge ${displayName} card`);
    zoomButton.textContent = "⤢";

    zoomButton.addEventListener("click", () => {
        openViewer(displayName, front, back, button);
    });

    cardWrap.append(button, zoomButton);

    cardItem.append(cardWrap, title);

    return cardItem;
}


// ================================
// DISPLAY POKEMON
// ================================

function renderPokemon(searchTerm = "") {

    const filteredPokemon = allPokemon.filter(([name]) =>
        name.toLowerCase().includes(searchTerm.toLowerCase().trim())
    );

    gallery.innerHTML = "";

    filteredPokemon.forEach(([name, images]) => {

        const card = createPokemonCard(name, images);
        gallery.appendChild(card);

    });

    // UPDATE COUNTER

    if (searchTerm.trim() === "") {

        galleryCount.textContent =
            `${allPokemon.length} Pokémon in your collection`;

    } else {

        galleryCount.textContent =
            `Showing ${filteredPokemon.length} of ${allPokemon.length} Pokémon`;

    }

    // NO RESULTS MESSAGE

    if (filteredPokemon.length === 0) {

        galleryStatus.textContent = searchTerm.trim()
            ? `No Pokémon found matching "${searchTerm}".`
            : "No complete Pokémon card pairs found.";

    } else {

        galleryStatus.textContent = "";

    }

}


// ================================
// SEARCH
// ================================

searchInput.addEventListener("input", () => {

    renderPokemon(searchInput.value);

});


// ================================
// LOAD POKEMON FROM GITHUB
// ================================

async function loadPokemon() {

    try {

        galleryStatus.textContent = "Loading collection...";
        galleryStatus.classList.remove("error");

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(
                `GitHub API error: ${response.status}`
            );
        }

        const files = await response.json();

        const pokemon = new Map();

        // FIND FRONT AND BACK IMAGES
        // Examples: mewtwo-front-75.jpg, mewtwo-back.jpg
        // A number after "front" is the price in euros.

        files.forEach(file => {

            if (file.type !== "file") return;

            const match = file.name.match(
                /^(.+)-(front|back)(?:-(\d+))?\.(jpg|jpeg|png|webp)$/i
            );

            if (!match) return;

            const name = match[1].toLowerCase();
            const side = match[2].toLowerCase();
            const price = match[3];

            if (!pokemon.has(name)) {
                pokemon.set(name, {});
            }

            pokemon.get(name)[side] = file.name;

            if (price && side === "front") {
                pokemon.get(name).price = price;
            }

        });

        // KEEP ONLY COMPLETE PAIRS

        allPokemon = [...pokemon.entries()]
            .filter(([name, images]) =>
                images.front && images.back
            )
            .sort((a, b) => a[0].localeCompare(b[0]));

        // DISPLAY EVERYTHING

        renderPokemon(searchInput.value);

        console.log(
            `Successfully loaded ${allPokemon.length} Pokémon!`
        );

    } catch (error) {

        console.error("Could not load Pokémon:", error);

        galleryCount.textContent = "Unable to load collection";

        galleryStatus.textContent =
            "Could not load photos from GitHub. Please try again.";

        galleryStatus.classList.add("error");

    }

}


// ================================
// START WEBSITE
// ================================

loadPokemon();
