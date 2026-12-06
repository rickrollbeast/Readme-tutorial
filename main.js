/* =========================================================
   Hoopers – shared script
   Loaded on every page. Each section checks that its elements
   exist before using them, so missing sections never throw.

   Sections and the page elements they depend on:
   - Navigation: #nav-toggle, #site-nav, .site-nav__link (all pages)
   - Header scroll state: #site-header (all pages)
   - Dark mode: #theme-toggle (all pages)
   - Back to top: #back-to-top (all pages)
   - Scroll reveal: .reveal (Home and other pages)
   - Current year: #current-year (footer, all pages)
   - Carousel: [data-carousel] (Home)
   - Shop: #product-grid and filters (shop.html)
   - Utilities: small helpers used by the sections above

   Shop (catalog, filters, pagination, product detail) is in the SHOP section.
   Later steps add: Cart, Accordion, Form Validation, Counters.
   ========================================================= */

/* ---------- Utilities ---------- */

/** Returns the element matching selector, or null. Never throws. */
const $ = (selector, root = document) => root.querySelector(selector);

/** Returns an array of elements matching selector. */
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/** Debounce: delays fn until calls stop for `wait` milliseconds. */
const debounce = (fn, wait = 250) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
};

/** Reduced-motion check, used to skip non-essential animation. */
const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Navigation ---------- */

const initNavigation = () => {
  const toggle = $("#nav-toggle");
  const nav = $("#site-nav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    setOpen(!isOpen);
    if (!isOpen) {
      const firstLink = $(".site-nav__link", nav);
      firstLink?.focus();
    } else {
      toggle.focus();
    }
  });

  // Close when a link inside the menu is clicked
  nav.addEventListener("click", (event) => {
    if (event.target.closest(".site-nav__link")) setOpen(false);
  });

  // Close on Escape and return focus to the toggle
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  // Reset the mobile menu when the viewport grows to desktop size
  const desktopQuery = window.matchMedia("(min-width: 900px)");
  desktopQuery.addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });

  // Mark the current page link as active, based on the file name
  const currentFile = window.location.pathname.split("/").pop() || "index.html";
  $$(".site-nav__link").forEach((link) => {
    const isCurrent = link.getAttribute("href") === currentFile;
    link.classList.toggle("is-active", isCurrent);
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

/* ---------- Header scroll state ---------- */

const initHeaderScroll = () => {
  const header = $("#site-header");
  if (!header) return;

  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
};

/* ---------- Dark mode ---------- */

const THEME_KEY = "hoopers-theme";

const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
  const toggle = $("#theme-toggle");
  if (toggle) {
    toggle.setAttribute("aria-pressed", String(theme === "dark"));
  }
};

const readStoredTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null; // storage blocked: fall back to system preference
  }
};

const storeTheme = (theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage unavailable: the choice applies for this visit only */
  }
};

const initTheme = () => {
  // First visit: follow the system preference. Afterwards: use the stored choice.
  const stored = readStoredTheme();
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(stored || (systemDark ? "dark" : "light"));

  const toggle = $("#theme-toggle");
  if (!toggle) return;

  toggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    storeTheme(next);
  });
};

/* ---------- Back to top ---------- */

const initBackToTop = () => {
  const button = $("#back-to-top");
  if (!button) return;

  const update = () => {
    button.classList.toggle("is-visible", window.scrollY > 600);
  };

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });

  window.addEventListener("scroll", update, { passive: true });
  update();
};

/* ---------- Scroll reveal ---------- */

const initReveal = () => {
  const items = $$(".reveal");
  if (!items.length) return;

  // Without IntersectionObserver or with reduced motion, show everything at once
  if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  items.forEach((item) => observer.observe(item));
};

/* ---------- Footer year ---------- */

const initCurrentYear = () => {
  const year = $("#current-year");
  if (year) year.textContent = new Date().getFullYear();
};

/* ---------- Carousel (testimonials) ---------- */

const initCarousel = () => {
  $$("[data-carousel]").forEach((carousel) => {
    const track = $("[data-carousel-track]", carousel);
    const prev = $("[data-carousel-prev]", carousel);
    const next = $("[data-carousel-next]", carousel);
    const dotsWrap = $("[data-carousel-dots]", carousel);
    if (!track) return;

    const slides = $$(":scope > *", track);
    if (!slides.length) return;

    // Build one dot per slide
    const dots = slides.map((_, index) => {
      if (!dotsWrap) return null;
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel__dot";
      dot.setAttribute("aria-label", `Show testimonial ${index + 1} of ${slides.length}`);
      dot.addEventListener("click", () => scrollToSlide(index));
      dotsWrap.appendChild(dot);
      return dot;
    });

    const currentIndex = () => {
      const width = slides[0].offsetWidth + parseFloat(getComputedStyle(track).columnGap || 0);
      return Math.min(slides.length - 1, Math.round(track.scrollLeft / width));
    };

    const scrollToSlide = (index) => {
      const target = slides[Math.max(0, Math.min(index, slides.length - 1))];
      track.scrollTo({
        left: target.offsetLeft - track.offsetLeft,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    };

    const updateDots = () => {
      const index = currentIndex();
      dots.forEach((dot, i) => {
        if (dot) dot.setAttribute("aria-current", String(i === index));
      });
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;
    };

    prev?.addEventListener("click", () => scrollToSlide(currentIndex() - 1));
    next?.addEventListener("click", () => scrollToSlide(currentIndex() + 1));

    // Arrow keys work when the track or its buttons have focus
    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollToSlide(currentIndex() - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollToSlide(currentIndex() + 1);
      }
    });

    track.addEventListener("scroll", debounce(updateDots, 80), { passive: true });
    window.addEventListener("resize", debounce(updateDots, 150));
    updateDots();
  });
};

/* =========================================================
   SHOP: product catalog, filters, search, sorting, pagination,
   product rendering, and product detail (shop.html only).
   Depends on: #shop-listing, #filter-sidebar, #filter-form,
   #search-input, #sort-select, #view-grid, #view-list,
   #product-grid, #results-count, #pagination, #active-filter,
   #filters-open, #filters-close, #filter-overlay, #product-detail.
   Other pages skip this section because #product-grid is absent.
   Add to Cart: dispatches "hoopers:add-to-cart" (wired in the Cart step).
   ========================================================= */

