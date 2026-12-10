/**
 * OrbisStore — Official Tebex Headless API v1 Client (`tebex-client.js`)
 *
 * Implements the official Tebex Headless REST specification:
 *   - `GET  https://headless.tebex.io/api/accounts/${token}`
 *   - `GET  https://headless.tebex.io/api/accounts/${token}/categories?includePackages=1`
 *   - `POST https://headless.tebex.io/api/accounts/${token}/baskets`
 *   - `GET  https://headless.tebex.io/api/accounts/${token}/baskets/${ident}`
 *   - `POST https://headless.tebex.io/api/baskets/${ident}/packages`
 *   - `POST https://headless.tebex.io/api/baskets/${ident}/packages/remove`
 *   - `PUT  https://headless.tebex.io/api/baskets/${ident}/packages/${id}`
 *   - `POST https://headless.tebex.io/api/accounts/${token}/baskets/${ident}/coupons`
 *   - `POST https://headless.tebex.io/api/accounts/${token}/baskets/${ident}/creator-codes`
 *   - Official `Tebex.checkout.init({ ident, theme: "dark" })` + `Tebex.checkout.launch()`
 *     with hosted `basket.links.checkout` fallback.
 *
 * Automatically delegates to `DemoCatalogEngine` (`demo-catalog.js`) whenever
 * `tebexPublicToken` is `"DEMO_ORBISFORGE"` or starts with `"DEMO_"`.
 */

import { DemoCatalogEngine, resolvePresetKey } from "./demo-catalog.js";

const REQUEST_TIMEOUT_MS = 10_000;
const VALID_THEMES = new Set(["orbis-runic", "obsidian-modern"]);
const VALID_CURRENCIES = new Set(["USD", "EUR", "GBP", "CAD", "AUD"]);

export class TebexApiError extends Error {
  /**
   * @param {string} message
   * @param {{ status?: number, payload?: unknown, cause?: unknown }} [options]
   */
  constructor(message, options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);
    this.name = "TebexApiError";
    this.status = options.status ?? 0;
    this.payload = options.payload ?? null;
  }
}

/**
 * Parse deep-link URL query parameters (`?theme=obsidian-modern`, `?cart=open`,
 * `?cart=1`, `?inspect=<pkgId>`, `?currency=EUR`, `?player=Notch`) using
 * `URLSearchParams` so QA automation, live previews, and marketing links can
 * jump directly into deterministic UI states.
 *
 * @param {string} [searchString]
 */
export function parseStoreUrlState(
  searchString = typeof window !== "undefined" ? window.location.search : "",
) {
  const params = new URLSearchParams(searchString || "");
  const rawTheme = (params.get("theme") || "").trim().toLowerCase();
  const rawCart = (params.get("cart") || "").trim().toLowerCase();
  const rawInspect = (params.get("inspect") || "").trim();
  const rawCurrency = (params.get("currency") || "").trim().toUpperCase();
  const rawPlayer = (params.get("player") || "").trim();
  const rawCategory = (params.get("category") || "").trim();
  const rawCheckout = (params.get("checkout") || "").trim().toLowerCase();

  const openCart =
    rawCart === "1" ||
    rawCart === "open" ||
    rawCart === "true" ||
    rawCart === "yes" ||
    rawCart === "empty";

  return {
    theme: VALID_THEMES.has(rawTheme) ? rawTheme : null,
    openCart,
    cartSeedAllowed: openCart && rawCart !== "empty",
    inspectPackageId: rawInspect || null,
    currency: VALID_CURRENCIES.has(rawCurrency) ? rawCurrency : null,
    player: /^[A-Za-z0-9_]{3,16}$/.test(rawPlayer) ? rawPlayer : null,
    category: rawCategory || null,
    checkoutStatus:
      rawCheckout === "complete" || rawCheckout === "cancelled" ? rawCheckout : null
  };
}

/**
 * Determine whether a configured Tebex public token activates offline Demo Sandbox mode.
 *
 * @param {string | undefined | null} token
 * @returns {boolean}
 */
export function isDemoToken(token) {
  const cleaned = String(token ?? "").trim();
  if (!cleaned) {
    return true;
  }
  const upper = cleaned.toUpperCase();
  return (
    upper === "DEMO_ORBISFORGE" ||
    upper.startsWith("DEMO_") ||
    upper === "YOUR_TEBEX_PUBLIC_TOKEN" ||
    upper === "REPLACE_WITH_TEBEX_PUBLIC_TOKEN"
  );
}

