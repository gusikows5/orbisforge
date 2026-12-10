import { STORE_CONFIG } from "./checkout.config.js";

const usdFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

function installDialogLightDismissFallback(dialog) {
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (isDialogContent) return;
      dialog.close();
    });
  }
}

function buildDirectInvoiceMailto(product) {
  const subject = `[OrbisForge Instant License] ${product.title} (${usdFmt.format(product.priceUsd)})`;
  const body = [
    `Hello OrbisForge Studio,`,
    ``,
    `I would like to purchase an instant direct download license for:`,
    `- Product: ${product.title} (${product.version})`,
    `- Price: ${usdFmt.format(product.priceUsd)} USD`,
    `- Release Archive: ${product.archiveName} (SHA-256: ${product.sha256.slice(0, 16)}...)`,
    `- Preferred Checkout Method (Stripe / PayPal / Corporate Invoice): `,
    ``,
    `Please send the instant payment link & verified download archive.`,
  ].join("\n");
  return `mailto:${STORE_CONFIG.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function openProductModal(productId, initialSlideIndex = 0) {
  const product = STORE_CONFIG.products[productId];
  if (!product) return;

  const dialog = document.getElementById("productDialog");
  const badgeEl = document.getElementById("dialogBadge");
  const titleEl = document.getElementById("dialogTitle");
  const imgEl = document.getElementById("dialogImage");
  const thumbsEl = document.getElementById("dialogThumbs");
  const summaryEl = document.getElementById("dialogSummary");
  const archiveEl = document.getElementById("dialogArchiveMeta");
  const actionsEl = document.getElementById("dialogCheckoutActions");

  badgeEl.textContent = `${product.badge} • ${usdFmt.format(product.priceUsd)} USD`;
  titleEl.textContent = `${product.title} (${product.version})`;
  summaryEl.textContent = product.summary;
  archiveEl.textContent = `Deliverable: ${product.archiveName} (${product.archiveSize}) • SHA-256: ${product.sha256.slice(0, 24)}…`;

  const renderSlide = (idx) => {
    const src = product.gallery[idx] || product.heroImage;
    imgEl.src = src;
    imgEl.alt = `${product.title} preview ${idx + 1}`;
    thumbsEl.replaceChildren(
      ...product.gallery.map((g, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "thumb-btn";
        btn.textContent = `Preview ${i + 1}`;
        btn.setAttribute("aria-current", i === idx ? "true" : "false");
        btn.addEventListener("click", () => renderSlide(i));
        return btn;
      })
    );
  };
  renderSlide(initialSlideIndex);

  const buttons = [];
  if (product.directCheckoutUrl) {
    const buyDirect = document.createElement("a");
    buyDirect.className = "btn btn-emerald";
    buyDirect.href = product.directCheckoutUrl;
    buyDirect.target = "_blank";
    buyDirect.rel = "noopener";
    buyDirect.textContent = `Instant Checkout (${usdFmt.format(product.priceUsd)})`;
    buttons.push(buyDirect);
  }

  if (product.liveDemoUrl) {
    const demoLink = document.createElement("a");
    demoLink.className = "btn btn-primary";
    demoLink.href = product.liveDemoUrl;
    demoLink.textContent = "Launch Live Store Demo ↗";
    buttons.push(demoLink);
  }

  const instantInvoice = document.createElement("a");
  instantInvoice.className = product.directCheckoutUrl ? "btn btn-secondary" : "btn btn-emerald";
  instantInvoice.href = buildDirectInvoiceMailto(product);
  instantInvoice.textContent = product.directCheckoutUrl
    ? "Direct Invoice / Support"
    : `Request Instant Stripe/PayPal Checkout (${usdFmt.format(product.priceUsd)})`;
  buttons.push(instantInvoice);

  const bbbLink = document.createElement("a");
  bbbLink.className = "btn btn-secondary";
  bbbLink.href = product.bbbUrl;
  bbbLink.target = "_blank";
  bbbLink.rel = "noopener";
  bbbLink.textContent = `View on BuiltByBit (${product.bbbId})`;
  buttons.push(bbbLink);

  const copyShaBtn = document.createElement("button");
  copyShaBtn.type = "button";
  copyShaBtn.className = "btn btn-secondary";
  copyShaBtn.textContent = "Copy SHA-256";
  copyShaBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(product.sha256);
      copyShaBtn.textContent = "Copied SHA-256!";
      setTimeout(() => {
        copyShaBtn.textContent = "Copy SHA-256";
      }, 1800);
    } catch {
      copyShaBtn.textContent = product.sha256.slice(0, 16) + "…";
    }
  });
  buttons.push(copyShaBtn);

  actionsEl.replaceChildren(...buttons);
  dialog.showModal();
}

function initStorefront() {
  const dialog = document.getElementById("productDialog");
  installDialogLightDismissFallback(dialog);

  document.querySelectorAll("[data-open-product]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const pid = el.getAttribute("data-open-product");
      openProductModal(pid, 0);
    });
  });

  // Support deep links like #buy-battlepass_1599 or #buy-bundle_4999 from GitHub / CurseForge READMEs
  const hash = window.location.hash.replace(/^#/, "");
  if (hash.startsWith("buy-")) {
    const pid = hash.slice(4);
    if (STORE_CONFIG.products[pid]) {
      openProductModal(pid, 0);
    }
  }
}

document.addEventListener("DOMContentLoaded", initStorefront);
