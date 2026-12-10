/**
 * OrbisStore v1.0.0 — Storefront State & DOM Controller (`app.js`)
 *
 * Zero-dependency ES Module controller binding `window.ORBIS_STORE_CONFIG`,
 * `TebexClient` (`tebex-client.js`), and `setSafeHtml` (`sanitizer.js`) to the
 * storefront DOM contract in `headless_spa/index.html`.
 */

import { sanitizeHtmlToFragment, setSafeHtml } from "./sanitizer.js";
import { TebexClient, parseStoreUrlState } from "./tebex-client.js";
import { resolvePresetKey } from "./demo-catalog.js";

const STORAGE_KEYS = {
  theme: "orbis_store_theme_v1",
  currency: "orbis_store_currency_v1",
  player: "orbis_store_player_v1",
  liveBasketIdent: "orbis_store_basket_ident_v1"
};

const DEFAULT_CURRENCIES = {
  USD: { code: "USD", symbol: "$", rateFromUsd: 1.0 },
  EUR: { code: "EUR", symbol: "€", rateFromUsd: 0.92 },
  GBP: { code: "GBP", symbol: "£", rateFromUsd: 0.79 },
  CAD: { code: "CAD", symbol: "CA$", rateFromUsd: 1.38 },
  AUD: { code: "AUD", symbol: "A$", rateFromUsd: 1.54 }
};

function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    if (value === null || value === undefined || value === "") {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, String(value));
    }
  } catch {
    // Ignore private-mode storage restrictions
  }
}

/**
 * Legacy synchronous fallback for non-HTTPS clipboard environments.
 *
 * @param {string} text
 * @returns {boolean}
 */
function legacyClipboardCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement("textarea"), { value: text });
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0;pointer-events:none";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    if (previousFocus instanceof HTMLElement) {
      previousFocus.focus({ preventScroll: true });
    }
  }
}

/**
 * Infer a clean local geometric SVG badge path when a live Tebex package
 * has no uploaded image URL.
 *
 * @param {object} pkg
 * @param {object} badgeIcons
 * @returns {string}
 */
function resolvePackageEmblemSrc(pkg, badgeIcons = {}) {
  if (typeof pkg?.image === "string" && pkg.image.trim()) {
    return pkg.image.trim();
  }
  const label = `${pkg?.name || ""} ${pkg?.category?.name || ""}`.toLowerCase();
  if (label.includes("legend") || label.includes("obsidian") || label.includes("sovereign")) {
    return badgeIcons.legend || "./assets/badges/legend.svg";
  }
  if (label.includes("mvp") || label.includes("paladin")) {
    return badgeIcons.mvp || "./assets/badges/mvp.svg";
  }
  if (label.includes("vip") || label.includes("knight") || label.includes("rank")) {
    return badgeIcons.vip || "./assets/badges/vip.svg";
  }
  if (label.includes("boost") || label.includes("multiplier")) {
    return badgeIcons.booster || "./assets/badges/booster.svg";
  }
  return badgeIcons.crateKey || "./assets/badges/crate-key.svg";
}

/**
 * Extract a concise plain-text summary from a Tebex package when `pkg.summary`
 * is not explicitly supplied.
 *
 * @param {object} pkg
 * @returns {string}
 */
function resolvePackageSummary(pkg) {
  if (typeof pkg?.summary === "string" && pkg.summary.trim()) {
    return pkg.summary.trim();
  }
  const frag = sanitizeHtmlToFragment(String(pkg?.description || ""));
  const rawText = (frag.textContent || "").replace(/\s+/g, " ").trim();
  if (!rawText) {
    return "Instant automated in-game delivery secured by Tebex Checkout.";
  }
  return rawText.length > 148 ? `${rawText.slice(0, 145).trimEnd()}...` : rawText;
}

class OrbisStoreApp {
  constructor(config) {
    this.config = config || {};
    this.urlState = parseStoreUrlState(window.location.search);

    const savedTheme = safeStorageGet(STORAGE_KEYS.theme);
    this.theme = resolvePresetKey(
      this.urlState.theme || savedTheme || this.config.defaultTheme || "orbis-runic",
    );

    const currencies = this.config.currencies || DEFAULT_CURRENCIES;
    const candidateCurrency =
      this.urlState.currency ||
      safeStorageGet(STORAGE_KEYS.currency) ||
      this.config.defaultCurrency ||
      "USD";
    this.currency = Object.hasOwn(currencies, candidateCurrency) ? candidateCurrency : "USD";

    this.playerUsername =
      this.urlState.player || safeStorageGet(STORAGE_KEYS.player) || "";

    this.tebex = new TebexClient(this.config, this.theme);
    this.categories = [];
    this.packagesById = new Map();
    this.activeCategoryId = this.urlState.category || "all";
    this.basket = null;
    this.inspectedPackage = null;
    this.pendingActionAfterLogin = null;
    this.copyTimerId = null;
    this.lastToastText = "";

    this.dom = this.bindDomElements();
  }

  bindDomElements() {
    return {
      brandName: document.getElementById("store-brand-name"),
      heroBadge: document.getElementById("store-hero-badge"),
      heroTitle: document.getElementById("store-hero-title"),
      heroSubtitle: document.getElementById("store-hero-subtitle"),
      themeToggleBtn: document.getElementById("theme-toggle-btn"),
      currencySelect: document.getElementById("currency-select"),
      serverIpBtn: document.getElementById("server-ip-btn"),
      serverIpText: document.getElementById("server-ip-text"),
      serverOnlineCount: document.getElementById("server-online-count"),
      discordLinkBtn: document.getElementById("discord-link-btn"),
      discordOnlineCount: document.getElementById("discord-online-count"),
      playerAuthBtn: document.getElementById("player-auth-btn"),
      activePlayerLabel: document.getElementById("active-player-label"),
      playerModal: document.getElementById("player-modal"),
      playerForm: document.getElementById("player-form"),
      playerUsernameInput: document.getElementById("player-username-input"),
      playerLogoutBtn: document.getElementById("player-logout-btn"),
      playerModalClose: document.getElementById("player-modal-close"),
      categoryNav: document.getElementById("category-nav"),
      featuredSpotlight: document.getElementById("featured-spotlight"),
      packageGrid: document.getElementById("package-grid"),
      rankMatrixSection: document.getElementById("rank-matrix-section"),
      rankMatrixHeading: document.getElementById("rank-matrix-heading"),
      rankMatrixSubheading: document.getElementById("rank-matrix-subheading"),
      rankMatrixThead: document.getElementById("rank-matrix-thead"),
      rankMatrixTbody: document.getElementById("rank-matrix-tbody"),
      goalCardHeading: document.getElementById("goal-card-heading"),
      goalProgressBar: document.getElementById("goal-progress-bar"),
      goalProgressLabel: document.getElementById("goal-progress-label"),
      topDonatorCard: document.getElementById("top-donator-card"),
      recentPaymentsList: document.getElementById("recent-payments-list"),
      packageModal: document.getElementById("package-modal"),
      modalPkgBadge: document.getElementById("modal-pkg-badge"),
      modalPkgTitle: document.getElementById("modal-pkg-title"),
      modalPkgPrice: document.getElementById("modal-pkg-price"),
      modalPkgBody: document.getElementById("modal-pkg-body"),
      modalQtyInput: document.getElementById("modal-qty-input"),
      modalGiftCheckbox: document.getElementById("modal-gift-checkbox"),
      modalGiftField: document.getElementById("modal-gift-field"),
      modalGiftUsername: document.getElementById("modal-gift-username"),
      modalAddBtn: document.getElementById("modal-add-btn"),
      modalCloseBtn: document.getElementById("modal-close-btn"),
      cartOpenBtn: document.getElementById("cart-open-btn"),
      cartCountBadge: document.getElementById("cart-count-badge"),
      cartDrawer: document.getElementById("cart-drawer"),
      cartCloseBtn: document.getElementById("cart-close-btn"),
      cartItemsList: document.getElementById("cart-items-list"),
      couponForm: document.getElementById("coupon-form"),
      couponInput: document.getElementById("coupon-input"),
      creatorForm: document.getElementById("creator-form"),
      creatorInput: document.getElementById("creator-input"),
      activeDiscountsList: document.getElementById("active-discounts-list"),
      cartSubtotal: document.getElementById("cart-subtotal"),
      cartDiscount: document.getElementById("cart-discount"),
      cartTotal: document.getElementById("cart-total"),
      checkoutLaunchBtn: document.getElementById("checkout-launch-btn"),
      toastContainer: document.getElementById("toast-container")
    };
  }

