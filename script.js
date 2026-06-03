const prevPageButton = document.getElementById("prev-page");
const nextPageButton = document.getElementById("next-page");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxCategory = document.getElementById("lightbox-category");
const lightboxClose = document.querySelector(".lightbox-close");

const itemsPerPage = 6;
let currentPage = 0;

function getArtCards() {
  return Array.from(document.querySelectorAll(".art-card"));
}

function getExistingImageSources() {
  return new Set(
    Array.from(document.querySelectorAll(".art-card .preview-trigger"))
      .map((trigger) => trigger.dataset.src)
      .filter(Boolean)
  );
}

function imageExists(src) {
  return new Promise((resolve) => {
    const image = new Image();

    image.onload = () => resolve(src);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function createArtCard(src, index) {
  const card = document.createElement("article");
  const title = `Artwork ${String(index).padStart(2, "0")}`;

  card.className = index % 2 === 0 ? "art-card tall" : "art-card";
  card.dataset.category = "插画";
  card.innerHTML = `
    <button class="image-button preview-trigger" data-src="${src}" data-title="${title}" data-category="插画">
      <img src="${src}" alt="插画作品：${title}">
    </button>
    <div class="card-meta"><span>插画</span><strong>${title}</strong></div>
  `;

  return card;
}

async function addDiscoveredImages() {
  const masonry = document.getElementById("masonry");
  const existingSources = getExistingImageSources();
  const extensions = ["png", "jpg", "jpeg", "webp"];
  const checks = [];

  for (let index = 1; index <= 40; index += 1) {
    const number = String(index).padStart(2, "0");

    extensions.forEach((extension) => {
      const src = `images/art-${number}.${extension}`;

      if (!existingSources.has(src)) {
        checks.push({ index, promise: imageExists(src) });
      }
    });
  }

  const results = await Promise.all(
    checks.map(async ({ index, promise }) => ({
      index,
      src: await promise
    }))
  );

  const discovered = results
    .filter((result) => result.src)
    .sort((a, b) => a.index - b.index || a.src.localeCompare(b.src));

  discovered.forEach(({ index, src }) => {
    if (!getExistingImageSources().has(src)) {
      masonry.appendChild(createArtCard(src, index));
    }
  });
}

function updateGalleryPage() {
  const artCards = getArtCards();
  const totalPages = Math.max(1, Math.ceil(artCards.length / itemsPerPage));

  if (currentPage > totalPages - 1) {
    currentPage = totalPages - 1;
  }

  const start = currentPage * itemsPerPage;
  const end = start + itemsPerPage;

  artCards.forEach((card, index) => {
    const isCurrentPage = index >= start && index < end;
    card.classList.toggle("is-hidden", !isCurrentPage);
  });

  prevPageButton.disabled = currentPage === 0;
  nextPageButton.disabled = currentPage >= totalPages - 1;
}

prevPageButton.addEventListener("click", () => {
  if (currentPage > 0) {
    currentPage -= 1;
    updateGalleryPage();
  }
});

nextPageButton.addEventListener("click", () => {
  const totalPages = Math.max(1, Math.ceil(getArtCards().length / itemsPerPage));

  if (currentPage < totalPages - 1) {
    currentPage += 1;
    updateGalleryPage();
  }
});

document.addEventListener("click", (event) => {
  const trigger = event.target.closest(".preview-trigger");

  if (!trigger) {
    return;
  }

  lightboxImage.src = trigger.dataset.src;
  lightboxImage.alt = `${trigger.dataset.category} preview: ${trigger.dataset.title}`;
  lightboxTitle.textContent = trigger.dataset.title;
  lightboxCategory.textContent = trigger.dataset.category;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
});

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
  document.body.style.overflow = "";
}

lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
    closeLightbox();
  }
});

updateGalleryPage();

addDiscoveredImages().then(updateGalleryPage);