export class TebexClient {
  /**
   * @param {object} config - `window.ORBIS_STORE_CONFIG`
   * @param {string} [initialPreset]
   */
  constructor(config = {}, initialPreset = "orbis-runic") {
    this.config = config;
    this.token = String(config.tebexPublicToken ?? "DEMO_ORBISFORGE").trim();
    this.baseUrl = String(config.tebexApiBaseUrl ?? "https://headless.tebex.io/api").replace(
      /\/+$/,
      "",
    );
    this.demoMode = isDemoToken(this.token);
    this.preset = resolvePresetKey(initialPreset);
    this.demoEngine = new DemoCatalogEngine(this.preset);
  }

  isDemo() {
    return this.demoMode;
  }

  setPreset(presetId) {
    this.preset = resolvePresetKey(presetId);
    this.demoEngine.setPreset(this.preset);
  }

  /**
   * Perform a JSON HTTP request against Tebex Headless API v1 with timeout protection.
   *
   * @param {string} url
   * @param {RequestInit} [init]
   */
  async requestJson(url, init = {}) {
    const signal =
      typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
        ? AbortSignal.timeout(REQUEST_TIMEOUT_MS)
        : undefined;

    const headers = new Headers(init.headers || {});
    headers.set("Accept", "application/json");
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    let response;
    try {
      response = await fetch(url, {
        ...init,
        headers,
        signal
      });
    } catch (err) {
      if (err instanceof DOMException && (err.name === "TimeoutError" || err.name === "AbortError")) {
        throw new TebexApiError(
          `Tebex Headless API timed out after ${REQUEST_TIMEOUT_MS / 1000}s. Verify your connection and Tebex CORS settings.`,
          { cause: err },
        );
      }
      throw new TebexApiError(
        "Unable to reach Tebex Headless API. Confirm your domain is added to Allowed Origins in Tebex Creator Panel.",
        { cause: err },
      );
    }

    if (response.status === 204) {
      return { data: null };
    }

    let payload = null;
    const text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = { raw: text };
      }
    }

    if (!response.ok) {
      const apiDetail =
        payload?.detail ||
        payload?.message ||
        payload?.error?.message ||
        payload?.title ||
        `Tebex API HTTP ${response.status}`;
      throw new TebexApiError(String(apiDetail), {
        status: response.status,
        payload
      });
    }

    return payload ?? { data: null };
  }

  /**
   * `GET /accounts/${token}`
   */
  async getWebstore() {
    if (this.demoMode) {
      return this.demoEngine.getAccount();
    }
    const tokenEnc = encodeURIComponent(this.token);
    return this.requestJson(`${this.baseUrl}/accounts/${tokenEnc}`);
  }

  /**
   * `GET /accounts/${token}/categories?includePackages=1`
   *
   * @param {boolean} [includePackages=true]
   */
  async getCategories(includePackages = true) {
    if (this.demoMode) {
      return this.demoEngine.getCategories(includePackages);
    }
    const tokenEnc = encodeURIComponent(this.token);
    const flag = includePackages ? "1" : "0";
    return this.requestJson(
      `${this.baseUrl}/accounts/${tokenEnc}/categories?includePackages=${flag}`,
    );
  }

  /**
   * Return community goal, top supporter, and recent payments snapshot.
   * (In Live Mode, falls back cleanly to configured `store.config.js` values since
   * Tebex Headless API v1 scopes donor feeds to server-side keys for buyer privacy.)
   */
  getCommunitySnapshot() {
    if (this.demoMode) {
      return this.demoEngine.getCommunitySnapshot();
    }
    const presetCfg = this.config.presets?.[this.preset] || {};
    const goalCfg = presetCfg.communityGoal || this.config.communityGoal || {};
    return {
      goal: {
        title: goalCfg.title || "Monthly Server Hardware Goal",
        currentUsd: Number(goalCfg.currentAmountUsd) || 0,
        targetUsd: Math.max(1, Number(goalCfg.targetAmountUsd) || 100)
      },
      topDonator: presetCfg.topDonator || null,
      recentPayments: Array.isArray(presetCfg.recentPayments) ? presetCfg.recentPayments : []
    };
  }

  /**
   * `POST /accounts/${token}/baskets`
   *
   * @param {{ username?: string, completeUrl?: string, cancelUrl?: string }} [options]
   */
  async createBasket(options = {}) {
    const username = String(options.username ?? "").trim();
    if (this.demoMode) {
      return this.demoEngine.createBasket(username);
    }

    const originUrl =
      typeof window !== "undefined" && window.location?.href
        ? window.location.href.split("?")[0]
        : "https://localhost/";

    const completeUrl =
      options.completeUrl ||
      this.config.checkout?.completeUrl ||
      `${originUrl}?checkout=complete`;
    const cancelUrl =
      options.cancelUrl ||
      this.config.checkout?.cancelUrl ||
      `${originUrl}?checkout=cancelled`;

    const body = {
      complete_url: completeUrl,
      cancel_url: cancelUrl,
      complete_auto_redirect: Boolean(this.config.checkout?.completeAutoRedirect ?? true)
    };
    if (username) {
      body.username = username;
    }

    const tokenEnc = encodeURIComponent(this.token);
    return this.requestJson(`${this.baseUrl}/accounts/${tokenEnc}/baskets`, {
      method: "POST",
      body: JSON.stringify(body)
    });
  }

  /**
   * `GET /accounts/${token}/baskets/${ident}`
   *
   * @param {string} ident
   */
  async getBasket(ident) {
    if (this.demoMode) {
      return this.demoEngine.getBasket(ident);
    }
    const tokenEnc = encodeURIComponent(this.token);
    const identEnc = encodeURIComponent(ident);
    return this.requestJson(`${this.baseUrl}/accounts/${tokenEnc}/baskets/${identEnc}`);
  }

  /**
   * `GET /accounts/${token}/baskets/${ident}/auth?returnUrl=...`
   * Used when a live Tebex webstore enforces external OAuth (FiveM / Steam / Xbox Live).
   *
   * @param {string} ident
   * @param {string} returnUrl
   */
  async getBasketAuthLinks(ident, returnUrl) {
    if (this.demoMode) {
      return [];
    }
    const tokenEnc = encodeURIComponent(this.token);
    const identEnc = encodeURIComponent(ident);
    const retEnc = encodeURIComponent(returnUrl);
    return this.requestJson(
      `${this.baseUrl}/accounts/${tokenEnc}/baskets/${identEnc}/auth?returnUrl=${retEnc}`,
    );
  }

  /**
   * `POST /baskets/${ident}/packages`
   *
   * @param {string} ident
   * @param {{ packageId: string | number, quantity?: number, targetUsername?: string, variableData?: Record<string, string> }} item
   */
  async addPackageToBasket(ident, item) {
    if (this.demoMode) {
      return this.demoEngine.addPackage(item);
    }
    const identEnc = encodeURIComponent(ident);
    const payload = {
      package_id: item.packageId,
      quantity: Math.max(1, Number(item.quantity) || 1)
    };
    if (item.targetUsername) {
      payload.target_username = String(item.targetUsername).trim();
    }
    if (item.variableData && Object.keys(item.variableData).length > 0) {
      payload.variable_data = item.variableData;
    }

    return this.requestJson(`${this.baseUrl}/baskets/${identEnc}/packages`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }

  /**
   * `POST /baskets/${ident}/packages/remove`
   *
   * @param {string} ident
   * @param {string | number} packageId
   */
  async removePackageFromBasket(ident, packageId) {
    if (this.demoMode) {
      return this.demoEngine.removePackage(packageId);
    }
    const identEnc = encodeURIComponent(ident);
    return this.requestJson(`${this.baseUrl}/baskets/${identEnc}/packages/remove`, {
      method: "POST",
      body: JSON.stringify({ package_id: packageId })
    });
  }

  /**
   * `PUT /baskets/${ident}/packages/${id}`
   *
   * @param {string} ident
   * @param {string | number} packageId
   * @param {number} quantity
   */
  async updatePackageQuantity(ident, packageId, quantity) {
    if (this.demoMode) {
      return this.demoEngine.updateQuantity(packageId, quantity);
    }
    if (Number(quantity) <= 0) {
      return this.removePackageFromBasket(ident, packageId);
    }
    const identEnc = encodeURIComponent(ident);
    const pkgEnc = encodeURIComponent(String(packageId));
    return this.requestJson(`${this.baseUrl}/baskets/${identEnc}/packages/${pkgEnc}`, {
      method: "PUT",
      body: JSON.stringify({ quantity: Math.max(1, Math.trunc(Number(quantity))) })
    });
  }

  /**
   * `POST /accounts/${token}/baskets/${ident}/coupons`
   *
   * @param {string} ident
   * @param {string} couponCode
   */
  async applyCoupon(ident, couponCode) {
    if (this.demoMode) {
      return this.demoEngine.applyCoupon(couponCode);
    }
    const tokenEnc = encodeURIComponent(this.token);
    const identEnc = encodeURIComponent(ident);
    return this.requestJson(`${this.baseUrl}/accounts/${tokenEnc}/baskets/${identEnc}/coupons`, {
      method: "POST",
      body: JSON.stringify({ coupon_code: String(couponCode).trim() })
    });
  }

  /**
   * `DELETE /accounts/${token}/baskets/${ident}/coupons`
   *
   * @param {string} ident
   * @param {string} couponCode
   */
  async removeCoupon(ident, couponCode) {
    if (this.demoMode) {
      return this.demoEngine.removeCoupon(couponCode);
    }
    const tokenEnc = encodeURIComponent(this.token);
    const identEnc = encodeURIComponent(ident);
    await this.requestJson(`${this.baseUrl}/accounts/${tokenEnc}/baskets/${identEnc}/coupons`, {
      method: "DELETE",
      body: JSON.stringify({ coupon_code: String(couponCode).trim() })
    });
    return this.getBasket(ident);
  }

  /**
   * `POST /accounts/${token}/baskets/${ident}/creator-codes`
   *
   * @param {string} ident
   * @param {string} creatorCode
   */
  async applyCreatorCode(ident, creatorCode) {
    if (this.demoMode) {
      return this.demoEngine.applyCreatorCode(creatorCode);
    }
    const tokenEnc = encodeURIComponent(this.token);
    const identEnc = encodeURIComponent(ident);
    return this.requestJson(
      `${this.baseUrl}/accounts/${tokenEnc}/baskets/${identEnc}/creator-codes`,
      {
        method: "POST",
        body: JSON.stringify({ creator_code: String(creatorCode).trim() })
      },
    );
  }

  /**
   * `DELETE /accounts/${token}/baskets/${ident}/creator-codes`
   *
   * @param {string} ident
   */
  async removeCreatorCode(ident) {
    if (this.demoMode) {
      return this.demoEngine.removeCreatorCode();
    }
    const tokenEnc = encodeURIComponent(this.token);
    const identEnc = encodeURIComponent(ident);
    await this.requestJson(
      `${this.baseUrl}/accounts/${tokenEnc}/baskets/${identEnc}/creator-codes`,
      {
        method: "DELETE"
      },
    );
    return this.getBasket(ident);
  }

  /**
   * Seed showcase demo items when `?cart=open` or `?cart=1` is requested in Demo Mode.
   *
   * @param {string} [username]
   */
  seedDemoBasketIfEmpty(username = "") {
    if (!this.demoMode) {
      return null;
    }
    return this.demoEngine.seedShowcaseBasketIfEmpty(username);
  }

  /**
   * Launch official Tebex.js embedded checkout (`Tebex.checkout.init` + `Tebex.checkout.launch`),
   * gracefully falling back to hosted `basket.links.checkout` if Tebex.js is blocked,
   * or completing an interactive sandbox receipt in Demo Mode.
   *
   * @param {object} basketData - `basket.data` object containing `ident` and `links.checkout`
   * @param {{ theme?: string, username?: string, onComplete?: (receipt: object) => void, onClose?: () => void }} [callbacks]
   */
  launchCheckout(basketData, callbacks = {}) {
    if (!basketData || !Array.isArray(basketData.packages) || basketData.packages.length === 0) {
      throw new TebexApiError("Add at least one package to your basket before launching checkout.");
    }

    if (this.demoMode) {
      const receipt = this.demoEngine.completeDemoCheckout(callbacks.username || "");
      callbacks.onComplete?.(receipt);
      return { mode: "demo", receipt };
    }

    const ident = basketData.ident;
    const checkoutTheme = callbacks.theme || this.config.checkout?.theme || "dark";
    const tebexGlobal = typeof window !== "undefined" ? window.Tebex : undefined;

    if (ident && tebexGlobal?.checkout && typeof tebexGlobal.checkout.init === "function") {
      tebexGlobal.checkout.init({
        ident,
        theme: checkoutTheme
      });
      if (typeof tebexGlobal.checkout.on === "function") {
        tebexGlobal.checkout.on("payment:complete", (eventData) => {
          callbacks.onComplete?.(eventData || { ident });
        });
        tebexGlobal.checkout.on("close", () => {
          callbacks.onClose?.();
        });
      }
      tebexGlobal.checkout.launch();
      return { mode: "tebex_js", ident };
    }

    const hostedCheckoutUrl = basketData.links?.checkout;
    if (typeof hostedCheckoutUrl === "string" && hostedCheckoutUrl.startsWith("https://")) {
      window.location.assign(hostedCheckoutUrl);
      return { mode: "hosted_redirect", url: hostedCheckoutUrl };
    }

    throw new TebexApiError(
      "Tebex Checkout script was blocked by a browser extension and no hosted checkout link was returned.",
    );
  }
}