/* ---------- Product catalog (single source of truth) ---------- */
const PRODUCTS = [
  { id: "pro-composite-indoor-ball", name: "Pro Composite Indoor Ball", category: "basketballs", ballSize: 7, indoorOutdoor: "indoor", brand: "Hoopers", price: 69.99, originalPrice: 79.99, rating: 4.8, reviewCount: 412, sizes: [], stock: 35, featured: true, dateAdded: "2026-09-14", tags: ["best-seller"], shortDescription: "Official-size indoor ball with a soft composite cover.", description: "Composite leather cover, deep channel grooves, and a steady bounce for hardwood courts. Official size 7, about 29.5 inches around, and a favorite for players who train several times a week.", image: "images/products/pro-composite-indoor-ball.jpg", imageSearchTerm: "basketball on hardwood court, side lighting" },
  { id: "street-outdoor-rubber-ball", name: "Street Outdoor Rubber Ball", category: "basketballs", ballSize: 7, indoorOutdoor: "outdoor", brand: "Ridgeline Athletic", price: 24.99, rating: 4.5, reviewCount: 286, sizes: [], stock: 60, featured: true, dateAdded: "2026-06-02", tags: [], shortDescription: "Durable rubber ball built for asphalt and concrete.", description: "Rugged rubber cover with a deep tread pattern for outdoor grip. It holds up to rain and rough pavement, making it a good everyday ball for park runs.", image: "images/products/street-outdoor-rubber-ball.jpg", imageSearchTerm: "outdoor rubber basketball on asphalt" },
  { id: "youth-size-5-training-ball", name: "Youth Size 5 Training Ball", category: "basketballs", ballSize: 5, indoorOutdoor: "both", brand: "Hoopers", price: 29.99, originalPrice: 34.99, rating: 4.7, reviewCount: 198, sizes: [], stock: 48, featured: true, dateAdded: "2026-10-01", tags: ["new"], shortDescription: "Size 5 ball sized for ages 8 to 12.", description: "Sized for younger hands so kids can build shooting form and ball control. Works indoors or outdoors and keeps its shape through regular practice.", image: "images/products/youth-size-5-training-ball.jpg", imageSearchTerm: "youth basketball size 5 on grass court" },
  { id: "mini-size-1-ball", name: "Mini Size 1 Ball", category: "basketballs", ballSize: 1, indoorOutdoor: "both", brand: "Northgate Sport", price: 12.99, rating: 4.4, reviewCount: 154, sizes: [], stock: 80, featured: false, dateAdded: "2026-03-18", tags: [], shortDescription: "Tiny ball for toddlers and first touches.", description: "A soft, easy-grip ball for the youngest players. Good for first dribbles and backyard fun, and a simple gift for a little hooper.", image: "images/products/mini-size-1-ball.jpg", imageSearchTerm: "mini basketball held in hand" },
  { id: "womens-size-6-indoor-ball", name: "Women's Size 6 Indoor Ball", category: "basketballs", ballSize: 6, indoorOutdoor: "indoor", brand: "Courtside Co.", price: 44.99, rating: 4.6, reviewCount: 121, sizes: [], stock: 22, featured: false, dateAdded: "2026-08-05", tags: [], shortDescription: "Women's game ball with a composite indoor cover.", description: "Women's size 6 with a composite cover for a secure grip on indoor courts. Sized and weighted to league specifications for players who want precise handling.", image: "images/products/womens-size-6-indoor-ball.jpg", imageSearchTerm: "women's basketball indoor gym floor" },
  { id: "official-size-7-outdoor-ball", name: "Official Size 7 Outdoor Ball", category: "basketballs", ballSize: 7, indoorOutdoor: "outdoor", brand: "Northgate Sport", price: 32.99, rating: 4.3, reviewCount: 240, sizes: [], stock: 40, featured: false, dateAdded: "2026-04-21", tags: [], shortDescription: "Official size 7 ball for outdoor courts.", description: "Official men's size with a rubber cover built for outdoor play. A solid choice for pickup games and league practice.", image: "images/products/official-size-7-outdoor-ball.jpg", imageSearchTerm: "official basketball outdoor court sunlight" },
  { id: "composite-size-6-pro-ball", name: "Composite Size 6 Pro Ball", category: "basketballs", ballSize: 6, indoorOutdoor: "indoor", brand: "Hoopers", price: 54.99, rating: 4.7, reviewCount: 88, sizes: [], stock: 18, featured: false, dateAdded: "2026-07-11", tags: ["new"], shortDescription: "Pro-feel women's ball with a premium composite cover.", description: "A premium composite cover with a tacky feel that helps ball control during quick handle work. Sized for women's leagues and built to hold its shape through a long season.", image: "images/products/composite-size-6-pro-ball.jpg", imageSearchTerm: "basketball composite texture close up" },
  { id: "premium-leather-size-7-ball", name: "Premium Leather Size 7 Ball", category: "basketballs", ballSize: 7, indoorOutdoor: "indoor", brand: "Courtside Co.", price: 64.99, rating: 4.9, reviewCount: 64, sizes: [], stock: 9, featured: true, dateAdded: "2026-05-12", tags: ["best-seller"], shortDescription: "Full-grain leather ball with a classic feel.", description: "A full-grain leather cover for players who want a traditional touch and a warm, natural grip. Best kept for indoor play on wood courts.", image: "images/products/premium-leather-size-7-ball.jpg", imageSearchTerm: "leather basketball on wooden court" },
  { id: "size-6-outdoor-practice-ball", name: "Size 6 Outdoor Practice Ball", category: "basketballs", ballSize: 6, indoorOutdoor: "outdoor", brand: "Ridgeline Athletic", price: 39.99, rating: 4.2, reviewCount: 57, sizes: [], stock: 27, featured: false, dateAdded: "2026-02-08", tags: [], shortDescription: "Durable women's ball for outdoor practice.", description: "A rubber cover with a deep channel pattern that keeps grip on wet or dusty courts. A practical choice for outdoor training and park sessions.", image: "images/products/size-6-outdoor-practice-ball.jpg", imageSearchTerm: "basketball outdoor rubber close up" },
  { id: "size-7-indoor-practice-ball", name: "Size 7 Indoor Practice Ball", category: "basketballs", ballSize: 7, indoorOutdoor: "indoor", brand: "Northgate Sport", price: 49.99, rating: 4.4, reviewCount: 109, sizes: [], stock: 31, featured: false, dateAdded: "2026-01-27", tags: [], shortDescription: "Affordable indoor ball for everyday play.", description: "A composite cover that keeps a smooth bounce for regular gym time and team practice. A dependable choice for players who want quality without the premium price.", image: "images/products/size-7-indoor-practice-ball.jpg", imageSearchTerm: "basketball gym practice" },
  { id: "court-runner-shoe", name: "Court Runner Shoe", category: "shoes", ballSize: null, indoorOutdoor: null, brand: "Ridgeline Athletic", price: 99.99, rating: 4.6, reviewCount: 310, sizes: ["Adult S", "Adult M", "Adult L", "Adult XL"], stock: 30, featured: true, dateAdded: "2026-05-20", tags: [], shortDescription: "Lightweight shoe with supportive cushioning for quick cuts.", description: "A breathable upper and responsive midsole help you stay quick on the court. Check the size chart and choose your usual size, or go half a size up for extra room.", image: "images/products/court-runner-shoe.jpg", imageSearchTerm: "white basketball shoes side view studio" },
  { id: "premium-signature-shoe", name: "Premium Signature Shoe", category: "shoes", ballSize: null, indoorOutdoor: null, brand: "Hoopers", price: 179.99, originalPrice: 199.99, rating: 4.9, reviewCount: 155, sizes: ["Adult M", "Adult L", "Adult XL"], unavailableSizes: ["Adult XL"], stock: 12, featured: true, dateAdded: "2026-09-01", tags: ["best-seller"], shortDescription: "Top-tier shoe with full ankle support and superior grip.", description: "Full-length cushioning and a secure heel lock for players who play hard. Designed for indoor courts and built to last through a full season.", image: "images/products/premium-signature-shoe.jpg", imageSearchTerm: "basketball shoe on court, close up detail" },
  { id: "agility-low-shoe", name: "Agility Low Shoe", category: "shoes", ballSize: null, indoorOutdoor: null, brand: "Northgate Sport", price: 74.99, rating: 4.2, reviewCount: 96, sizes: ["Youth S", "Youth M", "Youth L"], stock: 25, featured: false, dateAdded: "2026-02-10", tags: [], shortDescription: "Low-cut youth shoe for speed and flexibility.", description: "A flexible low-cut design that supports fast direction changes without restricting movement. Sized for youth players growing into their first serious shoes.", image: "images/products/agility-low-shoe.jpg", imageSearchTerm: "youth basketball shoes white background" },
  { id: "hightop-pro-shoe", name: "Hightop Pro Shoe", category: "shoes", ballSize: null, indoorOutdoor: null, brand: "Courtside Co.", price: 129.99, rating: 4.5, reviewCount: 73, sizes: ["Adult S", "Adult M", "Adult L"], stock: 0, featured: false, dateAdded: "2026-10-20", tags: ["new"], shortDescription: "High-top support for players who need extra ankle stability.", description: "A padded collar and reinforced heel add stability for players who want extra ankle support. Currently sold out, so check back for restock.", image: "images/products/hightop-pro-shoe.jpg", imageSearchTerm: "high top basketball shoe studio" },
  { id: "reversible-team-jersey", name: "Reversible Team Jersey", category: "apparel", ballSize: null, indoorOutdoor: null, brand: "Hoopers", price: 39.99, rating: 4.6, reviewCount: 142, sizes: ["Youth M", "Youth L", "Adult S", "Adult M", "Adult L", "Adult XL"], unavailableSizes: ["Youth M"], stock: 55, featured: true, dateAdded: "2026-04-08", tags: [], shortDescription: "Two-color reversible jersey for team play.", description: "Lightweight, moisture-wicking fabric in two colors so teams can switch looks in one practice. Mesh panels keep players cool during long games.", image: "images/products/reversible-team-jersey.jpg", imageSearchTerm: "reversible basketball jersey on bench" },
  { id: "compression-training-shorts", name: "Compression Training Shorts", category: "apparel", ballSize: null, indoorOutdoor: null, brand: "Ridgeline Athletic", price: 24.99, rating: 4.4, reviewCount: 201, sizes: ["Adult S", "Adult M", "Adult L", "Adult XL"], stock: 70, featured: false, dateAdded: "2026-01-15", tags: [], shortDescription: "Fitted shorts that move with you.", description: "Four-way stretch fabric with a snug fit that supports quick movement and reduces chafing. Wear them alone for practice or under game shorts.", image: "images/products/compression-training-shorts.jpg", imageSearchTerm: "basketball compression shorts athlete" },
  { id: "warmup-hoodie", name: "Warm-Up Hoodie", category: "apparel", ballSize: null, indoorOutdoor: null, brand: "Courtside Co.", price: 54.99, rating: 4.3, reviewCount: 67, sizes: ["Adult S", "Adult M", "Adult L", "Adult XL"], stock: 26, featured: false, dateAdded: "2026-11-01", tags: ["new"], shortDescription: "Midweight hoodie for warm-ups and cool-downs.", description: "A soft fleece-lined interior and relaxed fit for warm-ups before games and cool-downs after practice.", image: "images/products/warmup-hoodie.jpg", imageSearchTerm: "basketball warm-up hoodie on player" },
  { id: "practice-shooting-shirt", name: "Practice Shooting Shirt", category: "apparel", ballSize: null, indoorOutdoor: null, brand: "Northgate Sport", price: 29.99, rating: 4.1, reviewCount: 58, sizes: ["Adult S", "Adult M", "Adult L"], stock: 34, featured: false, dateAdded: "2026-07-22", tags: [], shortDescription: "Breathable tee built for drills.", description: "A light, breathable tee with flatlock seams that won't rub during long shooting sessions. It layers easily under a jersey.", image: "images/products/practice-shooting-shirt.jpg", imageSearchTerm: "basketball practice t-shirt athlete" },
  { id: "weighted-trainer-ball", name: "Weighted Trainer Ball", category: "training", ballSize: null, indoorOutdoor: null, brand: "Hoopers", price: 44.99, rating: 4.5, reviewCount: 77, sizes: [], stock: 20, featured: false, dateAdded: "2026-06-18", tags: [], shortDescription: "Slightly heavier ball for strength and handle work.", description: "Extra weight builds wrist strength and control during dribbling drills. Use it alongside your regular ball, not as a game ball.", image: "images/products/weighted-trainer-ball.jpg", imageSearchTerm: "weighted basketball training ball" },
  { id: "agility-cone-set", name: "Agility Cone Set", category: "training", ballSize: null, indoorOutdoor: null, brand: "Ridgeline Athletic", price: 29.99, rating: 4.7, reviewCount: 109, sizes: [], stock: 50, featured: false, dateAdded: "2026-03-30", tags: [], shortDescription: "Set of 12 cones for drills and footwork.", description: "Twelve bright cones that mark out drill lanes, cuts, and ball-handling patterns. They stack for easy storage between sessions.", image: "images/products/agility-cone-set.jpg", imageSearchTerm: "basketball training cones on court" },
  { id: "mini-hoop-set", name: "Mini Hoop Set", category: "hoop", ballSize: null, indoorOutdoor: null, brand: "Northgate Sport", price: 34.99, rating: 4.4, reviewCount: 88, sizes: [], stock: 33, featured: false, dateAdded: "2026-05-05", tags: [], shortDescription: "Over-the-door hoop and foam ball for home play.", description: "Mounts over most doors and includes a foam ball for safe indoor fun. A good way for younger players to practice shots at home.", image: "images/products/mini-hoop-set.jpg", imageSearchTerm: "mini basketball hoop over door" },
  { id: "wall-mount-rim", name: "Wall-Mount Rim", category: "hoop", ballSize: null, indoorOutdoor: null, brand: "Courtside Co.", price: 74.99, rating: 4.6, reviewCount: 49, sizes: [], stock: 15, featured: false, dateAdded: "2026-08-28", tags: ["new"], shortDescription: "Heavy-duty steel rim for garage or wall installation.", description: "A heavy-duty steel rim with a breakaway design to reduce the chance of damage. Mounting hardware is included. Check that your wall can take the load before installing.", image: "images/products/wall-mount-rim.jpg", imageSearchTerm: "wall mounted basketball rim garage" },
  { id: "ball-pump-needle-set", name: "Ball Pump with Needle Set", category: "care", ballSize: null, indoorOutdoor: null, brand: "Hoopers", price: 12.99, rating: 4.3, reviewCount: 412, sizes: [], stock: 120, featured: true, dateAdded: "2026-01-02", tags: [], shortDescription: "Compact pump with needles for every ball type.", description: "A dual-action pump that inflates quickly, with a needle set for balls and other inflatables. Keep it in your bag so your ball is always ready.", image: "images/products/ball-pump-needle-set.jpg", imageSearchTerm: "basketball pump needle set" },
  { id: "mesh-ball-carry-bag", name: "Mesh Ball Carry Bag", category: "care", ballSize: null, indoorOutdoor: null, brand: "Ridgeline Athletic", price: 19.99, rating: 4.5, reviewCount: 133, sizes: [], stock: 64, featured: false, dateAdded: "2026-02-27", tags: [], shortDescription: "Breathable mesh bag that carries up to three balls.", description: "Ventilated mesh keeps balls dry and lets them air out after play. A zippered top and shoulder strap make it easy to carry.", image: "images/products/mesh-ball-carry-bag.jpg", imageSearchTerm: "mesh basketball bag" },
  { id: "ball-care-kit", name: "Ball Care Kit", category: "care", ballSize: null, indoorOutdoor: null, brand: "Hoopers", price: 19.99, rating: 4.6, reviewCount: 98, sizes: [], stock: 40, featured: false, dateAdded: "2026-09-09", tags: ["best-seller"], shortDescription: "Everything to keep your balls inflated, gripped, and game-ready.", description: "A zippered carry bag holds a hand pump with hose, a set of needle attachments, a Ball Grip & Cleaner spray, a microfiber cloth, a pressure gauge, a whistle on a lanyard, and a braided rope. Use the spray and cloth after each session to protect grip on leather and composite balls, and check pressure with the gauge before play.", image: "images/products/ball-care-kit.jpg", imageSearchTerm: "basketball cleaning kit" },
];