  getActivePresetConfig() {
    return this.config.presets?.[this.theme] || {};
  }

  /**
   * Convert and format a base USD (or base store currency) amount into the
   * user's selected display currency using `Intl.NumberFormat`.
   *
   * @param {number} baseAmount
   * @param {string} [sourceCurrency="USD"]
   * @returns {string}
   */
  formatMoney(baseAmount, sourceCurrency = "USD") {
    const numeric = Number(baseAmount) || 0;
    const currencies = this.config.currencies || DEFAULT_CURRENCIES;
    const targetCfg = currencies[this.currency] || DEFAULT_CURRENCIES.USD;
    const sourceCfg = currencies[sourceCurrency] || DEFAULT_CURRENCIES.USD;

    const amountInUsd =
      sourceCfg.rateFromUsd && sourceCfg.rateFromUsd > 0
        ? numeric / sourceCfg.rateFromUsd
        : numeric;
    const converted = amountInUsd * (targetCfg.rateFromUsd || 1.0);

    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: targetCfg.code || this.currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(converted);
    } catch {
      return `${targetCfg.symbol || "$"}${converted.toFixed(2)}`;
    }
  }

  validateUsername(rawValue) {
    const trimmed = String(rawValue ?? "").trim();
    const patternSource = this.config.checkout?.usernameRegex || "^[A-Za-z0-9_]{3,16}$";
    const regex = new RegExp(patternSource);
    return regex.test(trimmed) ? trimmed : null;
  }

  async init() {
    this.syncDocumentTheme();
    this.syncCurrencyDropdown();
    this.renderPlayerBadge();
    this.attachEventListeners();

    await this.loadStoreData();
    await this.refreshLiveTelemetry();

    this.applyInitialUrlHooks();
  }

  syncDocumentTheme() {
    document.documentElement.dataset.theme = this.theme;
    const preset = this.getActivePresetConfig();

    if (this.dom.brandName && preset.brandName) {
      this.dom.brandName.textContent = preset.brandName;
      document.title = `${preset.brandName} — Official Server Armory & Tebex Webstore`;
    }
    if (this.dom.heroBadge && preset.heroBadge) {
      this.dom.heroBadge.textContent = preset.heroBadge;
    }
    if (this.dom.heroTitle && preset.heroTitle) {
      this.dom.heroTitle.textContent = preset.heroTitle;
    }
    if (this.dom.heroSubtitle && preset.heroSubtitle) {
      this.dom.heroSubtitle.textContent = preset.heroSubtitle;
    }

    const serverIp = preset.server?.ip || this.config.server?.ip || "play.orbisnetwork.gg:5520";
    const serverOnline =
      preset.server?.fallbackOnlinePlayers ?? this.config.server?.fallbackOnlinePlayers ?? 184;
    if (this.dom.serverIpText) {
      this.dom.serverIpText.textContent = serverIp;
    }
    if (this.dom.serverOnlineCount) {
      this.dom.serverOnlineCount.textContent = String(serverOnline);
    }

    const discordUrl =
      preset.discord?.inviteUrl || this.config.discord?.inviteUrl || "https://discord.gg/orbisforge";
    const discordOnline =
      preset.discord?.fallbackOnlineCount ?? this.config.discord?.fallbackOnlineCount ?? 642;
    if (this.dom.discordLinkBtn) {
      if (this.dom.discordLinkBtn instanceof HTMLAnchorElement) {
        this.dom.discordLinkBtn.href = discordUrl;
      } else {
        this.dom.discordLinkBtn.dataset.href = discordUrl;
      }
    }
    if (this.dom.discordOnlineCount) {
      this.dom.discordOnlineCount.textContent = String(discordOnline);
    }

    if (this.dom.themeToggleBtn) {
      if (this.config.allowThemeSwitcher === false) {
        this.dom.themeToggleBtn.hidden = true;
      } else {
        this.dom.themeToggleBtn.hidden = false;
        const swatch = document.createElement("span");
        swatch.className = "preset-swatch-dot";
        swatch.setAttribute("aria-hidden", "true");
        const labelText =
          this.theme === "obsidian-modern"
            ? "Preset: Obsidian Modern"
            : "Preset: Orbis Runic";
        this.dom.themeToggleBtn.replaceChildren(swatch, document.createTextNode(labelText));
        this.dom.themeToggleBtn.setAttribute(
          "aria-label",
          `${labelText} (activate to switch theme)`,
        );
      }
    }
  }

  syncCurrencyDropdown() {
    if (!this.dom.currencySelect) {
      return;
    }
    this.dom.currencySelect.value = this.currency;
  }

  renderPlayerBadge() {
    if (this.dom.activePlayerLabel) {
      this.dom.activePlayerLabel.textContent = this.playerUsername || "Login Player";
    }
    if (this.dom.playerLogoutBtn) {
      this.dom.playerLogoutBtn.hidden = !this.playerUsername;
    }
    if (this.dom.playerUsernameInput) {
      this.dom.playerUsernameInput.value = this.playerUsername;
    }
  }

  async loadStoreData() {
    this.tebex.setPreset(this.theme);

    try {
      const [webstoreRes, categoriesRes] = await Promise.all([
        this.tebex.getWebstore(),
        this.tebex.getCategories(true)
      ]);

      if (!this.tebex.isDemo() && webstoreRes?.data?.name && this.dom.brandName) {
        this.dom.brandName.textContent = webstoreRes.data.name;
      }

      const rawCategories = Array.isArray(categoriesRes?.data) ? categoriesRes.data : [];
      this.categories = rawCategories.toSorted(
        (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0),
      );

      this.packagesById.clear();
      for (const cat of this.categories) {
        const pkgs = Array.isArray(cat.packages) ? cat.packages : [];
        for (const pkg of pkgs) {
          this.packagesById.set(String(pkg.id), {
            ...pkg,
            category: pkg.category || { id: cat.id, name: cat.name }
          });
        }
      }

      // Reset activeCategoryId to "all" if switching presets invalidated a previous category filter
      if (
        this.activeCategoryId !== "all" &&
        !this.categories.some((c) => String(c.id) === String(this.activeCategoryId))
      ) {
        this.activeCategoryId = "all";
      }

      await this.loadOrInitializeBasket();
    } catch (err) {
      this.showToast(
        err instanceof Error ? err.message : "Failed to load store catalog.",
        "error",
      );
    }

    this.renderAll();
  }

  async loadOrInitializeBasket() {
    if (this.tebex.isDemo()) {
      const res = await this.tebex.createBasket({ username: this.playerUsername });
      this.basket = res?.data || null;
      return;
    }

    if (this.urlState.checkoutStatus === "complete") {
      safeStorageSet(STORAGE_KEYS.liveBasketIdent, "");
    }

    const savedIdent = safeStorageGet(STORAGE_KEYS.liveBasketIdent);
    if (savedIdent) {
      try {
        const existing = await this.tebex.getBasket(savedIdent);
        if (existing?.data && !existing.data.complete) {
          this.basket = existing.data;
          return;
        }
      } catch {
        safeStorageSet(STORAGE_KEYS.liveBasketIdent, "");
      }
    }

    this.basket = null;
  }

  async ensureActiveBasket() {
    if (this.basket?.ident) {
      return this.basket;
    }
    const created = await this.tebex.createBasket({ username: this.playerUsername });
    this.basket = created?.data || null;
    if (!this.tebex.isDemo() && this.basket?.ident) {
      safeStorageSet(STORAGE_KEYS.liveBasketIdent, this.basket.ident);
    }
    return this.basket;
  }

  renderAll() {
    this.renderCategoryNav();
    this.renderFeaturedSpotlight();
    this.renderPackageGrid();
    this.renderRankMatrix();
    this.renderCommunityWidgets();
    this.renderBasketDrawer();
    if (this.inspectedPackage && this.dom.packageModal?.open) {
      const refreshed = this.packagesById.get(String(this.inspectedPackage.id));
      if (refreshed) {
        this.populatePackageModal(refreshed);
      }
    }
  }

  renderCategoryNav() {
    if (!this.dom.categoryNav) {
      return;
    }

    const pills = [];
    const makePill = (id, label, count) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isActive = String(this.activeCategoryId) === String(id);
      btn.className = isActive ? "cat-pill active is-active" : "cat-pill";
      btn.dataset.categoryId = String(id);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      btn.textContent = count !== undefined ? `${label} (${count})` : label;
      return btn;
    };

    pills.push(makePill("all", "All Packages", this.packagesById.size));
    for (const cat of this.categories) {
      const count = Array.isArray(cat.packages) ? cat.packages.length : 0;
      pills.push(makePill(cat.id, cat.name, count));
    }

    this.dom.categoryNav.replaceChildren(...pills);
  }

  resolveFeaturedPackage() {
    const preset = this.getActivePresetConfig();
    if (preset.featuredPackageId && this.packagesById.has(String(preset.featuredPackageId))) {
      return this.packagesById.get(String(preset.featuredPackageId));
    }
    for (const pkg of this.packagesById.values()) {
      if (pkg.featured) {
        return pkg;
      }
    }
    let highest = null;
    for (const pkg of this.packagesById.values()) {
      if (!highest || (Number(pkg.base_price) || 0) > (Number(highest.base_price) || 0)) {
        highest = pkg;
      }
    }
    return highest;
  }

  createEmblemNode(pkg) {
    const wrap = document.createElement("div");
    wrap.className = "pkg-icon-wrap";
    const img = document.createElement("img");
    const fallbackSrc = "./assets/badges/crate-key.svg";
    img.src = resolvePackageEmblemSrc(pkg, this.config.badgeIcons);
    img.alt = `${pkg.name} emblem`;
    img.width = 40;
    img.height = 40;
    img.loading = "lazy";
    img.addEventListener(
      "error",
      () => {
        if (!img.src.endsWith("crate-key.svg")) {
          img.src = fallbackSrc;
        }
      },
      { once: true },
    );
    wrap.append(img);
    return wrap;
  }

  createPriceNode(pkg) {
    const priceSpan = document.createElement("span");
    priceSpan.className = "pkg-price tabular";
    const baseCurrency = pkg.currency || "USD";
    const currentPrice = Number(pkg.total_price ?? pkg.base_price ?? 0);
    priceSpan.append(document.createTextNode(this.formatMoney(currentPrice, baseCurrency)));

    const originalPrice =
      pkg.original_price && Number(pkg.original_price) > currentPrice
        ? Number(pkg.original_price)
        : Number(pkg.discount) > 0
          ? currentPrice + Number(pkg.discount)
          : null;

    if (originalPrice && originalPrice > currentPrice) {
      const del = document.createElement("del");
      del.className = "price-original";
      del.textContent = this.formatMoney(originalPrice, baseCurrency);
      priceSpan.append(del);
    }
    return priceSpan;
  }

  createActionButtons(pkg, quickAddLabel = "Add to Basket") {
    const actions = document.createElement("div");
    actions.className = "pkg-actions";

    const inspectBtn = document.createElement("button");
    inspectBtn.type = "button";
    inspectBtn.className = "btn btn-secondary";
    inspectBtn.dataset.action = "inspect";
    inspectBtn.dataset.pkgId = String(pkg.id);
    inspectBtn.textContent = "Inspect";

    const quickAddBtn = document.createElement("button");
    quickAddBtn.type = "button";
    quickAddBtn.className = "btn btn-primary";
    quickAddBtn.dataset.action = "quick-add";
    quickAddBtn.dataset.pkgId = String(pkg.id);
    quickAddBtn.textContent = quickAddLabel;

    actions.append(inspectBtn, quickAddBtn);
    return actions;
  }

  renderFeaturedSpotlight() {
    if (!this.dom.featuredSpotlight) {
      return;
    }
    const featured = this.resolveFeaturedPackage();
    if (!featured) {
      this.dom.featuredSpotlight.replaceChildren();
      return;
    }

    const inner = document.createElement("article");
    inner.className = "spotlight-inner";

    const emblem = this.createEmblemNode(featured);

    const copyCol = document.createElement("div");
    const badge = document.createElement("span");
    badge.className = "pkg-badge badge-gold";
    badge.textContent = featured.badge || "FEATURED SPOTLIGHT";

    const title = document.createElement("h2");
    title.className = "pkg-title";
    title.textContent = featured.name;

    const summary = document.createElement("p");
    summary.className = "pkg-summary";
    summary.textContent = resolvePackageSummary(featured);

    copyCol.append(badge, title, summary);

    const ctaCol = document.createElement("div");
    const priceWrap = document.createElement("div");
    priceWrap.append(this.createPriceNode(featured));
    const actions = this.createActionButtons(featured, "Claim Tier");
    ctaCol.append(priceWrap, actions);

    inner.append(emblem, copyCol, ctaCol);
    this.dom.featuredSpotlight.replaceChildren(inner);
  }

  renderPackageGrid() {
    if (!this.dom.packageGrid) {
      return;
    }

    const visiblePackages = [];
    for (const cat of this.categories) {
      if (this.activeCategoryId !== "all" && String(cat.id) !== String(this.activeCategoryId)) {
        continue;
      }
      for (const pkg of cat.packages || []) {
        visiblePackages.push({
          ...pkg,
          category: pkg.category || { id: cat.id, name: cat.name }
        });
      }
    }

    if (visiblePackages.length === 0) {
      const empty = document.createElement("div");
      empty.className = "cart-empty-state";
      empty.textContent = "No packages match the selected category filter.";
      this.dom.packageGrid.replaceChildren(empty);
      return;
    }

    const cards = visiblePackages.map((pkg) => {
      const card = document.createElement("article");
      card.className = "package-card";
      if (pkg.featured) {
        card.dataset.featured = "true";
      }

      const top = document.createElement("div");
      top.className = "pkg-card-top";

      const headingCol = document.createElement("div");
      const badge = document.createElement("span");
      badge.className = "pkg-badge";
      badge.textContent = pkg.badge || pkg.category?.name || "Store Item";

      const title = document.createElement("h3");
      title.className = "pkg-title";
      title.textContent = pkg.name;

      headingCol.append(badge, title);
      top.append(headingCol, this.createEmblemNode(pkg));

      const bodyCol = document.createElement("div");
      if (Array.isArray(pkg.highlights) && pkg.highlights.length > 0) {
        const ul = document.createElement("ul");
        ul.className = "pkg-perks";
        for (const bullet of pkg.highlights.slice(0, 4)) {
          const li = document.createElement("li");
          li.textContent = bullet;
          ul.append(li);
        }
        bodyCol.append(ul);
      } else {
        const desc = document.createElement("p");
        desc.className = "pkg-summary";
        desc.textContent = resolvePackageSummary(pkg);
        bodyCol.append(desc);
      }

      const priceRow = document.createElement("div");
      priceRow.className = "pkg-price-row";
      const tag = document.createElement("span");
      tag.className = "sidebar-tag";
      tag.textContent = pkg.billingTag || (pkg.type === "subscription" ? "Subscription" : "One-Time");
      priceRow.append(this.createPriceNode(pkg), tag);

      const actions = this.createActionButtons(pkg, "Add to Cart");
      card.append(top, bodyCol, priceRow, actions);
      return card;
    });

    this.dom.packageGrid.replaceChildren(...cards);
  }

  renderRankMatrix() {
    if (!this.dom.rankMatrixSection || !this.dom.rankMatrixThead || !this.dom.rankMatrixTbody) {
      return;
    }

    const preset = this.getActivePresetConfig();
    const matrix = preset.rankMatrix;
    if (!matrix || matrix.enabled === false || !Array.isArray(matrix.tiers)) {
      this.dom.rankMatrixSection.hidden = true;
      return;
    }

    this.dom.rankMatrixSection.hidden = false;
    if (this.dom.rankMatrixHeading && matrix.heading) {
      this.dom.rankMatrixHeading.textContent = matrix.heading;
    }
    if (this.dom.rankMatrixSubheading && matrix.subheading) {
      this.dom.rankMatrixSubheading.textContent = matrix.subheading;
    }

    const headRow = document.createElement("tr");
    const cornerTh = document.createElement("th");
    cornerTh.scope = "col";
    cornerTh.textContent = "Perk / Tier";
    headRow.append(cornerTh);

    for (const tier of matrix.tiers) {
      const th = document.createElement("th");
      th.scope = "col";
      if (tier.highlighted) {
        th.dataset.featured = "true";
        th.className = "tier-highlight";
      }
      th.textContent = `${tier.name} (W${tier.weight})`;
      headRow.append(th);
    }
    this.dom.rankMatrixThead.replaceChildren(headRow);

    const bodyRows = [];
    for (const row of matrix.rows || []) {
      const tr = document.createElement("tr");
      const featureTh = document.createElement("th");
      featureTh.scope = "row";
      featureTh.textContent = row.feature;
      tr.append(featureTh);

      matrix.tiers.forEach((tier, idx) => {
        const td = document.createElement("td");
        if (tier.highlighted) {
          td.dataset.featured = "true";
        }
        td.textContent = row.values?.[idx] ?? "—";
        tr.append(td);
      });
      bodyRows.push(tr);
    }

    // Final Price & Quick-Select Row
    const priceTr = document.createElement("tr");
    const priceTh = document.createElement("th");
    priceTh.scope = "row";
    priceTh.textContent = "Price";
    priceTr.append(priceTh);

    for (const tier of matrix.tiers) {
      const td = document.createElement("td");
      if (tier.highlighted) {
        td.dataset.featured = "true";
      }

      const linkedPkg =
        tier.packageId && this.packagesById.has(String(tier.packageId))
          ? this.packagesById.get(String(tier.packageId))
          : null;

      if (linkedPkg) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-primary";
        btn.dataset.action = "quick-add";
        btn.dataset.pkgId = String(linkedPkg.id);
        btn.textContent = this.formatMoney(
          Number(linkedPkg.total_price ?? linkedPkg.base_price ?? tier.priceUsd ?? 0),
          linkedPkg.currency || "USD",
        );
        td.append(btn);
      } else if (typeof tier.priceUsd === "number" && tier.priceUsd > 0) {
        td.textContent = this.formatMoney(tier.priceUsd, "USD");
      } else {
        td.textContent = tier.priceLabel || "—";
      }
      priceTr.append(td);
    }
    bodyRows.push(priceTr);

    this.dom.rankMatrixTbody.replaceChildren(...bodyRows);
  }

  renderCommunityWidgets() {
    const snapshot = this.tebex.getCommunitySnapshot();

    // 1. Monthly Community Goal
    if (snapshot.goal) {
      const current = Number(snapshot.goal.currentUsd) || 0;
      const target = Math.max(1, Number(snapshot.goal.targetUsd) || 100);
      const pct = Math.min(100, Math.max(0, Math.round((current / target) * 100)));

      if (this.dom.goalCardHeading && snapshot.goal.title) {
        this.dom.goalCardHeading.textContent = snapshot.goal.title;
      }
      if (this.dom.goalProgressBar) {
        this.dom.goalProgressBar.style.width = `${pct}%`;
        this.dom.goalProgressBar.parentElement?.setAttribute("aria-valuenow", String(pct));
      }
      if (this.dom.goalProgressLabel) {
        this.dom.goalProgressLabel.textContent = `${this.formatMoney(current, "USD")} / ${this.formatMoney(target, "USD")} (${pct}%)`;
      }
    }

    // 2. Top Supporter of the Month
    if (this.dom.topDonatorCard) {
      if (snapshot.topDonator) {
        const avatar = document.createElement("img");
        avatar.className = "donator-avatar";
        avatar.src = snapshot.topDonator.badgeIcon || "./assets/badges/legend.svg";
        avatar.width = 40;
        avatar.height = 40;
        avatar.alt = `${snapshot.topDonator.username} supporter crest`;

        const meta = document.createElement("div");
        meta.className = "donator-meta";

        const name = document.createElement("span");
        name.className = "donator-name";
        name.textContent = snapshot.topDonator.username;

        const amount = document.createElement("span");
        amount.className = "donator-amount tabular";
        amount.textContent = `${this.formatMoney(snapshot.topDonator.amountUsd, "USD")} • ${snapshot.topDonator.summary || "Top Patron"}`;

        meta.append(name, amount);
        this.dom.topDonatorCard.replaceChildren(avatar, meta);
      } else {
        const fallbackMeta = document.createElement("div");
        fallbackMeta.className = "donator-meta";
        const label = document.createElement("span");
        label.className = "donator-name";
        label.textContent = "Claim Monthly Top Patron";
        const sub = document.createElement("span");
        sub.className = "section-subtitle";
        sub.textContent = "Support the network via Tebex Checkout to appear here.";
        fallbackMeta.append(label, sub);
        this.dom.topDonatorCard.replaceChildren(fallbackMeta);
      }
    }

    // 3. Recent Supporters Feed
    if (this.dom.recentPaymentsList) {
      const payments = Array.isArray(snapshot.recentPayments) ? snapshot.recentPayments : [];
      if (payments.length === 0) {
        const li = document.createElement("li");
        li.textContent = "Verified Tebex dispatches appear in-game immediately.";
        this.dom.recentPaymentsList.replaceChildren(li);
      } else {
        const items = payments.map((entry) => {
          const li = document.createElement("li");

          const left = document.createElement("div");
          left.className = "donator-meta";
          const user = document.createElement("span");
          user.className = "donator-name";
          user.textContent = entry.username;

          const pkgLine = document.createElement("span");
          pkgLine.className = "section-subtitle";
          pkgLine.textContent = `${entry.packageName} • ${entry.timeAgo}`;
          left.append(user, pkgLine);

          const right = document.createElement("span");
          right.className = "donator-amount tabular";
          right.textContent = this.formatMoney(entry.amountUsd, "USD");

          li.append(left, right);
          return li;
        });
        this.dom.recentPaymentsList.replaceChildren(...items);
      }
    }
  }

  populatePackageModal(pkg) {
    this.inspectedPackage = pkg;
    if (this.dom.modalPkgBadge) {
      this.dom.modalPkgBadge.textContent = pkg.badge || pkg.category?.name || "Package";
    }
    if (this.dom.modalPkgTitle) {
      this.dom.modalPkgTitle.textContent = pkg.name;
    }
    if (this.dom.modalPkgPrice) {
      this.dom.modalPkgPrice.textContent = this.formatMoney(
        Number(pkg.total_price ?? pkg.base_price ?? 0),
        pkg.currency || "USD",
      );
    }

    // Strictly sanitize untrusted Tebex HTML description via DOMParser allowlist
    setSafeHtml(this.dom.modalPkgBody, String(pkg.description || `<p>${resolvePackageSummary(pkg)}</p>`));

    if (this.dom.modalQtyInput) {
      this.dom.modalQtyInput.value = "1";
      this.dom.modalQtyInput.disabled = Boolean(pkg.disable_quantity);
    }
    if (this.dom.modalGiftCheckbox) {
      this.dom.modalGiftCheckbox.checked = false;
      this.dom.modalGiftCheckbox.disabled = Boolean(pkg.disable_gifting);
    }
    if (this.dom.modalGiftField) {
      this.dom.modalGiftField.hidden = true;
    }
    if (this.dom.modalGiftUsername) {
      this.dom.modalGiftUsername.value = "";
    }
  }

  openPackageModal(packageId) {
    const pkg = this.packagesById.get(String(packageId));
    if (!pkg || !this.dom.packageModal) {
      return;
    }
    this.populatePackageModal(pkg);
    this.openDialogExclusively(this.dom.packageModal);
  }

  renderBasketDrawer() {
    const packages = Array.isArray(this.basket?.packages) ? this.basket.packages : [];
    const basketCurrency = this.basket?.currency || "USD";
    const totalCount = packages.reduce(
      (sum, item) => sum + (Number(item.in_basket?.quantity ?? item.qty ?? 1) || 1),
      0,
    );

    if (this.dom.cartCountBadge) {
      this.dom.cartCountBadge.textContent = String(totalCount);
      this.dom.cartCountBadge.dataset.empty = totalCount === 0 ? "true" : "false";
    }

    if (this.dom.cartItemsList) {
      if (packages.length === 0) {
        const empty = document.createElement("div");
        empty.className = "cart-empty-state";
        empty.textContent =
          "Your basket is currently empty. Select a rank, crate key bundle, or global booster to begin.";
        this.dom.cartItemsList.replaceChildren(empty);
      } else {
        const rows = packages.map((item) => {
          const qty = Number(item.in_basket?.quantity ?? item.qty ?? 1) || 1;
          const unitPrice = Number(item.base_price ?? item.in_basket?.price ?? 0);
          const linePrice = Number(item.in_basket?.price ?? item.line_total ?? unitPrice * qty);
          const giftTarget = item.in_basket?.gift_username || item.in_basket?.gift_username_id;
          const catalogPkg = this.packagesById.get(String(item.id));
          const qtyLocked = Boolean(item.disable_quantity || catalogPkg?.disable_quantity);

          const row = document.createElement("div");
          row.className = "cart-item";

          const info = document.createElement("div");
          info.className = "donator-meta";

          const title = document.createElement("span");
          title.className = "donator-name";
          title.textContent = item.name;

          const sub = document.createElement("span");
          sub.className = "donator-amount tabular";
          const priceStr = this.formatMoney(linePrice, basketCurrency);
          sub.textContent = giftTarget
            ? `${priceStr} • Gift -> ${giftTarget}`
            : `${priceStr} (${qty}x)`;

          info.append(title, sub);

          const controls = document.createElement("div");
          controls.className = "header-controls-cluster";

          if (!qtyLocked) {
            const decBtn = document.createElement("button");
            decBtn.type = "button";
            decBtn.dataset.cartAction = "dec";
            decBtn.dataset.pkgId = String(item.id);
            decBtn.dataset.currentQty = String(qty);
            decBtn.setAttribute("aria-label", `Decrease quantity of ${item.name}`);
            decBtn.textContent = "−";

            const incBtn = document.createElement("button");
            incBtn.type = "button";
            incBtn.dataset.cartAction = "inc";
            incBtn.dataset.pkgId = String(item.id);
            incBtn.dataset.currentQty = String(qty);
            incBtn.setAttribute("aria-label", `Increase quantity of ${item.name}`);
            incBtn.textContent = "+";

            controls.append(decBtn, incBtn);
          }

          const removeBtn = document.createElement("button");
          removeBtn.type = "button";
          removeBtn.dataset.cartAction = "remove";
          removeBtn.dataset.pkgId = String(item.id);
          removeBtn.setAttribute("aria-label", `Remove ${item.name} from basket`);
          removeBtn.textContent = "✕";
          controls.append(removeBtn);

          row.append(info, controls);
          return row;
        });

        this.dom.cartItemsList.replaceChildren(...rows);
      }
    }

    // Active Coupons & Creator Code Chips
    if (this.dom.activeDiscountsList) {
      const chips = [];
      const coupons = Array.isArray(this.basket?.coupons) ? this.basket.coupons : [];
      for (const c of coupons) {
        const code = c.coupon_code || c.code;
        if (!code) {
          continue;
        }
        const chip = document.createElement("span");
        const labelText = c.discount_percentage
          ? `COUPON: ${code} (-${c.discount_percentage}%)`
          : `COUPON: ${code}`;
        chip.append(document.createTextNode(labelText));

        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "btn-ghost";
        rm.dataset.removeCoupon = String(code);
        rm.setAttribute("aria-label", `Remove coupon ${code}`);
        rm.textContent = "✕";
        chip.append(rm);
        chips.push(chip);
      }

      if (this.basket?.creator_code) {
        const code = String(this.basket.creator_code);
        const chip = document.createElement("span");
        chip.append(document.createTextNode(`CREATOR: ${code}`));

        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "btn-ghost";
        rm.dataset.removeCreator = "1";
        rm.setAttribute("aria-label", `Remove creator code ${code}`);
        rm.textContent = "✕";
        chip.append(rm);
        chips.push(chip);
      }

      this.dom.activeDiscountsList.replaceChildren(...chips);
    }

    const rawSubtotal = Number(this.basket?.base_price ?? 0);
    const rawTotal = Number(this.basket?.total_price ?? 0);
    const rawDiscount =
      this.basket?.discount_amount !== undefined
        ? Number(this.basket.discount_amount)
        : Math.max(0, rawSubtotal - rawTotal);

    if (this.dom.cartSubtotal) {
      this.dom.cartSubtotal.textContent = this.formatMoney(rawSubtotal, basketCurrency);
    }
    if (this.dom.cartDiscount) {
      this.dom.cartDiscount.textContent = `-${this.formatMoney(rawDiscount, basketCurrency)}`;
    }
    if (this.dom.cartTotal) {
      this.dom.cartTotal.textContent = this.formatMoney(rawTotal, basketCurrency);
    }

    if (this.dom.checkoutLaunchBtn) {
      this.dom.checkoutLaunchBtn.disabled = packages.length === 0;
      this.dom.checkoutLaunchBtn.textContent = this.tebex.isDemo()
        ? "Complete Demo Sandbox Checkout"
        : "Launch Official Tebex Checkout";
    }
  }

  /**
   * Open a `<dialog>` using `showModal()` per Modern Web Guidance, closing any
   * sibling modal first so top-layer backdrops never stack.
   *
   * @param {HTMLDialogElement | null} targetDialog
   */
  openDialogExclusively(targetDialog) {
    if (!(targetDialog instanceof HTMLDialogElement)) {
      return;
    }
    const allDialogs = [this.dom.playerModal, this.dom.packageModal, this.dom.cartDrawer];
    for (const dlg of allDialogs) {
      if (dlg instanceof HTMLDialogElement && dlg !== targetDialog && dlg.open) {
        dlg.close();
      }
    }
    if (!targetDialog.open) {
      targetDialog.showModal();
    }
  }

  closeDialogSafely(targetDialog) {
    if (targetDialog instanceof HTMLDialogElement && targetDialog.open) {
      targetDialog.close();
    }
  }

  async handleAddPackage({ packageId, quantity = 1, targetUsername = "", openDrawer = true }) {
    const pkg = this.packagesById.get(String(packageId));
    if (!pkg) {
      this.showToast("Selected package could not be found.", "error");
      return;
    }

    // Live Tebex baskets require an in-game username (unless OAuth redirects)
    if (!this.tebex.isDemo() && !this.playerUsername) {
      this.pendingActionAfterLogin = () =>
        this.handleAddPackage({ packageId, quantity, targetUsername, openDrawer });
      this.openDialogExclusively(this.dom.playerModal);
      this.showToast("Enter your exact in-game username to initialize your Tebex basket.");
      return;
    }

    try {
      const activeBasket = await this.ensureActiveBasket();
      const updated = await this.tebex.addPackageToBasket(activeBasket.ident, {
        packageId: pkg.id,
        quantity,
        targetUsername
      });
      this.basket = updated?.data || activeBasket;
      this.renderBasketDrawer();

      if (openDrawer) {
        this.openDialogExclusively(this.dom.cartDrawer);
      }
      this.showToast(
        targetUsername
          ? `Added gift "${pkg.name}" for ${targetUsername}.`
          : `Added "${pkg.name}" to your basket.`,
      );
    } catch (err) {
      this.showToast(
        err instanceof Error ? err.message : "Could not add package to basket.",
        "error",
      );
    }
  }

  async handleLaunchCheckout() {
    const packages = this.basket?.packages || [];
    if (!packages.length) {
      this.showToast("Add at least one package before launching checkout.", "error");
      return;
    }

    if (!this.playerUsername) {
      this.pendingActionAfterLogin = () => this.handleLaunchCheckout();
      this.openDialogExclusively(this.dom.playerModal);
      this.showToast("Bind your in-game username before launching Tebex Checkout.");
      return;
    }

    try {
      this.tebex.launchCheckout(this.basket, {
        theme: this.config.checkout?.theme || "dark",
        username: this.playerUsername,
        onComplete: async (receipt) => {
          this.closeDialogSafely(this.dom.cartDrawer);
          if (this.tebex.isDemo()) {
            const fresh = await this.tebex.createBasket({ username: this.playerUsername });
            this.basket = fresh?.data || null;
            this.renderCommunityWidgets();
            this.renderBasketDrawer();
            this.showToast(
              `Demo Order ${receipt.transactionId} complete! Dispatched to ${receipt.username}.`,
            );
          } else {
            safeStorageSet(STORAGE_KEYS.liveBasketIdent, "");
            this.basket = null;
            this.renderBasketDrawer();
            this.showToast("Payment completed via Tebex! Items are dispatching in-game.");
          }
        }
      });
    } catch (err) {
      this.showToast(
        err instanceof Error ? err.message : "Unable to launch Tebex Checkout.",
        "error",
      );
    }
  }

  async refreshLiveTelemetry() {
    const preset = this.getActivePresetConfig();
    const serverCfg = { ...(this.config.server || {}), ...(preset.server || {}) };
    const discordCfg = { ...(this.config.discord || {}), ...(preset.discord || {}) };

    if (serverCfg.queryMode === "mcsrvstat" && serverCfg.ip) {
      try {
        const res = await fetch(
          `https://api.mcsrvstat.us/3/${encodeURIComponent(serverCfg.ip)}`,
          { signal: AbortSignal.timeout(4000) },
        );
        if (res.ok) {
          const data = await res.json();
          if (typeof data?.players?.online === "number" && this.dom.serverOnlineCount) {
            this.dom.serverOnlineCount.textContent = String(data.players.online);
          }
        }
      } catch {
        // Keep configured fallbackOnlinePlayers silently
      }
    } else if (serverCfg.queryMode === "custom_json" && serverCfg.queryEndpoint) {
      try {
        const res = await fetch(serverCfg.queryEndpoint, {
          signal: AbortSignal.timeout(4000)
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data?.online === "number" && this.dom.serverOnlineCount) {
            this.dom.serverOnlineCount.textContent = String(data.online);
          }
        }
      } catch {
        // Keep configured fallbackOnlinePlayers silently
      }
    }

    if (discordCfg.guildId) {
      try {
        const res = await fetch(
          `https://discord.com/api/guilds/${encodeURIComponent(discordCfg.guildId)}/widget.json`,
          { signal: AbortSignal.timeout(4000) },
        );
        if (res.ok) {
          const data = await res.json();
          if (typeof data?.presence_count === "number" && this.dom.discordOnlineCount) {
            this.dom.discordOnlineCount.textContent = String(data.presence_count);
          }
        }
      } catch {
        // Keep configured fallbackOnlineCount silently
      }
    }
  }

  applyInitialUrlHooks() {
    if (this.urlState.checkoutStatus === "complete") {
      this.showToast("Payment confirmed by Tebex! Your items are queued for in-game delivery.");
    } else if (this.urlState.checkoutStatus === "cancelled") {
      this.showToast("Checkout cancelled. Your basket items are still saved.");
    }

    if (this.urlState.openCart) {
      if (this.tebex.isDemo() && this.urlState.cartSeedAllowed) {
        const seeded = this.tebex.seedDemoBasketIfEmpty(this.playerUsername);
        if (seeded?.data) {
          this.basket = seeded.data;
          this.renderBasketDrawer();
        }
      }
      this.openDialogExclusively(this.dom.cartDrawer);
      return;
    }

    if (this.urlState.inspectPackageId) {
      this.openPackageModal(this.urlState.inspectPackageId);
    }
  }

  showToast(message, tone = "info") {
    if (!this.dom.toastContainer) {
      return;
    }
    let displayMsg = String(message);
    // Append invisible NBSP if repeating identical live-region message (VoiceOver accessibility per Modern Web Guidance)
    if (displayMsg === this.lastToastText) {
      displayMsg += "\u00A0";
    }
    this.lastToastText = displayMsg;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.dataset.tone = tone;
    toast.textContent = displayMsg;

    this.dom.toastContainer.append(toast);
    while (this.dom.toastContainer.children.length > 4) {
      this.dom.toastContainer.firstElementChild?.remove();
    }

    window.setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  setupDialogBehaviors(dialog) {
    if (!(dialog instanceof HTMLDialogElement)) {
      return;
    }

    // Reset returnValue on close per Modern Web Guidance
    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
    });

    // Coordinate-bounded backdrop light-dismiss fallback for browsers lacking `<dialog closedby="any">`
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) {
          return;
        }
        const rect = dialog.getBoundingClientRect();
        const insideBox =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!insideBox) {
          dialog.close();
        }
      });
    }
  }

  attachEventListeners() {
    // 1. Native <dialog> light-dismiss & Escape hygiene
    this.setupDialogBehaviors(this.dom.playerModal);
    this.setupDialogBehaviors(this.dom.packageModal);
    this.setupDialogBehaviors(this.dom.cartDrawer);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        for (const dlg of [this.dom.cartDrawer, this.dom.packageModal, this.dom.playerModal]) {
          if (dlg instanceof HTMLDialogElement && dlg.open) {
            dlg.close();
            break;
          }
        }
      }
    });

    // 2. Theme Preset Switcher (`orbis-runic` <-> `obsidian-modern`)
    this.dom.themeToggleBtn?.addEventListener("click", async () => {
      this.theme = this.theme === "orbis-runic" ? "obsidian-modern" : "orbis-runic";
      safeStorageSet(STORAGE_KEYS.theme, this.theme);
      this.syncDocumentTheme();
      await this.loadStoreData();
      await this.refreshLiveTelemetry();
      this.showToast(
        this.theme === "obsidian-modern"
          ? "Switched to Obsidian Modern preset."
          : "Switched to Orbis Runic preset.",
      );
    });

    // 3. Currency Dropdown
    this.dom.currencySelect?.addEventListener("change", (event) => {
      const selected = String(event.target.value || "USD").toUpperCase();
      this.currency = selected;
      safeStorageSet(STORAGE_KEYS.currency, this.currency);
      this.renderAll();
      this.showToast(`Display currency updated to ${this.currency}.`);
    });

    // 4. Copy Server IP Button (Async Clipboard API + non-HTTPS fallback)
    this.dom.serverIpBtn?.addEventListener("click", async () => {
      const ipText = (this.dom.serverIpText?.textContent || "").trim();
      if (!ipText) {
        return;
      }
      let copied = false;
      try {
        await navigator.clipboard.writeText(ipText);
        copied = true;
      } catch {
        copied = legacyClipboardCopy(ipText);
      }

      if (this.copyTimerId) {
        window.clearTimeout(this.copyTimerId);
      }
      this.dom.serverIpBtn.removeAttribute("data-copied");
      this.dom.serverIpBtn.removeAttribute("data-failed");
      this.dom.serverIpBtn.setAttribute(copied ? "data-copied" : "data-failed", "");
      this.copyTimerId = window.setTimeout(() => {
        this.dom.serverIpBtn?.removeAttribute("data-copied");
        this.dom.serverIpBtn?.removeAttribute("data-failed");
      }, 2000);

      this.showToast(
        copied ? `Copied server IP: ${ipText}` : `Server IP: ${ipText} (press Ctrl+C to copy)`,
        copied ? "info" : "error",
      );
    });

    // 5. Discord Link Button fallback if rendered as <button>
    if (this.dom.discordLinkBtn && !(this.dom.discordLinkBtn instanceof HTMLAnchorElement)) {
      this.dom.discordLinkBtn.addEventListener("click", () => {
        const url = this.dom.discordLinkBtn.dataset.href;
        if (url) {
          window.open(url, "_blank", "noopener,noreferrer");
        }
      });
    }

    // 6. Player Identity Modal
    this.dom.playerAuthBtn?.addEventListener("click", () => {
      this.renderPlayerBadge();
      this.openDialogExclusively(this.dom.playerModal);
    });

    this.dom.playerModalClose?.addEventListener("click", () => {
      this.pendingActionAfterLogin = null;
      this.closeDialogSafely(this.dom.playerModal);
    });

    this.dom.playerForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const validName = this.validateUsername(this.dom.playerUsernameInput?.value);
      if (!validName) {
        const hint =
          this.config.checkout?.usernameHint ||
          "Enter a valid 3-16 character username (letters, numbers, underscores).";
        this.showToast(hint, "error");
        this.dom.playerUsernameInput?.focus();
        return;
      }

      const changed = this.playerUsername !== validName;
      this.playerUsername = validName;
      safeStorageSet(STORAGE_KEYS.player, validName);

      if (changed) {
        if (!this.tebex.isDemo()) {
          safeStorageSet(STORAGE_KEYS.liveBasketIdent, "");
          this.basket = null;
        } else {
          const updated = await this.tebex.createBasket({ username: validName });
          this.basket = updated?.data || null;
        }
      }

      this.renderPlayerBadge();
      this.renderBasketDrawer();
      this.closeDialogSafely(this.dom.playerModal);
      this.showToast(`Bound store session to player "${validName}".`);

      if (typeof this.pendingActionAfterLogin === "function") {
        const resume = this.pendingActionAfterLogin;
        this.pendingActionAfterLogin = null;
        await resume();
      }
    });

    this.dom.playerLogoutBtn?.addEventListener("click", async () => {
      this.playerUsername = "";
      this.pendingActionAfterLogin = null;
      safeStorageSet(STORAGE_KEYS.player, "");
      if (!this.tebex.isDemo()) {
        safeStorageSet(STORAGE_KEYS.liveBasketIdent, "");
        this.basket = null;
      }
      this.renderPlayerBadge();
      this.renderBasketDrawer();
      this.closeDialogSafely(this.dom.playerModal);
      this.showToast("Signed out of player session.");
    });

    // 7. Category Navigation Delegation
    this.dom.categoryNav?.addEventListener("click", (event) => {
      const pill = event.target instanceof Element ? event.target.closest(".cat-pill") : null;
      if (!pill || !pill.dataset.categoryId) {
        return;
      }
      this.activeCategoryId = pill.dataset.categoryId;
      this.renderCategoryNav();
      this.renderPackageGrid();
    });

    // 8. Package Action Delegation (`inspect` & `quick-add` across Spotlight, Grid, and Rank Matrix)
    const handleCatalogClick = (event) => {
      const btn =
        event.target instanceof Element ? event.target.closest("button[data-action]") : null;
      if (!btn) {
        return;
      }
      const action = btn.dataset.action;
      const pkgId = btn.dataset.pkgId;
      if (!pkgId) {
        return;
      }
      if (action === "inspect") {
        this.openPackageModal(pkgId);
      } else if (action === "quick-add") {
        this.handleAddPackage({ packageId: pkgId, quantity: 1, openDrawer: true });
      }
    };

    this.dom.featuredSpotlight?.addEventListener("click", handleCatalogClick);
    this.dom.packageGrid?.addEventListener("click", handleCatalogClick);
    this.dom.rankMatrixTbody?.addEventListener("click", handleCatalogClick);

    // 9. Package Inspection Modal Controls
    this.dom.modalCloseBtn?.addEventListener("click", () => {
      this.closeDialogSafely(this.dom.packageModal);
    });

    this.dom.modalGiftCheckbox?.addEventListener("change", () => {
      const isGifting = Boolean(this.dom.modalGiftCheckbox?.checked);
      if (this.dom.modalGiftField) {
        this.dom.modalGiftField.hidden = !isGifting;
      }
      if (isGifting) {
        this.dom.modalGiftUsername?.focus();
      }
    });

    this.dom.modalAddBtn?.addEventListener("click", async () => {
      if (!this.inspectedPackage) {
        return;
      }
      const rawQty = Number.parseInt(this.dom.modalQtyInput?.value || "1", 10);
      const quantity = this.inspectedPackage.disable_quantity
        ? 1
        : Math.max(1, Math.min(99, Number.isFinite(rawQty) ? rawQty : 1));

      let targetUsername = "";
      if (this.dom.modalGiftCheckbox?.checked) {
        const validRecipient = this.validateUsername(this.dom.modalGiftUsername?.value);
        if (!validRecipient) {
          this.showToast("Enter a valid 3-16 character recipient username for gifting.", "error");
          this.dom.modalGiftUsername?.focus();
          return;
        }
        targetUsername = validRecipient;
      }

      this.closeDialogSafely(this.dom.packageModal);
      await this.handleAddPackage({
        packageId: this.inspectedPackage.id,
        quantity,
        targetUsername,
        openDrawer: true
      });
    });

    // 10. Slide-Over Cart Drawer Controls
    this.dom.cartOpenBtn?.addEventListener("click", () => {
      this.renderBasketDrawer();
      this.openDialogExclusively(this.dom.cartDrawer);
    });

    this.dom.cartCloseBtn?.addEventListener("click", () => {
      this.closeDialogSafely(this.dom.cartDrawer);
    });

    this.dom.cartItemsList?.addEventListener("click", async (event) => {
      const btn =
        event.target instanceof Element ? event.target.closest("button[data-cart-action]") : null;
      if (!btn || !this.basket?.ident) {
        return;
      }
      const action = btn.dataset.cartAction;
      const pkgId = btn.dataset.pkgId;
      const currentQty = Number.parseInt(btn.dataset.currentQty || "1", 10) || 1;
      if (!pkgId) {
        return;
      }

      try {
        let res;
        if (action === "remove" || (action === "dec" && currentQty <= 1)) {
          res = await this.tebex.removePackageFromBasket(this.basket.ident, pkgId);
        } else if (action === "dec") {
          res = await this.tebex.updatePackageQuantity(this.basket.ident, pkgId, currentQty - 1);
        } else if (action === "inc") {
          res = await this.tebex.updatePackageQuantity(this.basket.ident, pkgId, currentQty + 1);
        }
        if (res?.data) {
          this.basket = res.data;
          this.renderBasketDrawer();
        }
      } catch (err) {
        this.showToast(
          err instanceof Error ? err.message : "Could not update basket quantity.",
          "error",
        );
      }
    });

    // 11. Coupon & Creator Code Forms + Removal Delegation
    this.dom.couponForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const rawCode = (this.dom.couponInput?.value || "").trim();
      if (!rawCode) {
        this.showToast("Enter a coupon code first (try ORBIS10 or LAUNCH20 in Demo Mode).", "error");
        return;
      }
      try {
        const activeBasket = await this.ensureActiveBasket();
        const res = await this.tebex.applyCoupon(activeBasket.ident, rawCode);
        if (res?.data) {
          this.basket = res.data;
        }
        if (this.dom.couponInput) {
          this.dom.couponInput.value = "";
        }
        this.renderBasketDrawer();
        this.showToast(`Coupon "${rawCode.toUpperCase()}" applied to basket.`);
      } catch (err) {
        this.showToast(err instanceof Error ? err.message : "Coupon rejected.", "error");
      }
    });

    this.dom.creatorForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const rawCreator = (this.dom.creatorInput?.value || "").trim();
      if (!rawCreator) {
        this.showToast("Enter a creator code first (try ORBISFORGE in Demo Mode).", "error");
        return;
      }
      try {
        const activeBasket = await this.ensureActiveBasket();
        const res = await this.tebex.applyCreatorCode(activeBasket.ident, rawCreator);
        if (res?.data) {
          this.basket = res.data;
        }
        if (this.dom.creatorInput) {
          this.dom.creatorInput.value = "";
        }
        this.renderBasketDrawer();
        this.showToast(`Supporting creator "${rawCreator.toUpperCase()}".`);
      } catch (err) {
        this.showToast(err instanceof Error ? err.message : "Creator code rejected.", "error");
      }
    });

    this.dom.activeDiscountsList?.addEventListener("click", async (event) => {
      const btn = event.target instanceof Element ? event.target.closest("button") : null;
      if (!btn || !this.basket?.ident) {
        return;
      }
      try {
        if (btn.dataset.removeCoupon) {
          const res = await this.tebex.removeCoupon(this.basket.ident, btn.dataset.removeCoupon);
          if (res?.data) {
            this.basket = res.data;
          }
          this.renderBasketDrawer();
          this.showToast(`Removed coupon "${btn.dataset.removeCoupon}".`);
        } else if (btn.dataset.removeCreator) {
          const res = await this.tebex.removeCreatorCode(this.basket.ident);
          if (res?.data) {
            this.basket = res.data;
          }
          this.renderBasketDrawer();
          this.showToast("Removed creator code.");
        }
      } catch (err) {
        this.showToast(err instanceof Error ? err.message : "Could not remove code.", "error");
      }
    });

    // 12. Launch Official Tebex Checkout Button
    this.dom.checkoutLaunchBtn?.addEventListener("click", () => {
      this.handleLaunchCheckout();
    });
  }
}

function bootstrapOrbisStore() {
  const config = window.ORBIS_STORE_CONFIG || {};
  const app = new OrbisStoreApp(config);
  window.ORBIS_STORE_APP = app;
  app.init();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapOrbisStore, { once: true });
} else {
  bootstrapOrbisStore();
}
