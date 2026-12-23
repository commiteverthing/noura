const products = [
  {
    id: "almonds", name: "Golden almonds", category: "nuts", price: 1300,
    description: "Sun-kissed, crisp and quietly sweet.", badge: "A favourite", image: "photo-1508061253366-f7da158b6d46",
  },
  {
    id: "pistachios", name: "Pistachios", category: "nuts", price: 1480,
    description: "Naturally open. Deeply moreish.", badge: "Orchard picked", image: "photo-1596591606975-97ee5cef3a1e",
  },
  {
    id: "dates", name: "Medjool dates", category: "fruit", price: 1110,
    description: "Soft, caramel-rich and sun-ripened.", badge: "Naturally sweet", image: "photo-1604329760661-e71dc83f8f26",
  },
  {
    id: "walnuts", name: "English walnuts", category: "nuts", price: 1390,
    description: "Earthy, delicate and full of character.", badge: "", image: "photo-1608797178974-15b35a64ede9",
  },
  {
    id: "cashews", name: "Whole cashews", category: "nuts", price: 1390,
    description: "Creamy little crescents, simply lovely.", badge: "Small-batch", image: "photo-1508061253366-f7da158b6d46",
  },
  {
    id: "figs", name: "Turkish figs", category: "fruit", price: 1210,
    description: "Delicate sweetness, naturally gathered.", badge: "", image: "photo-1577234286642-fc512a5f8f11",
  },
  {
    id: "raisins", name: "Golden raisins", category: "fruit", price: 840,
    description: "Tender, golden and gently sun-dried.", badge: "Sun-dried", image: "photo-1577234286642-fc512a5f8f11",
  },
  {
    id: "gift-box", name: "The sharing box", category: "gifts", price: 3900,
    description: "A little bit of everything, beautifully boxed.", badge: "Ready to gift", image: "photo-1549465220-1a8b9238cd48",
  },
];

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const roundToNearestTen = (amount) => Math.round(amount / 10) * 10;
const formatPrice = (amount) => money.format(roundToNearestTen(amount));
const productGrid = document.querySelector("#product-grid");
const cart = new Map();
let activeFilter = "all";
let searchQuery = "";
let toastTimer;

const themeToggle = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');

function readSavedTheme() {
  try {
    return window.localStorage.getItem("noura-theme");
  } catch (error) {
    console.warn("Could not read the saved theme preference.", error);
    return null;
  }
}

function applyTheme(theme, persist = false) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.querySelector(".theme-label").textContent = isDark ? "Light theme" : "Dark theme";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  themeToggle.title = `Switch to ${isDark ? "light" : "dark"} theme`;
  themeColor.setAttribute("content", isDark ? "#171a16" : "#f5f1e8");

  if (persist) {
    try {
      window.localStorage.setItem("noura-theme", isDark ? "dark" : "light");
    } catch (error) {
      console.warn("Could not save the theme preference.", error);
    }
  }
}

applyTheme(readSavedTheme() === "dark" ? "dark" : "light");
themeToggle.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true);
});

function imageUrl(id, width = 720) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;
}