/* ---------- Shop constants ---------- */
const PAGE_SIZE = 12;
const SKELETON_MS = 600;

const CATEGORY_LABELS = {
  basketballs: "Basketballs",
  shoes: "Shoes",
  apparel: "Jerseys and Apparel",
  training: "Training Gear",
  hoop: "Hoop Accessories",
  care: "Ball Care",
};

// Home page links use ?category=jerseys, which maps to the apparel category
const CATEGORY_ALIASES = { jerseys: "apparel" };

const BALL_SIZE_LABELS = { 1: "Mini (1)", 5: "Youth (5)", 6: "Women's (6)", 7: "Official (7)" };

const INDOOR_LABELS = { indoor: "Indoor", outdoor: "Outdoor", both: "Indoor and outdoor" };

const SORTERS = {
  featured: (a, b) => Number(b.featured) - Number(a.featured) || a.id.localeCompare(b.id),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  newest: (a, b) => b.dateAdded.localeCompare(a.dateAdded),
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
};

const moneyFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const formatMoney = (value) => moneyFormatter.format(value);

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

// Derived fields: stock status and sale percentage are computed, never hardcoded.
const CATALOG = PRODUCTS.map((product) => ({ ...product, inStock: product.stock > 0 }));

const isOnSale = (product) => Boolean(product.originalPrice) && product.originalPrice > product.price;

