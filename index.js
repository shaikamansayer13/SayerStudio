const WHATSAPP_NUMBER = "916309130028";
const INSTAGRAM_HANDLE = "sayer_studio_";
const REVIEWS_STORAGE_KEY = "sayer_studio_reviews_v1";

// Mobile Navigation Toggle
const menuToggle = document.getElementById("menuToggle");
const mobileNav = document.getElementById("mobileNav");

if (menuToggle && mobileNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Case Study Modal Data
const projectData = {
  "nm-motors": {
    category: "Automotive & Repair • nmmotors.in",
    title: "NM Motors",
    desc: "Reliable mechanical work, expert body repair and clear communication from inspection to delivery.",
    highlights: [
      "Clean service cards highlighting mechanical work, body repair, and inspection process",
      "Mobile-first layout engineered for quick calls and direct inquiries",
      "Smooth scroll interactions and clear trust-building structure from hero to footer",
    ],
  },
  "rise-star-legacy": {
    category: "Beauty & Wellness • RAK",
    title: "Rise and Star Legacy",
    desc: "Salon-quality hair styling, manicure & pedicure, facials, henna, bridal makeup, and relaxing spa treatments — delivered straight to your villa or home across RAK.",
    highlights: [
      "Organized treatment menu covering hair, nails, facials, henna, bridal, and spa services",
      "Simple at-home villa booking flow built for mobile visitors across RAK",
      "Warm, premium visual hierarchy designed to drive repeat bookings",
    ],
  },
};

function buildWhatsAppUrl(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

// Modal Controls
const modal = document.getElementById("projectModal");
const modalClose = document.getElementById("modalClose");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalHighlights = document.getElementById("modalHighlights");
const modalCta = document.getElementById("modalCta");

function openModal(projectKey) {
  const data = projectData[projectKey];
  if (!data || !modal) return;

  modalCategory.textContent = data.category;
  modalTitle.textContent = data.title;
  modalDesc.textContent = data.desc;
  modalHighlights.innerHTML = data.highlights
    .map((item) => `<li>${item}</li>`)
    .join("");

  if (modalCta) {
    modalCta.href = buildWhatsAppUrl(
      `Hi Sayer Studio, I saw the ${data.title} build and would like to book a website consultation.`,
    );
  }

  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = "";
}

document.querySelectorAll(".open-modal-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openModal(btn.dataset.project);
  });
});

document.querySelectorAll(".project-gallery").forEach((gallery) => {
  gallery.addEventListener("click", () => {
    const key = gallery.closest(".project-card")?.dataset.project;
    if (key) openModal(key);
  });
});

if (modalClose) modalClose.addEventListener("click", closeModal);
if (modalCta) modalCta.addEventListener("click", closeModal);

if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && !modal.hidden) {
    closeModal();
  }
});

// Audit Form -> Generate & Copy Instagram DM + Populate WhatsApp Link
const auditForm = document.getElementById("auditForm");
const dmPreview = document.getElementById("dmPreview");
const dmText = document.getElementById("dmText");
const copyAgainBtn = document.getElementById("copyAgainBtn");
const waSubmitLink = document.getElementById("waSubmitLink");

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
  }
}

if (auditForm) {
  auditForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const business = document.getElementById("businessName").value.trim();
    const type = document.getElementById("projectType").value;
    const link = document.getElementById("siteLink").value.trim();

    const message = `Hi @${INSTAGRAM_HANDLE}! I'd like a free 60-sec mobile audit.\n\nBusiness: ${business}\nNeed: ${type}\nLink/Handle: ${link}`;

    dmText.textContent = message;
    dmPreview.hidden = false;

    if (waSubmitLink) {
      waSubmitLink.href = buildWhatsAppUrl(
        `Hi Sayer Studio! I'd like to book a free 60-sec mobile audit.\n\nBusiness: ${business}\nNeed: ${type}\nLink/Handle: ${link}`,
      );
    }

    await copyToClipboard(message);
  });
}

if (copyAgainBtn) {
  copyAgainBtn.addEventListener("click", async () => {
    await copyToClipboard(dmText.textContent);
    const original = copyAgainBtn.textContent;
    copyAgainBtn.textContent = "Copied!";
    setTimeout(() => {
      copyAgainBtn.textContent = original;
    }, 1500);
  });
}

// Client Reviews (localStorage-backed; replaces empty state on first review)
const reviewsList = document.getElementById("reviewsList");
const reviewForm = document.getElementById("reviewForm");
const reviewShareRow = document.getElementById("reviewShareRow");
const reviewWaLink = document.getElementById("reviewWaLink");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveReviews(items) {
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function renderReviews(items) {
  if (!reviewsList) return;

  if (!items.length) {
    reviewsList.innerHTML = `
      <div class="review-card review-empty">
        <p class="review-quote">No client reviews published yet. Once your project wraps, use the form to add the first review.</p>
      </div>
    `;
    return;
  }

  reviewsList.innerHTML = items
    .map((item) => {
      const rating = Math.min(5, Math.max(1, Number(item.rating) || 5));
      const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
      return `
        <article class="review-card">
          <div class="review-top">
            <span class="pill pill-cyan">${escapeHtml(item.project)}</span>
            <span class="review-stars" aria-label="${rating} out of 5 stars">${stars}</span>
          </div>
          <p class="review-quote">"${escapeHtml(item.quote)}"</p>
          <div class="review-author">
            <strong>${escapeHtml(item.name)}</strong>
            <span>Verified Client</span>
          </div>
        </article>
      `;
    })
    .join("");
}

let reviewsState = loadReviews();
renderReviews(reviewsState);

if (reviewForm) {
  reviewForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("reviewerName").value.trim();
    const project = document.getElementById("reviewerProject").value.trim();
    const rating = Number(document.getElementById("reviewRating").value) || 5;
    const quote = document.getElementById("reviewQuote").value.trim();

    if (!name || !project || !quote) return;

    const newReview = { name, project, rating, quote };
    reviewsState = [newReview, ...reviewsState];
    saveReviews(reviewsState);
    renderReviews(reviewsState);

    if (reviewShareRow && reviewWaLink) {
      reviewWaLink.href = buildWhatsAppUrl(
        `New client review for Sayer Studio (${project}) from ${name} (${rating}/5): "${quote}"`,
      );
      reviewShareRow.hidden = false;
    }

    reviewForm.reset();
  });
}

const copyrightYear = document.getElementById("copyrightYear");
if (copyrightYear) {
  copyrightYear.textContent = String(new Date().getFullYear());
}