function filteredProducts() {
  return products.filter((product) => {
    const categoryMatches = activeFilter === "all" || product.category === activeFilter;
    const query = searchQuery.trim().toLowerCase();
    const queryMatches = !query || `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query);
    return categoryMatches && queryMatches;
  });
}

function renderProducts() {
  const items = filteredProducts();
  productGrid.innerHTML = items.length
    ? items.map((product) => `
      <article class="product-card">
        <div class="product-image-wrap">
          <img class="product-image" src="${imageUrl(product.image)}" alt="${product.name}" loading="lazy" />
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
          <button class="quick-add" type="button" data-add="${product.id}" data-weight="200g">Add 200 g to bag · ${formatPrice(product.price)}</button>
        </div>
        <div class="product-meta"><h3 class="product-name">${product.name}</h3><span class="product-price">From ${formatPrice(product.price)}</span></div>
        <p class="product-description">${product.description}</p>
        <div class="product-card-bottom">
          <label class="sr-only" for="weight-${product.id}">Choose weight for ${product.name}</label>
          <select class="weight-select" id="weight-${product.id}" data-weight-select="${product.id}">
            <option value="200g" data-multiplier="1">200 g · ${formatPrice(product.price)}</option>
            <option value="400g" data-multiplier="1.8">400 g · ${formatPrice(product.price * 1.8)}</option>
            <option value="800g" data-multiplier="3.3">800 g · ${formatPrice(product.price * 3.3)}</option>
          </select>
          <button class="add-to-bag" type="button" data-add="${product.id}" data-weight="200g">Add to bag&nbsp; +</button>
        </div>
      </article>
    `).join("")
    : `<p class="no-results">Nothing here just yet. Try another search.</p>`;
  const resultCount = document.querySelector(".product-result-count");
  if (resultCount) resultCount.textContent = `${items.length} thoughtfully chosen things`;
}

function notify(message) {
  const toast = document.querySelector(".toast-message");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function renderCart() {
  const cartItems = [...cart.values()];
  const count = cartItems.reduce((total, item) => total + item.quantity, 0);
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.querySelector(".cart-count").textContent = count;
  document.querySelector(".drawer-count").textContent = `(${count})`;
  document.querySelector(".cart-total").textContent = money.format(total);
  document.querySelector(".cart-items").innerHTML = cartItems.map((item) => `
    <article class="cart-item">
      <img src="${imageUrl(item.image, 180)}" alt="" />
      <div>
        <h3>${item.name}</h3><p>${item.weight} · ${money.format(item.price)} each</p>
        <div class="quantity-control" aria-label="Quantity for ${item.name}">
          <button type="button" data-quantity="-1" data-key="${item.key}" aria-label="Remove one ${item.name}">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-quantity="1" data-key="${item.key}" aria-label="Add one ${item.name}">+</button>
        </div>
      </div>
      <span class="cart-item-price">${money.format(item.price * item.quantity)}</span>
    </article>
  `).join("");
  document.querySelector(".cart-empty").classList.toggle("is-visible", cartItems.length === 0);
  document.querySelector(".cart-footer").hidden = cartItems.length === 0;
}

function openCart() {
  document.querySelector(".cart-drawer").classList.add("is-open");
  document.querySelector(".cart-drawer").setAttribute("aria-hidden", "false");
  document.querySelector(".drawer-backdrop").classList.add("is-open");
  document.body.classList.add("overlay-open");
  document.querySelector(".drawer-close").focus();
}

function closeCart() {
  document.querySelector(".cart-drawer").classList.remove("is-open");
  document.querySelector(".cart-drawer").setAttribute("aria-hidden", "true");
  document.querySelector(".drawer-backdrop").classList.remove("is-open");
  document.body.classList.remove("overlay-open");
  document.querySelector(".cart-trigger").focus();
}

function closeSearch() {
  document.querySelector(".search-panel").classList.remove("is-open");
  document.querySelector(".search-panel").setAttribute("aria-hidden", "true");
  document.querySelector(".search-backdrop").classList.remove("is-open");
  document.querySelector(".search-trigger").setAttribute("aria-expanded", "false");
  document.body.classList.remove("overlay-open");
}

function openSearch() {
  document.querySelector(".search-panel").classList.add("is-open");
  document.querySelector(".search-panel").setAttribute("aria-hidden", "false");
  document.querySelector(".search-backdrop").classList.add("is-open");
  document.querySelector(".search-trigger").setAttribute("aria-expanded", "true");
  document.body.classList.add("overlay-open");
  window.setTimeout(() => document.querySelector("#site-search").focus(), 200);
}

productGrid.addEventListener("change", (event) => {
  const select = event.target.closest("[data-weight-select]");
  if (!select) return;
  const addButton = select.closest(".product-card").querySelector(".add-to-bag");
  const quickAdd = select.closest(".product-card").querySelector(".quick-add");
  addButton.dataset.weight = select.value;
  quickAdd.dataset.weight = select.value;
  quickAdd.textContent = `Add ${select.value} to bag · ${formatPrice(products.find((item) => item.id === select.dataset.weightSelect).price * Number(select.selectedOptions[0].dataset.multiplier))}`;
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = products.find((item) => item.id === button.dataset.add);
  const select = document.querySelector(`#weight-${product.id}`);
  const weightOption = [...select.options].find((option) => option.value === button.dataset.weight);
  const key = `${product.id}-${weightOption.value}`;
  const existing = cart.get(key);
  cart.set(key, {
    key,
    id: product.id,
    name: product.name,
    image: product.image,
    weight: weightOption.value,
    price: roundToNearestTen(product.price * Number(weightOption.dataset.multiplier)),
    quantity: (existing?.quantity ?? 0) + 1,
  });
  renderCart();
  notify(`${product.name} added to your bag.`);
});

document.querySelector(".filter-list").addEventListener("click", (event) => {
  const filter = event.target.closest("[data-filter]");
  if (!filter) return;
  activeFilter = filter.dataset.filter;
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    const selected = chip === filter;
    chip.classList.toggle("is-selected", selected);
    chip.setAttribute("aria-pressed", String(selected));
  });
  renderProducts();
});