const discountPercent = (product) =>
  isOnSale(product) ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

const priceMarkup = (product) =>
  isOnSale(product)
    ? `<span class="price price--sale">${formatMoney(product.price)}</span> <span class="price__original">${formatMoney(product.originalPrice)}</span>`
    : `<span class="price">${formatMoney(product.price)}</span>`;

const starsMarkup = (rating) => {
  const filled = Math.round(rating);
  return `<span class="stars" role="img" aria-label="Rated ${rating.toFixed(1)} out of 5">${"★".repeat(filled)}${"☆".repeat(5 - filled)}</span>`;
};

/* ---------- Filter state ---------- */
const shopState = {
  categories: new Set(),
  ballSizes: new Set(),
  indoor: "all",
  minPrice: null,
  maxPrice: null,
  sizes: new Set(),
  brands: new Set(),
  minRating: 0,
  inStockOnly: false,
  search: "",
  sort: "featured",
  page: 1,
};

const matchesFilters = (product, state) => {
  if (state.categories.size && !state.categories.has(product.category)) return false;
  if (state.ballSizes.size && !(product.ballSize && state.ballSizes.has(String(product.ballSize)))) return false;
  if (state.indoor !== "all" && !(product.indoorOutdoor === state.indoor || product.indoorOutdoor === "both")) return false;
  if (state.minPrice !== null && product.price < state.minPrice) return false;
  if (state.maxPrice !== null && product.price > state.maxPrice) return false;
  if (state.sizes.size && !product.sizes.some((size) => state.sizes.has(size))) return false;
  if (state.brands.size && !state.brands.has(product.brand)) return false;
  if (state.minRating && product.rating < state.minRating) return false;
  if (state.inStockOnly && !product.inStock) return false;
  if (state.search) {
    const haystack = `${product.name} ${product.brand} ${product.description}`.toLowerCase();
    if (!haystack.includes(state.search.toLowerCase())) return false;
  }
  return true;
};

const getFilteredProducts = () =>
  CATALOG.filter((product) => matchesFilters(product, shopState)).sort(SORTERS[shopState.sort] || SORTERS.featured);

/* ---------- Product rendering ---------- */
const productCardMarkup = (product) => {
  const hasOptions = product.sizes.length > 0;
  const badges = [
    product.tags.includes("new") ? '<span class="badge badge--new">New</span>' : "",
    product.tags.includes("best-seller") ? '<span class="badge badge--best">Best Seller</span>' : "",
    isOnSale(product) ? `<span class="badge badge--sale">${discountPercent(product)}% off</span>` : "",
    product.inStock ? "" : '<span class="badge badge--sold">Sold Out</span>',
  ].join("");

  let action;
  if (!product.inStock) {
    action = '<button class="btn btn--ghost btn--block" type="button" disabled>Sold Out</button>';
  } else if (hasOptions) {
    action = `<button class="btn btn--ghost btn--block" type="button" data-open-product="${product.id}">Choose Options</button>`;
  } else {
    action = `<button class="btn btn--primary btn--block" type="button" data-add-to-cart="${product.id}">Add to Cart</button>`;
  }

  return `
    <li class="product-item">
      <article class="card product-card${product.inStock ? "" : " is-sold-out"}">
        <a class="card__media" href="#product=${product.id}" aria-label="View ${escapeHtml(product.name)}">
          <img src="${product.image}" width="800" height="600" alt="Photo of ${escapeHtml(product.name)}" loading="lazy">
        </a>
        <div class="card__body">
          <div class="badge-row">${badges}</div>
          <span class="label">${CATEGORY_LABELS[product.category]}</span>
          <h3 class="product-card__title"><a href="#product=${product.id}">${escapeHtml(product.name)}</a></h3>
          <p class="product-card__meta">${starsMarkup(product.rating)} <span class="text-muted">(${product.reviewCount})</span></p>
          <p class="product-card__price">${priceMarkup(product)}</p>
          ${action}
        </div>
      </article>
    </li>`;
};

const skeletonMarkup = (count) =>
  Array.from({ length: count }, () => `
    <li class="product-item" aria-hidden="true">
      <div class="product-skeleton">
        <div class="skeleton skeleton--media"></div>
        <div class="skeleton skeleton--line"></div>
        <div class="skeleton skeleton--line skeleton--short"></div>
      </div>
    </li>`).join("");

const renderPagination = (pageCount) => {
  const nav = $("#pagination");
  if (!nav) return;
  if (pageCount <= 1) {
    nav.innerHTML = "";
    return;
  }
  const page = shopState.page;
  const numbers = Array.from({ length: pageCount }, (_, index) => index + 1)
    .map((number) => `<button class="page-btn" type="button" data-page="${number}" aria-label="Page ${number}"${number === page ? ' aria-current="page"' : ""}>${number}</button>`)
    .join("");

  nav.innerHTML = `
    <button class="btn btn--ghost" type="button" data-page="${page - 1}" ${page === 1 ? "disabled" : ""}>Previous</button>
    <div class="page-numbers">${numbers}</div>
    <button class="btn btn--ghost" type="button" data-page="${page + 1}" ${page === pageCount ? "disabled" : ""}>Next</button>`;
};

const renderActiveFilter = () => {
  const box = $("#active-filter");
  if (!box) return;
  const labels = [
    ...[...shopState.categories].map((key) => CATEGORY_LABELS[key]),
    ...[...shopState.ballSizes].map((size) => BALL_SIZE_LABELS[size]),
  ];
  box.hidden = labels.length === 0;
  $("#active-filter-text").textContent = labels.length ? `Showing: ${labels.join(", ")}` : "";
};

const renderResults = () => {
  const grid = $("#product-grid");
  if (!grid) return;

  const results = getFilteredProducts();
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  shopState.page = Math.min(shopState.page, pageCount);

  const start = (shopState.page - 1) * PAGE_SIZE;
  const pageItems = results.slice(start, start + PAGE_SIZE);

  grid.innerHTML = pageItems.length
    ? pageItems.map(productCardMarkup).join("")
    : '<li class="empty-state"><p>No products match these filters.</p><button class="btn btn--ghost" type="button" data-clear-filters>Clear All Filters</button></li>';

  $("#results-count").textContent = `Showing ${results.length} of ${CATALOG.length} products`;
  renderPagination(pageCount);
  renderActiveFilter();
};

