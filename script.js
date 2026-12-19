
const grid = document.getElementById("galleryGrid");
const searchInput = document.getElementById("searchInput");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const tabs = [...document.querySelectorAll(".tab")];
const fileInput = document.getElementById("fileInput");
const uploadMessage = document.getElementById("uploadMessage");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxDownload = document.getElementById("lightboxDownload");

let activeCategory = "all";

let favourites = new Set(
    JSON.parse(localStorage.getItem("hd-wallpaper-favourites") || "[]")
);

let visibleWallpapers = [];
let previewIndex = 0;
const uploadedWallpapers = [];

function saveFavourites() {
    localStorage.setItem(
        "hd-wallpaper-favourites",
        JSON.stringify([...favourites])
    );
}

function titleCase(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

// FILTER WALLPAPERS
function getFilteredWallpapers() {
    const query = searchInput.value.trim().toLowerCase();

    return [...uploadedWallpapers, ...(window.WALLPAPERS || [])].filter(item => {

        const categoryMatch =
            activeCategory === "all" ||
            (activeCategory === "favorites"
                ? favourites.has(item.src)
                : item.category === activeCategory);

        const textMatch =
            `${item.title} ${item.category} ${item.src}`
                .toLowerCase()
                .includes(query);

        return categoryMatch && textMatch;
    });
}

// CHANGE CATEGORY
function setCategory(category) {
    activeCategory = category;

    tabs.forEach(tab => {
        const selected = tab.dataset.category === category;

        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-pressed", String(selected));
    });

    renderGallery();
}

// DISPLAY WALLPAPERS
function renderGallery() {
    visibleWallpapers = getFilteredWallpapers();

    grid.innerHTML = "";

    resultCount.textContent =
        `${visibleWallpapers.length} wallpaper${visibleWallpapers.length === 1 ? "" : "s"} found`;

    emptyState.hidden = visibleWallpapers.length !== 0;

    visibleWallpapers.forEach((wallpaper, index) => {

        const card = document.createElement("article");
        card.className = "wallpaper-card";
        card.style.animationDelay = `${Math.min(index * 22, 250)}ms`;

        // Wallpaper image
        const image = document.createElement("img");
        image.className = "wallpaper-image";
        image.width = 800;
image.height = 600;
        image.src = wallpaper.src;
        image.alt = wallpaper.title;
        image.loading = "lazy";
        image.decoding = "async";
image.fetchPriority = "low";

        image.addEventListener("click", () => openLightbox(index));

        // Card information
        const info = document.createElement("div");
        info.className = "card-info";

        const details = document.createElement("div");
        details.style.minWidth = "0";

        const title = document.createElement("div");
        title.className = "card-title";
        title.textContent = wallpaper.title;

        const category = document.createElement("div");
        category.className = "card-category";
        category.textContent = wallpaper.category;

        details.append(title, category);

        // Favourite button
        const favorite = document.createElement("button");
        favorite.className = "favorite-button";
        favorite.type = "button";

        const isSaved = favourites.has(wallpaper.src);

        favorite.textContent = isSaved ? "♥" : "♡";
        favorite.classList.toggle("saved", isSaved);

        favorite.setAttribute(
            "aria-label",
            isSaved ? "Remove from favourites" : "Add to favourites"
        );

        favorite.addEventListener("click", () => {

            if (favourites.has(wallpaper.src)) {
                favourites.delete(wallpaper.src);
            } else {
                favourites.add(wallpaper.src);
            }

            saveFavourites();
            renderGallery();
        });

        // Download button
        const download = document.createElement("a");

        download.className = "card-download";
        download.href = wallpaper.src;

        download.download =
            `${wallpaper.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-wallpaper`;

        download.textContent = "Download ↓";

        download.addEventListener("click", event => {
            event.stopPropagation();
        });

        info.append(details, favorite, download);
        card.append(image, info);
        grid.append(card);
    });
}

// CATEGORY BUTTON EVENTS
tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        setCategory(tab.dataset.category);
    });
});

// SEARCH
searchInput.addEventListener("input", renderGallery);

// RESET FILTERS
document.getElementById("resetFilters").addEventListener("click", () => {
    searchInput.value = "";
    setCategory("all");
});

// OPEN IMAGE PREVIEW
function openLightbox(index) {
    previewIndex = index;

    updateLightbox();

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    document.getElementById("lightboxClose").focus();
}

// UPDATE IMAGE PREVIEW
function updateLightbox() {
    const item = visibleWallpapers[previewIndex];

    if (!item) return;

    lightboxImage.src = item.src;
    lightboxImage.alt = item.title;

    lightboxTitle.textContent = item.title;

    lightboxDownload.href = item.src;

    lightboxDownload.download =
        `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-wallpaper`;
}

// CLOSE IMAGE PREVIEW
function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";
}

// NEXT / PREVIOUS IMAGE
function moveLightbox(direction) {
    if (!visibleWallpapers.length) return;

    previewIndex =
        (previewIndex + direction + visibleWallpapers.length)
        % visibleWallpapers.length;

    updateLightbox();
}

// LIGHTBOX BUTTONS
document.getElementById("lightboxClose")
    .addEventListener("click", closeLightbox);

document.getElementById("lightboxPrev")
    .addEventListener("click", () => moveLightbox(-1));

document.getElementById("lightboxNext")
    .addEventListener("click", () => moveLightbox(1));

lightbox.addEventListener("click", event => {
    if (event.target === lightbox) {
        closeLightbox();
    }
});

// KEYBOARD CONTROLS
document.addEventListener("keydown", event => {

    if (event.key === "Escape" && lightbox.classList.contains("open")) {
        closeLightbox();
    }

    if (lightbox.classList.contains("open") && event.key === "ArrowLeft") {
        moveLightbox(-1);
    }

    if (lightbox.classList.contains("open") && event.key === "ArrowRight") {
        moveLightbox(1);
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.focus();
    }
});

// UPLOAD WALLPAPER
fileInput.addEventListener("change", () => {

    const file = fileInput.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        uploadMessage.textContent =
            "Please choose a JPG, PNG or WEBP image.";

        fileInput.value = "";
        return;
    }

    if (file.size > 12 * 1024 * 1024) {
        uploadMessage.textContent =
            "That image is larger than 12 MB. Choose a smaller file.";

        fileInput.value = "";
        return;
    }

    const imageUrl = URL.createObjectURL(file);

    uploadedWallpapers.unshift({
        src: imageUrl,
        category: "random",
        title: file.name
            .replace(/\.[^.]+$/, "")
            .replace(/[_-]+/g, " ")
    });

    searchInput.value = "";

    setCategory("all");

    uploadMessage.textContent =
        "Your image has been added to this browser preview. It is not uploaded to a server.";

    fileInput.value = "";
});

// INITIAL DISPLAY
renderGallery();