document.querySelectorAll("[data-category-link]").forEach((link) => {
  link.addEventListener("click", () => {
    const requestedCategory = link.dataset.categoryLink;
    searchQuery = "";
    document.querySelector("#site-search").value = "";
    activeFilter = requestedCategory === "gift boxes"
      ? "gifts"
      : requestedCategory === "dates"
        ? "fruit"
        : "nuts";
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      const selected = chip.dataset.filter === activeFilter;
      chip.classList.toggle("is-selected", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    renderProducts();
  });
});

document.querySelector(".cart-trigger").addEventListener("click", openCart);
document.querySelector(".drawer-close").addEventListener("click", closeCart);
document.querySelector(".drawer-backdrop").addEventListener("click", closeCart);
document.querySelector(".cart-continue").addEventListener("click", closeCart);
document.querySelector(".cart-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const item = cart.get(button.dataset.key);
  item.quantity += Number(button.dataset.quantity);
  if (item.quantity <= 0) cart.delete(button.dataset.key);
  renderCart();
});

document.querySelector(".search-trigger").addEventListener("click", openSearch);
document.querySelector(".search-close").addEventListener("click", closeSearch);
document.querySelector(".search-backdrop").addEventListener("click", closeSearch);
document.querySelector("#site-search").addEventListener("input", (event) => {
  searchQuery = event.target.value;
  activeFilter = "all";
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    const selected = chip.dataset.filter === "all";
    chip.classList.toggle("is-selected", selected);
    chip.setAttribute("aria-pressed", String(selected));
  });
  renderProducts();
});
document.querySelector("#site-search").addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSearch();
  if (event.key === "Enter") {
    closeSearch();
    document.querySelector("#products").scrollIntoView({ behavior: "smooth" });
  }
});

document.querySelector(".menu-trigger").addEventListener("click", (event) => {
  const nav = document.querySelector(".desktop-nav");
  const open = nav.classList.toggle("is-open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
  event.currentTarget.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
document.querySelectorAll(".desktop-nav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector(".desktop-nav").classList.remove("is-open");
  document.querySelector(".menu-trigger").setAttribute("aria-expanded", "false");
  document.querySelector(".menu-trigger").setAttribute("aria-label", "Open navigation");
}));

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeSearch();
  if (document.querySelector(".cart-drawer").classList.contains("is-open")) closeCart();
});

const header = document.querySelector(".site-header");
const updateHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 50);
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const storySlides = [...document.querySelectorAll(".story-slide")];
let activeStorySlide = 0;
let storySlideTimer;
function showStorySlide(index) {
  activeStorySlide = (index + storySlides.length) % storySlides.length;
  storySlides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === activeStorySlide;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
  });
  document.querySelector("#story-slide-current").textContent = String(activeStorySlide + 1).padStart(2, "0");
}
function startStorySlideshow() {
  window.clearInterval(storySlideTimer);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    storySlideTimer = window.setInterval(() => showStorySlide(activeStorySlide + 1), 6500);
  }
}
document.querySelector(".story-prev").addEventListener("click", () => {
  showStorySlide(activeStorySlide - 1);
  startStorySlideshow();
});
document.querySelector(".story-next").addEventListener("click", () => {
  showStorySlide(activeStorySlide + 1);
  startStorySlideshow();
});
startStorySlideshow();

const giftVideos = [
  {
    src: "/assets/videos/gift/almonds-in-jar.mp4",
    title: "Almonds in a jar",
    label: "Gift video: almonds going into a jar",
  },
  {
    src: "/assets/videos/gift/snacks-from-bowl.mp4",
    title: "Snacks to share",
    label: "Gift video: hand picking snacks from a red bowl",
  },
];
const giftVideo = document.querySelector(".gift-video");
const giftVideoTitle = document.querySelector(".gift-video-title");
const giftVideoMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let giftVideoIsVisible = false;
let activeGiftVideo = 0;
function playGiftVideo() {
  if (!giftVideoIsVisible || giftVideoMotionPreference.matches) return;
  giftVideo.play().catch((error) => console.warn("Gift video autoplay was blocked.", error));
}
const giftVideoObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
    giftVideoIsVisible = entries.some((entry) => entry.isIntersecting);
    if (giftVideoIsVisible) playGiftVideo();
    else giftVideo.pause();
  }, { threshold: 0.25 })
  : null;
if (giftVideoObserver) giftVideoObserver.observe(giftVideo);
else giftVideoIsVisible = true;

function selectGiftVideo(index) {
  activeGiftVideo = (index + giftVideos.length) % giftVideos.length;
  const clip = giftVideos[activeGiftVideo];
  giftVideo.pause();
  giftVideo.src = clip.src;
  giftVideo.load();
  giftVideo.setAttribute("aria-label", clip.label);
  giftVideoTitle.textContent = clip.title;
  document.querySelector("#gift-video-current").textContent = String(activeGiftVideo + 1).padStart(2, "0");
  playGiftVideo();
}
document.querySelector(".gift-video-prev").addEventListener("click", () => selectGiftVideo(activeGiftVideo - 1));
document.querySelector(".gift-video-next").addEventListener("click", () => selectGiftVideo(activeGiftVideo + 1));
selectGiftVideo(0);

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 })
  : null;
if (revealObserver && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.body.classList.add("reveal-ready");
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
}

renderProducts();
renderCart();