/* ---------- Form <-> state sync ---------- */
const readFormIntoState = () => {
  const form = $("#filter-form");
  const checkedValues = (name) => $$(`input[name="${name}"]:checked`, form).map((input) => input.value);
  const numberValue = (selector) => {
    const value = parseFloat($(selector, form).value);
    return Number.isFinite(value) ? value : null;
  };

  shopState.categories = new Set(checkedValues("category"));
  shopState.ballSizes = new Set(checkedValues("ballSize"));
  shopState.sizes = new Set(checkedValues("size"));
  shopState.brands = new Set(checkedValues("brand"));
  shopState.indoor = checkedValues("indoor")[0] || "all";
  shopState.minPrice = numberValue("#price-min");
  shopState.maxPrice = numberValue("#price-max");
  shopState.minRating = Number(checkedValues("rating")[0]) || 0;
  shopState.inStockOnly = $("#in-stock", form).checked;
  shopState.page = 1;
};

const syncFormFromState = () => {
  const form = $("#filter-form");
  if (!form) return;

  const setChecks = (name, active) =>
    $$(`input[name="${name}"]`, form).forEach((input) => {
      input.checked = active.has(input.value);
    });

  setChecks("category", shopState.categories);
  setChecks("ballSize", shopState.ballSizes);
  setChecks("size", shopState.sizes);
  setChecks("brand", shopState.brands);

  $$('input[name="indoor"]', form).forEach((input) => {
    input.checked = input.value === shopState.indoor;
  });
  $$('input[name="rating"]', form).forEach((input) => {
    input.checked = (Number(input.value) || 0) === shopState.minRating;
  });

  $("#price-min", form).value = shopState.minPrice ?? "";
  $("#price-max", form).value = shopState.maxPrice ?? "";
  $("#in-stock", form).checked = shopState.inStockOnly;
  $("#search-input").value = shopState.search;
  $("#sort-select").value = shopState.sort;
};

const applyFormChanges = () => {
  readFormIntoState();
  renderResults();
};

/** Updates the address bar without reloading. Ignored if the browser blocks it (e.g. file://). */
const setUrlQuietly = (url) => {
  try {
    history.replaceState(history.state, "", url);
  } catch {
    /* the filters still work; only the shareable URL is skipped */
  }
};

const resetFilters = () => {
  Object.assign(shopState, {
    categories: new Set(),
    ballSizes: new Set(),
    indoor: "all",
    minPrice: null,
    maxPrice: null,
    sizes: new Set(),
    brands: new Set(),
    minRating: 0,
    inStockOnly: false,
    search: "",
    page: 1,
  });
  syncFormFromState();
  renderResults(); // render first, so filters work even if the URL update is blocked
  if (!location.hash) setUrlQuietly("shop.html");
};

const readUrlParamsIntoState = () => {
  const params = new URLSearchParams(location.search);

  const category = params.get("category");
  if (category) {
    const key = CATEGORY_ALIASES[category] || category;
    if (CATEGORY_LABELS[key]) shopState.categories = new Set([key]);
  }

  const size = params.get("size");
  if (size && BALL_SIZE_LABELS[size]) shopState.ballSizes = new Set([size]);
};

/* ---------- Mobile filter drawer ---------- */
const setDrawer = (open) => {
  const sidebar = $("#filter-sidebar");
  const overlay = $("#filter-overlay");
  const trigger = $("#filters-open");
  const closeButton = $("#filters-close");
  if (!sidebar || !overlay || !trigger || !closeButton) return;

  sidebar.classList.toggle("is-open", open);
  overlay.classList.toggle("is-visible", open);
  document.body.classList.toggle("drawer-open", open);
  trigger.setAttribute("aria-expanded", String(open));
  (open ? closeButton : trigger).focus();
};

const isDrawerOpen = () => Boolean($("#filter-sidebar")?.classList.contains("is-open"));

const trapDrawerFocus = (event) => {
  const sidebar = $("#filter-sidebar");
  const focusable = $$("button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]", sidebar);
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
};

/* ---------- Product detail ---------- */
const detailState = { product: null, size: null, quantity: 1 };

/** Sends the add-to-cart request. The Cart step listens for this event. */
const requestAddToCart = (productId, size = null, quantity = 1, button = null) => {
  document.dispatchEvent(new CustomEvent("hoopers:add-to-cart", { detail: { productId, size, quantity, button } }));
};

const sizePickerMarkup = (product) => {
  if (!product.sizes.length) return "";
  const unavailable = product.unavailableSizes || [];
  const options = product.sizes
    .map(
      (size) => `<button class="size-option" type="button" data-size="${escapeHtml(size)}" aria-pressed="false"${unavailable.includes(size) ? " disabled" : ""}>${escapeHtml(size)}</button>`
    )
    .join("");
  return `
    <fieldset class="size-picker">
      <legend>Size</legend>
      <div class="size-picker__options">${options}</div>
    </fieldset>`;
};

const detailMarkup = (product) => {
  const specLine = product.ballSize
    ? `<p class="detail__spec">Size ${product.ballSize} · ${INDOOR_LABELS[product.indoorOutdoor]}</p>`
    : "";
  const stockLine = product.inStock ? `${product.stock} in stock` : "Currently sold out";
  const related = CATALOG.filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4)
    .map(productCardMarkup)
    .join("");

  return `
    <div class="container">
      <a class="back-link" href="shop.html" data-back-to-listing>&larr; Back to all gear</a>
      <div class="detail__grid">
        <figure class="detail__media">
          <img src="${product.image}" width="800" height="800" alt="Photo of ${escapeHtml(product.name)}">
        </figure>
        <div class="detail__info">
          <span class="label">${CATEGORY_LABELS[product.category]}</span>
          <h1 id="detail-title" tabindex="-1">${escapeHtml(product.name)}</h1>
          <p class="detail__meta">${escapeHtml(product.brand)} · ${starsMarkup(product.rating)} <span class="text-muted">(${product.reviewCount} reviews)</span></p>
          <p class="detail__price">${priceMarkup(product)}</p>
          <p>${escapeHtml(product.shortDescription)}</p>
          ${specLine}
          ${sizePickerMarkup(product)}
          <div class="qty-row">
            <span id="qty-label">Quantity</span>
            <div class="qty" role="group" aria-labelledby="qty-label">
              <button class="qty__btn" type="button" data-qty-step="-1" aria-label="Decrease quantity">&minus;</button>
              <output class="qty__value" id="qty-output" aria-live="polite">1</output>
              <button class="qty__btn" type="button" data-qty-step="1" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <p class="detail__total">Total <span class="price tabular" id="detail-total"></span></p>
          <button class="btn btn--primary btn--block" type="button" id="detail-add">Add to Cart</button>
          <p class="text-muted detail__stock">${stockLine}</p>
        </div>
      </div>

      <section class="detail__section" aria-labelledby="details-heading">
        <h2 id="details-heading">Product details</h2>
        <p>${escapeHtml(product.description)}</p>
      </section>

      ${related ? `
      <section class="detail__section" aria-labelledby="related-heading">
        <h2 id="related-heading">More ${CATEGORY_LABELS[product.category]}</h2>
        <ul class="product-list">${related}</ul>
      </section>` : ""}
    </div>`;
};

const updateDetailTotals = () => {
  const product = detailState.product;
  const addButton = $("#detail-add");
  if (!product || !addButton) return;

  const max = Math.max(1, product.stock);
  detailState.quantity = Math.min(Math.max(1, detailState.quantity), max);

  $("#qty-output").textContent = detailState.quantity;
  $("#detail-total").textContent = formatMoney(product.price * detailState.quantity);
  $$("[data-size]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.size === detailState.size));
  });
  $('[data-qty-step="-1"]').disabled = detailState.quantity <= 1;
  $('[data-qty-step="1"]').disabled = detailState.quantity >= max;
  addButton.disabled = !product.inStock || (product.sizes.length > 0 && !detailState.size);
};

const openDetail = (productId) => {
  const product = CATALOG.find((item) => item.id === productId);
  const detail = $("#product-detail");
  if (!product || !detail) return;

  detailState.product = product;
  detailState.size = product.sizes.find((size) => !(product.unavailableSizes || []).includes(size)) || null;
  detailState.quantity = 1;

  detail.innerHTML = detailMarkup(product);
  detail.hidden = false;
  $("#shop-listing").hidden = true;
  updateDetailTotals();

  document.title = `${product.name} | Hoopers`;
  $("#detail-title").focus();
};

const closeDetail = () => {
  const detail = $("#product-detail");
  const listing = $("#shop-listing");
  if (!detail || !listing) return;

  const wasOpen = !detail.hidden;
  detail.hidden = true;
  detail.innerHTML = "";
  listing.hidden = false;
  detailState.product = null;
  document.title = "Shop All Gear | Hoopers";
  if (wasOpen) $("#shop-title").focus();
};

/** Shows the detail view when the URL hash is #product=<id>, otherwise the listing. */
const routeShop = () => {
  const match = location.hash.match(/^#product=([\w-]+)$/);
  if (match && CATALOG.some((item) => item.id === match[1])) {
    openDetail(match[1]);
  } else {
    closeDetail();
  }
};

/* ---------- Shop setup and events ---------- */
const setView = (view) => {
  const grid = $("#product-grid");
  if (!grid) return;
  grid.classList.toggle("product-list--list", view === "list");
  $("#view-grid").setAttribute("aria-pressed", String(view === "grid"));
  $("#view-list").setAttribute("aria-pressed", String(view === "list"));
};

const initShop = () => {
  const grid = $("#product-grid");
  if (!grid) return;

  readUrlParamsIntoState();
  syncFormFromState();

  // Search, sort, and view controls
  $("#search-input").addEventListener(
    "input",
    debounce(() => {
      shopState.search = $("#search-input").value.trim();
      shopState.page = 1;
      renderResults();
    }, 250)
  );
  $("#sort-select").addEventListener("change", (event) => {
    shopState.sort = event.target.value;
    renderResults();
  });
  $("#view-grid").addEventListener("click", () => setView("grid"));
  $("#view-list").addEventListener("click", () => setView("list"));

  // Filter sidebar: checkboxes and radios update on change; number inputs debounce
  const filterForm = $("#filter-form");
  filterForm.addEventListener("change", applyFormChanges);
  filterForm.addEventListener("input", debounce(applyFormChanges, 250));

  // Pagination
  $("#pagination").addEventListener("click", (event) => {
    const button = event.target.closest("[data-page]");
    if (!button || button.disabled) return;
    shopState.page = Number(button.dataset.page);
    renderResults();
    $("#shop-listing").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  });

  // Mobile filter drawer
  $("#filters-open").addEventListener("click", () => setDrawer(true));
  $("#filters-close").addEventListener("click", () => setDrawer(false));
  $("#filter-overlay").addEventListener("click", () => setDrawer(false));

  document.addEventListener("keydown", (event) => {
    if (!isDrawerOpen()) return;
    if (event.key === "Escape") setDrawer(false);
    if (event.key === "Tab") trapDrawerFocus(event);
  });

  // Delegated clicks: product links, add to cart, clear filters, detail controls
  document.addEventListener("click", (event) => {
    const target = event.target;

    const openButton = target.closest("[data-open-product]");
    if (openButton) {
      location.hash = `product=${openButton.dataset.openProduct}`;
      return;
    }

    if (target.closest("[data-clear-filters]")) {
      resetFilters();
      return;
    }

    const backLink = target.closest("[data-back-to-listing]");
    if (backLink) {
      event.preventDefault();
      try {
        history.pushState(null, "", location.pathname + location.search);
      } catch {
        /* blocked by the browser: the route below still switches views */
      }
      routeShop();
      return;
    }

    const sizeButton = target.closest("[data-size]");
    if (sizeButton && detailState.product) {
      detailState.size = sizeButton.dataset.size;
      updateDetailTotals();
      return;
    }

    const stepButton = target.closest("[data-qty-step]");
    if (stepButton && detailState.product) {
      detailState.quantity += Number(stepButton.dataset.qtyStep);
      updateDetailTotals();
      return;
    }

    if (target.closest("#detail-add") && detailState.product) {
      requestAddToCart(detailState.product.id, detailState.size, detailState.quantity, target.closest("#detail-add"));
    }
  });

  // Skeletons for about SKELETON_MS on first load, then real results
  grid.setAttribute("aria-busy", "true");
  grid.innerHTML = skeletonMarkup(6);
  setTimeout(() => {
    grid.setAttribute("aria-busy", "false");
    renderResults();
  }, SKELETON_MS);

  window.addEventListener("hashchange", routeShop);
  routeShop();
};


/* =========================================================
   CART: localStorage cart, slide-in panel, toasts, and the
   Add to Cart micro-interaction. Runs on every page.
   Depends on: CATALOG, formatMoney, escapeHtml, $, $$ (defined above).
   Header: #cart-button and #cart-count. Creates #cart-panel,
   #cart-overlay, and #toast-region if a page doesn't include them.
   Listens for: "hoopers:add-to-cart" (sent by Add to Cart buttons).
   ========================================================= */

const CART_KEY = "hoopers-cart";
const TAX_RATE = 0.13;
const FREE_SHIPPING_OVER = 75;
const FLAT_SHIPPING = 9.99;
const TOAST_MS = 3000;
const ADDED_MS = 1500;
const BUMP_MS = 350;

const CHECK_ICON =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';

let cartItems = [];
let lastCartCount = null;
const addedTimers = new WeakMap();

const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const productById = (id) => CATALOG.find((product) => product.id === id) || null;
const itemCount = () => cartItems.reduce((sum, line) => sum + line.quantity, 0);

/* ---------- Storage (safe JSON parsing with fallback) ---------- */

/** Keeps only valid lines: known products, valid sizes, in-stock quantities. */
const sanitizeCart = (raw) => {
  if (!Array.isArray(raw)) return [];
  const clean = [];
  raw.forEach((line) => {
    const product = line && productById(line.productId);
    if (!product || !product.inStock) return;

    const size = typeof line.size === "string" ? line.size : null;
    if (product.sizes.length && !product.sizes.includes(size)) return;
    if (!product.sizes.length && size) return;

    const maxQty = Math.max(1, product.stock);
    const quantity = Math.min(Math.max(1, Math.floor(Number(line.quantity)) || 1), maxQty);
    const existing = clean.find((item) => item.productId === product.id && item.size === size);
    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, maxQty);
    } else {
      clean.push({ productId: product.id, size, quantity });
    }
  });
  return clean;
};

const loadCart = () => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? sanitizeCart(JSON.parse(raw)) : [];
  } catch {
    return []; // invalid JSON or storage blocked: start with an empty cart
  }
};

const saveCart = () => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  } catch {
    /* storage unavailable: the cart works for this page view only */
  }
};

/* ---------- Totals ---------- */

const cartTotals = () => {
  const subtotal = roundMoney(
    cartItems.reduce((sum, line) => sum + productById(line.productId).price * line.quantity, 0)
  );
  const tax = roundMoney(subtotal * TAX_RATE);
  const shipping = subtotal === 0 || subtotal > FREE_SHIPPING_OVER ? 0 : FLAT_SHIPPING;
  const total = roundMoney(subtotal + tax + shipping);
  return { subtotal, tax, shipping, total };
};

/* ---------- Cart changes ---------- */

/** Adds to the cart, merging same product and size. Returns { ok, message }. */
const addToCart = (productId, size = null, quantity = 1) => {
  const product = productById(productId);
  if (!product) return { ok: false, message: "This product isn't available." };
  if (!product.inStock) return { ok: false, message: `${product.name} is sold out.` };
  if (product.sizes.length && !size) return { ok: false, message: "Choose a size first." };

  const existing = cartItems.find((line) => line.productId === productId && line.size === size);
  const currentQty = existing ? existing.quantity : 0;
  const allowed = Math.min(quantity, product.stock - currentQty);
  if (allowed <= 0) {
    return { ok: false, message: `You already have all ${product.stock} available.` };
  }

  if (existing) {
    existing.quantity += allowed;
  } else {
    cartItems.push({ productId, size, quantity: allowed });
  }

  saveCart();
  renderCart();

  if (allowed < quantity) {
    return { ok: true, message: `Only ${product.stock} available, so ${allowed} added.` };
  }
  return { ok: true, message: `Added ${product.name} to your cart` };
};

const updateLineQuantity = (index, delta) => {
  const line = cartItems[index];
  if (!line) return;
  const product = productById(line.productId);
  const next = line.quantity + delta;

  if (next < 1) return;
  if (next > product.stock) {
    showToast(`Only ${product.stock} of ${product.name} available.`);
    return;
  }

  line.quantity = next;
  saveCart();
  renderCart(`[data-index="${index}"][data-cart-qty="${delta}"]`);
};

const removeLine = (index) => {
  const [removed] = cartItems.splice(index, 1);
  if (!removed) return;
  saveCart();
  renderCart("#cart-title");
  showToast(`Removed ${productById(removed.productId).name} from your cart`);
};

/* ---------- Rendering ---------- */

const lineMarkup = (line, index) => {
  const product = productById(line.productId);
  const name = escapeHtml(product.name);
  const sizeText = line.size ? `<p class="cart-line__meta">Size: ${escapeHtml(line.size)}</p>` : "";

  return `
    <li class="cart-line">
      <img class="cart-line__thumb" src="${product.image}" width="72" height="72" alt="Photo of ${name}" loading="lazy">
      <div class="cart-line__info">
        <p class="cart-line__name">${name}</p>
        ${sizeText}
        <p class="cart-line__meta">${formatMoney(product.price)} each</p>
        <div class="cart-line__controls">
          <div class="qty">
            <button class="qty__btn" type="button" data-cart-qty="-1" data-index="${index}"
                    aria-label="Decrease quantity of ${name}"${line.quantity <= 1 ? " disabled" : ""}>&minus;</button>
            <output class="qty__value" aria-live="polite">${line.quantity}</output>
            <button class="qty__btn" type="button" data-cart-qty="1" data-index="${index}"
                    aria-label="Increase quantity of ${name}"${line.quantity >= product.stock ? " disabled" : ""}>+</button>
          </div>
          <button class="link-btn" type="button" data-cart-remove="${index}">Remove<span class="visually-hidden"> ${name}</span></button>
        </div>
      </div>
      <p class="cart-line__total price tabular">${formatMoney(product.price * line.quantity)}</p>
    </li>`;
};

const renderCartPanel = () => {
  const body = $("#cart-body");
  const footer = $("#cart-footer");
  if (!body || !footer) return;

  if (!cartItems.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <p>Your cart is empty. Find your next ball, shoes, or gear.</p>
        <a class="btn btn--primary" href="shop.html">Shop All Gear</a>
      </div>`;
    footer.innerHTML = "";
    return;
  }

  body.innerHTML = `<ul class="cart-list">${cartItems.map(lineMarkup).join("")}</ul>`;

  const totals = cartTotals();
  footer.innerHTML = `
    <dl class="cart-totals">
      <div><dt>Subtotal</dt><dd class="price tabular">${formatMoney(totals.subtotal)}</dd></div>
      <div><dt>Shipping</dt><dd class="tabular">${totals.shipping === 0 ? "Free" : formatMoney(totals.shipping)}</dd></div>
      <div><dt>Estimated tax (13%)</dt><dd class="tabular">${formatMoney(totals.tax)}</dd></div>
      <div class="cart-totals__total"><dt>Estimated total</dt><dd class="price tabular">${formatMoney(totals.total)}</dd></div>
    </dl>
    <p class="cart-note">Shipping is free on orders over ${formatMoney(FREE_SHIPPING_OVER)}.</p>
    <button class="btn btn--primary btn--block" id="cart-checkout" type="button">Checkout</button>
    <p class="cart-demo-note" id="cart-demo-note" role="status" hidden></p>`;
};

const bumpBadge = (badge) => {
  badge.classList.remove("is-bumping");
  void badge.offsetWidth; // restart the animation
  badge.classList.add("is-bumping");
  setTimeout(() => badge.classList.remove("is-bumping"), BUMP_MS);
};

/** Redraws the header count and the panel. focusSelector is focused afterwards if it exists. */
const renderCart = (focusSelector = null) => {
  const count = itemCount();
  const button = $("#cart-button");
  const badge = $("#cart-count");

  if (button) {
    button.setAttribute("aria-label", `Shopping cart, ${count} ${count === 1 ? "item" : "items"}`);
  }
  if (badge) {
    badge.textContent = count;
    badge.hidden = count === 0;
    if (lastCartCount !== null && lastCartCount !== count) bumpBadge(badge);
  }
  lastCartCount = count;

  renderCartPanel();

  if (focusSelector) {
    const target = $(focusSelector);
    (target && !target.disabled ? target : $("#cart-title"))?.focus();
  }
};

/* ---------- Toasts ---------- */

const ensureToastRegion = () => {
  let region = $("#toast-region");
  if (!region) {
    region = document.createElement("div");
    region.id = "toast-region";
    region.className = "toast-region";
    region.setAttribute("aria-live", "polite");
    document.body.appendChild(region);
  }
  return region;
};

const showToast = (message) => {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  ensureToastRegion().appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("is-visible"));
  setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => toast.remove(), 300);
  }, TOAST_MS);
};

/* ---------- Add to Cart micro-interaction ---------- */

/** Briefly changes the button label to "Added" with a check icon. */
const flashAddedButton = (button) => {
  if (!button || !button.isConnected) return;
  if (!button.dataset.label) button.dataset.label = button.innerHTML;

  clearTimeout(addedTimers.get(button));
  button.classList.add("is-added");
  button.innerHTML = `${CHECK_ICON}<span>Added</span>`;

  const timer = setTimeout(() => {
    button.classList.remove("is-added");
    button.innerHTML = button.dataset.label;
  }, ADDED_MS);
  addedTimers.set(button, timer);
};

const handleAddRequest = (event) => {
  const { productId, size, quantity, button } = event.detail;
  const result = addToCart(productId, size, quantity);
  if (result.ok) flashAddedButton(button);
  showToast(result.message);
};

/* ---------- Slide-in panel ---------- */

const isCartOpen = () => Boolean($("#cart-panel")?.classList.contains("is-open"));

const ensureCartPanel = () => {
  if ($("#cart-panel")) return;

  const overlay = document.createElement("div");
  overlay.className = "cart-overlay";
  overlay.id = "cart-overlay";
  overlay.setAttribute("aria-hidden", "true");

  const panel = document.createElement("aside");
  panel.className = "cart-panel";
  panel.id = "cart-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "cart-title");
  panel.innerHTML = `
    <div class="cart-panel__header">
      <h2 id="cart-title" tabindex="-1">Your Cart</h2>
      <button class="icon-btn icon-btn--dark" id="cart-close" type="button" aria-label="Close cart">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    <div class="cart-panel__body" id="cart-body"></div>
    <div class="cart-panel__footer" id="cart-footer"></div>`;

  document.body.append(overlay, panel);

  overlay.addEventListener("click", closeCart);
  $("#cart-close").addEventListener("click", closeCart);

  // Delegated clicks inside the panel: quantity, remove, checkout
  panel.addEventListener("click", (event) => {
    const qtyButton = event.target.closest("[data-cart-qty]");
    if (qtyButton) {
      updateLineQuantity(Number(qtyButton.dataset.index), Number(qtyButton.dataset.cartQty));
      return;
    }

    const removeButton = event.target.closest("[data-cart-remove]");
    if (removeButton) {
      removeLine(Number(removeButton.dataset.cartRemove));
      return;
    }

    if (event.target.closest("#cart-checkout")) {
      const note = $("#cart-demo-note");
      if (note) {
        note.textContent = "Demo checkout: this order is not real and no payment is processed.";
        note.hidden = false;
      }
    }
  });
};

const openCart = () => {
  ensureCartPanel();
  renderCart();
  $("#cart-panel").classList.add("is-open");
  $("#cart-overlay").classList.add("is-visible");
  document.body.classList.add("drawer-open");
  $("#cart-button").setAttribute("aria-expanded", "true");
  $("#cart-close").focus();
};

const closeCart = () => {
  if (!isCartOpen()) return;
  $("#cart-panel").classList.remove("is-open");
  $("#cart-overlay").classList.remove("is-visible");
  document.body.classList.remove("drawer-open");
  $("#cart-button").setAttribute("aria-expanded", "false");
  $("#cart-button").focus();
};

const trapFocusIn = (container, event) => {
  const items = $$("button:not([disabled]), a[href], input:not([disabled])", container);
  if (!items.length) return;

  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
};

const handleCartKeydown = (event) => {
  if (!isCartOpen()) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeCart();
  } else if (event.key === "Tab") {
    trapFocusIn($("#cart-panel"), event);
  }
};

/* ---------- Cart setup ---------- */

const initCart = () => {
  ensureToastRegion();
  ensureCartPanel();
  cartItems = loadCart();

  const cartButton = $("#cart-button");
  if (cartButton) {
    cartButton.setAttribute("aria-haspopup", "dialog");
    cartButton.setAttribute("aria-expanded", "false");
    cartButton.addEventListener("click", openCart);
  }

  // Any [data-add-to-cart] button on any page sends a request for the cart
  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-to-cart]");
    if (addButton) {
      requestAddToCart(addButton.dataset.addToCart, null, 1, addButton);
    }
  });

  document.addEventListener("hoopers:add-to-cart", handleAddRequest);
  document.addEventListener("keydown", handleCartKeydown);

  renderCart();
};


/* =========================================================
   COUNTERS (About page stats). Counts up when scrolled into view.
   Shows final values immediately with reduced motion.
   Depends on: [data-counter] elements with data-target (and optional
   data-decimals). Pages without counters skip this section.
   ========================================================= */

const COUNTER_DURATION_MS = 1600;

const formatCounter = (value, decimals) =>
  value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const animateCounter = (element) => {
  const target = Number(element.dataset.target);
  const decimals = Number(element.dataset.decimals || 0);

  if (prefersReducedMotion() || !window.requestAnimationFrame) {
    element.textContent = formatCounter(target, decimals);
    return;
  }

  const start = performance.now();
  element.textContent = formatCounter(0, decimals);

  const step = (now) => {
    const progress = Math.min((now - start) / COUNTER_DURATION_MS, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    element.textContent = formatCounter(target * eased, decimals);
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      element.textContent = formatCounter(target, decimals);
    }
  };

  requestAnimationFrame(step);
};

const initCounters = () => {
  const counters = $$("[data-counter]");
  if (!counters.length) return;

  if (!("IntersectionObserver" in window)) {
    counters.forEach((element) => {
      element.textContent = formatCounter(Number(element.dataset.target), Number(element.dataset.decimals || 0));
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((element) => observer.observe(element));
};

/* =========================================================
   CONTACT FORM VALIDATION (contact.html only).
   Depends on: #contact-form, fields named name/email/phone/reason/message,
   and error paragraphs with ids err-<name> (e.g. #err-email).
   Submission is blocked until every required field is valid.
   Nothing is sent anywhere: see the BACKEND comment inside initContactForm.
   ========================================================= */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[+()\-\s\d]{7,20}$/;
const MESSAGE_MIN_LENGTH = 20;
const CONTACT_FIELD_NAMES = ["name", "email", "phone", "reason", "message"];

/** Returns an error message for the field, or an empty string when valid. */
const validateContactField = (name, rawValue) => {
  const value = rawValue.trim();

  switch (name) {
    case "name":
      if (!value) return "Please enter your full name.";
      return value.length < 2 ? "Your name should be at least 2 characters." : "";
    case "email":
      if (!value) return "Please enter your email address.";
      return EMAIL_PATTERN.test(value) ? "" : "Enter an email address like name@example.com.";
    case "phone":
      if (!value) return ""; // optional field
      return PHONE_PATTERN.test(value) ? "" : "Enter a valid phone number, or leave this blank.";
    case "reason":
      return value ? "" : "Please choose a reason for contacting us.";
    case "message":
      if (!value) return "Please write a message.";
      return value.length >= MESSAGE_MIN_LENGTH
        ? ""
        : `Please write at least ${MESSAGE_MIN_LENGTH} characters (${value.length} so far).`;
    default:
      return "";
  }
};

const setContactFieldError = (field, message) => {
  const errorElement = document.getElementById(`err-${field.name}`);
  field.setAttribute("aria-invalid", message ? "true" : "false");
  if (errorElement) errorElement.textContent = message;
};

const initContactForm = () => {
  const form = $("#contact-form");
  if (!form) return;

  const status = $("#form-status");
  const touched = new Set();

  // Validate a field once the user has left it, then keep it live while typing
  form.addEventListener("focusout", (event) => {
    const field = event.target;
    if (!CONTACT_FIELD_NAMES.includes(field.name)) return;
    touched.add(field.name);
    setContactFieldError(field, validateContactField(field.name, field.value));
  });

  form.addEventListener("input", (event) => {
    const field = event.target;
    if (!touched.has(field.name)) return;
    setContactFieldError(field, validateContactField(field.name, field.value));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const invalidFields = [];
    CONTACT_FIELD_NAMES.forEach((name) => {
      const field = form.elements[name];
      if (!field) return;
      touched.add(name);
      const message = validateContactField(name, field.value);
      setContactFieldError(field, message);
      if (message) invalidFields.push(field);
    });

    if (invalidFields.length) {
      if (status) status.hidden = true;
      invalidFields[0].focus();
      return;
    }

    // BACKEND: this is where a real endpoint would connect. For example:
    // await fetch("https://your-backend.example.com/api/contact", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(Object.fromEntries(new FormData(form))),
    // });
    // Nothing is sent in this demo version.

    form.reset();
    CONTACT_FIELD_NAMES.forEach((name) => {
      const field = form.elements[name];
      if (field) setContactFieldError(field, "");
    });
    touched.clear();

    if (status) {
      status.textContent = "Thanks for reaching out. We will reply within one business day.";
      status.hidden = false;
    }
  });
};


/* =========================================================
   HOME FEATURED PRODUCTS (index.html).
   Reads the same catalog as the Shop page: the first four products
   with featured: true. Depends on #featured-grid.
   ========================================================= */

const FEATURED_COUNT = 4;

const initHome = () => {
  const grid = $("#featured-grid");
  if (!grid) return;

  const featured = CATALOG.filter((product) => product.featured).slice(0, FEATURED_COUNT);
  grid.innerHTML = featured.map(productCardMarkup).join("");
};

/* ---------- Startup ---------- */

const init = () => {
  initTheme();
  initNavigation();
  initHeaderScroll();
  initBackToTop();
  initReveal();
  initCurrentYear();
  initCarousel();
  initShop();
  initCart();
  initHome();
  initCounters();
  initContactForm();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
