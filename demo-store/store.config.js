/* ==========================================================================
 * OrbisStore v1.0.0 — Single-File Storefront Configuration (Mode A Headless)
 * ==========================================================================
 * QUICK START FOR SERVER OWNERS (5 MINUTES, ZERO MONTHLY FEES):
 *   1. Open https://creator.tebex.io -> Integrations -> Headless API
 *   2. Copy your "Public Token" (safe for client-side browsers; NEVER paste
 *      your Private/Secret Key here!) and replace "DEMO_ORBISFORGE" below.
 *   3. Set `defaultTheme` to "orbis-runic" (Hytale / Fantasy RPG) or
 *      "obsidian-modern" (Minecraft SMP / Rust / Multi-Game Network).
 *   4. Update `server.ip` and `discord.inviteUrl` with your network details.
 *   5. Validate locally: `python3 tools/preflight_store.py check`
 *   6. Deploy `headless_spa/` for FREE on Cloudflare Pages, Netlify, or
 *      GitHub Pages — saving £12.50/month (~$180/year) on Tebex Plus!
 * ========================================================================== */

(function registerOrbisStoreConfig(root) {
  "use strict";

  const ORBIS_STORE_CONFIG = {
    storeVersion: "1.0.0",

    /* ----------------------------------------------------------------------
     * 1. TEBEX HEADLESS API CONNECTION
     * Keep "DEMO_ORBISFORGE" (or any "DEMO_*" string) to run the interactive
     * offline sandbox catalog with working coupons (ORBIS10, LAUNCH20) and
     * creator code (ORBISFORGE). Entering a real Tebex Public Webstore Token
     * automatically switches the storefront to live https://headless.tebex.io/api
     * ---------------------------------------------------------------------- */
    tebexPublicToken: "DEMO_ORBISFORGE",
    tebexApiBaseUrl: "https://headless.tebex.io/api",

    /* ----------------------------------------------------------------------
     * 2. THEME PRESET & CURRENCY DISPLAY
     * Available presets:
     *   - "orbis-runic"     (Forged Gold & Aether Cyan on Deep Orbis Slate)
     *   - "obsidian-modern" (Tactical Emerald & Amber on Matte Carbon Zinc)
     * ---------------------------------------------------------------------- */
    defaultTheme: "orbis-runic",
    allowThemeSwitcher: true,
    defaultCurrency: "USD",

    currencies: {
      USD: { code: "USD", symbol: "$", rateFromUsd: 1.0, label: "USD ($)" },
      EUR: { code: "EUR", symbol: "€", rateFromUsd: 0.92, label: "EUR (€)" },
      GBP: { code: "GBP", symbol: "£", rateFromUsd: 0.79, label: "GBP (£)" },
      CAD: { code: "CAD", symbol: "CA$", rateFromUsd: 1.38, label: "CAD ($)" },
      AUD: { code: "AUD", symbol: "A$", rateFromUsd: 1.54, label: "AUD ($)" }
    },

    /* ----------------------------------------------------------------------
     * 3. TEBEX.JS EMBEDDED CHECKOUT & PLAYER USERNAME VALIDATION
     * ---------------------------------------------------------------------- */
    checkout: {
      theme: "dark",
      completeUrl: "",
      cancelUrl: "",
      completeAutoRedirect: true,
      usernameRegex: "^[A-Za-z0-9_]{3,16}$",
      usernamePlaceholder: "Enter exact in-game username",
      usernameHint: "3-16 characters (letters, numbers, underscores). Case-accurate for offline command delivery."
    },

    /* ----------------------------------------------------------------------
     * 4. DEFAULT SERVER STATUS & DISCORD COMMUNITY WIDGETS
     * queryMode options:
     *   - "simulated"   : Uses `fallbackOnlinePlayers` (ideal for Hytale UDP 5520 or static hosts)
     *   - "mcsrvstat"   : Queries `https://api.mcsrvstat.us/3/<server.ip>` for live Minecraft counts
     *   - "custom_json" : Queries `queryEndpoint` expecting `{ "online": 184, "max": 250 }`
     * ---------------------------------------------------------------------- */
    server: {
      ip: "play.orbisnetwork.gg:5520",
      platform: "Hytale Dedicated (QUIC/UDP 5520)",
      queryMode: "simulated",
      queryEndpoint: "",
      fallbackOnlinePlayers: 184,
      maxPlayers: 250
    },

    discord: {
      inviteUrl: "https://discord.gg/orbisforge",
      guildId: "",
      fallbackOnlineCount: 642
    },

    communityGoal: {
      enabled: true,
      title: "Monthly Bare-Metal Node & Anycast DDoS Shield",
      currentAmountUsd: 385.0,
      targetAmountUsd: 500.0
    },

    /* ----------------------------------------------------------------------
     * 5. HAND-AUTHORED GEOMETRIC SVG EMBLEM PATHS (100% NON-AI VECTOR ART)
     * ---------------------------------------------------------------------- */
    badgeIcons: {
      orbisCrest: "./assets/badges/orbis-crest.svg",
      obsidianCrest: "./assets/badges/obsidian-crest.svg",
      vip: "./assets/badges/vip.svg",
      mvp: "./assets/badges/mvp.svg",
      legend: "./assets/badges/legend.svg",
      crateKey: "./assets/badges/crate-key.svg",
      booster: "./assets/badges/booster.svg",
      tebexShield: "./assets/badges/tebex-shield.svg"
    },

    /* ----------------------------------------------------------------------
     * 6. DUAL STOREFRONT PRESETS & 7-TIER RANK COMPARISON MATRICES
     * `orbis-runic` aligns 1:1 with OrbisForge Hytale Skyblock & Lifesteal
     * (`permissions.json` & `tebex_packages_blueprint.json`).
     * ---------------------------------------------------------------------- */
    presets: {
      "orbis-runic": {
        id: "orbis-runic",
        toggleLabel: "Preset: Orbis Runic",
        brandName: "OrbisForge Store",
        crestIcon: "./assets/badges/orbis-crest.svg",
        heroBadge: "HYTALE EARLY ACCESS • SKYBLOCK & LIFESTEAL SEASON I",
        heroTitle: "Forge Your Skyblock Realm & Lifesteal Legacy",
        heroSubtitle: "100% Fair-Play Non-P2W Server Monetization. Instant in-game command delivery for Cumulative Lifetime Ranks, Tactical Supply Keys, and Server-Wide 1.5x Boosters.",
        featuredPackageId: "rank_legend_lifetime",
        server: {
          ip: "play.orbisnetwork.gg:5520",
          fallbackOnlinePlayers: 184,
          maxPlayers: 250
        },
        discord: {
          inviteUrl: "https://discord.gg/orbisforge",
          fallbackOnlineCount: 642
        },
        communityGoal: {
          title: "Monthly Bare-Metal Node & Anycast DDoS Shield",
          currentAmountUsd: 385.0,
          targetAmountUsd: 500.0
        },
        rankMatrix: {
          enabled: true,
          heading: "7-Tier Server Rank & Permission Hierarchy",
          subheading: "Aligned 1:1 with FancyCore permissions.json. Paid ranks support cumulative Tebex upgrades — pay only the price difference when ascending tiers.",
          tiers: [
            {
              id: "default",
              name: "Wanderer",
              prefixTag: "[Wanderer]",
              weight: 10,
              priceUsd: 0,
              priceLabel: "Free Join",
              packageId: null,
              highlighted: false,
              tierType: "free"
            },
            {
              id: "member",
              name: "Member",
              prefixTag: "[Member]",
              weight: 50,
              priceUsd: 0,
              priceLabel: "3h Playtime",
              packageId: null,
              highlighted: false,
              tierType: "earned"
            },
            {
              id: "vip",
              name: "VIP",
              prefixTag: "[VIP]",
              weight: 100,
              priceUsd: 4.99,
              priceLabel: "$4.99",
              packageId: "rank_vip_lifetime",
              highlighted: false,
              tierType: "store"
            },
            {
              id: "mvp",
              name: "MVP",
              prefixTag: "[MVP]",
              weight: 250,
              priceUsd: 9.99,
              priceLabel: "$9.99",
              packageId: "rank_mvp_lifetime",
              highlighted: false,
              tierType: "store"
            },
            {
              id: "legend",
              name: "Legend",
              prefixTag: "[Legend]",
              weight: 500,
              priceUsd: 19.99,
              priceLabel: "$19.99",
              packageId: "rank_legend_lifetime",
              highlighted: true,
              tierType: "store"
            },
            {
              id: "moderator",
              name: "Moderator",
              prefixTag: "[Mod]",
              weight: 750,
              priceUsd: null,
              priceLabel: "Staff Apply",
              packageId: null,
              highlighted: false,
              tierType: "staff"
            },
            {
              id: "admin",
              name: "Admin",
              prefixTag: "[Admin]",
              weight: 1000,
              priceUsd: null,
              priceLabel: "Console Only",
              packageId: null,
              highlighted: false,
              tierType: "staff"
            }
          ],
          rows: [
            {
              feature: "Homes",
              values: ["1 Home", "2 Homes", "4 Homes", "6 Homes", "10 Homes", "15 Homes", "50 Homes"]
            },
            {
              feature: "Auction Slots",
              values: ["2 Listings", "4 Listings", "6 Listings", "10 Listings", "15 Listings", "15 Listings", "50 Listings"]
            },
            {
              feature: "Island Border",
              values: ["2 Co-op • 100x100", "3 Co-op • 150x150", "4 Co-op • 225x225", "5 Co-op • 300x300", "6 Co-op • 400x400", "6 Co-op + Audit", "12 Co-op • Root"]
            },
            {
              feature: "Kit Cooldown",
              values: ["Starter (24h)", "Member (24h)", "Thorium VIP (24h)", "Cobalt MVP (36h)", "Adamantite (48h)", "Staff Duty", "Operator"]
            },
            {
              feature: "Non-Combat Perks",
              values: ["Spawn & /tpa", "Island Lock & Biome", "Island Fly & /workbench", "/enderchest & /sellall hand", "/sellall inv, /repair & /nick", "Readonly Invsee & Vanish", "Full World Guard"]
            },
            {
              feature: "Priority Queue",
              values: ["Standard (3s TP)", "Standard (3s TP)", "Reserved Slot (2s TP)", "High Priority (2s TP)", "Instant Queue (1s TP)", "Bypass (0s TP)", "Root Console (0s)"]
            }
          ]
        }
      },

      "obsidian-modern": {
        id: "obsidian-modern",
        toggleLabel: "Preset: Obsidian Modern",
        brandName: "ObsidianSMP Network",
        crestIcon: "./assets/badges/obsidian-crest.svg",
        heroBadge: "MINECRAFT 1.21.4 JAVA & BEDROCK • SEASON IV",
        heroTitle: "Command the Economy, Guild Claims & Raid Vaults",
        heroSubtitle: "Dedicated Ryzen 9950X Multi-Realm Network. Cumulative lifetime rank upgrades, seasonal vault keys, and global 2.0x XP multipliers delivered in under 10 seconds.",
        featuredPackageId: "smp_rank_obsidian",
        server: {
          ip: "play.obsidiansmp.net",
          fallbackOnlinePlayers: 412,
          maxPlayers: 500
        },
        discord: {
          inviteUrl: "https://discord.gg/obsidiansmp",
          fallbackOnlineCount: 1890
        },
        communityGoal: {
          title: "Season IV Multi-Region Proxy & NVMe Cluster",
          currentAmountUsd: 640.0,
          targetAmountUsd: 800.0
        },
        rankMatrix: {
          enabled: true,
          heading: "7-Tier Network Rank & Claim Matrix",
          subheading: "Transparent EULA-friendly perks across Survival SMP, Economy, and Guild Realms with automatic cumulative upgrade pricing.",
          tiers: [
            {
              id: "nomad",
              name: "Nomad",
              prefixTag: "[Nomad]",
              weight: 10,
              priceUsd: 0,
              priceLabel: "Free Join",
              packageId: null,
              highlighted: false,
              tierType: "free"
            },
            {
              id: "settler",
              name: "Settler",
              prefixTag: "[Settler]",
              weight: 50,
              priceUsd: 0,
              priceLabel: "Discord Link",
              packageId: null,
              highlighted: false,
              tierType: "earned"
            },
            {
              id: "knight",
              name: "Knight",
              prefixTag: "[Knight]",
              weight: 100,
              priceUsd: 5.99,
              priceLabel: "$5.99",
              packageId: "smp_rank_knight",
              highlighted: false,
              tierType: "store"
            },
            {
              id: "paladin",
              name: "Paladin",
              prefixTag: "[Paladin]",
              weight: 250,
              priceUsd: 12.99,
              priceLabel: "$12.99",
              packageId: "smp_rank_paladin",
              highlighted: false,
              tierType: "store"
            },
            {
              id: "obsidian",
              name: "Obsidian",
              prefixTag: "[Obsidian]",
              weight: 500,
              priceUsd: 24.99,
              priceLabel: "$24.99",
              packageId: "smp_rank_obsidian",
              highlighted: true,
              tierType: "store"
            },
            {
              id: "helper",
              name: "Helper",
              prefixTag: "[Helper]",
              weight: 750,
              priceUsd: null,
              priceLabel: "Staff Apply",
              packageId: null,
              highlighted: false,
              tierType: "staff"
            },
            {
              id: "warden",
              name: "Warden",
              prefixTag: "[Warden]",
              weight: 1000,
              priceUsd: null,
              priceLabel: "Network Root",
              packageId: null,
              highlighted: false,
              tierType: "staff"
            }
          ],
          rows: [
            {
              feature: "Homes",
              values: ["2 Homes", "3 Homes", "5 Homes", "8 Homes", "16 Homes", "20 Homes", "Unlimited"]
            },
            {
              feature: "Auction Slots",
              values: ["2 Slots", "4 Slots", "7 Slots", "12 Slots", "20 Slots", "20 Slots", "50 Slots"]
            },
            {
              feature: "Island Border",
              values: ["4 Chunks", "8 Chunks", "16 Chunks", "32 Chunks", "64 Chunks", "Staff Inspect", "Global Override"]
            },
            {
              feature: "Kit Cooldown",
              values: ["Nomad (24h)", "Settler (24h)", "Knight (24h)", "Paladin (24h)", "Obsidian (24h)", "Moderation", "Root Operator"]
            },
            {
              feature: "Vaults & Utilities",
              values: ["1 Vault", "2 Vaults", "3 Vaults & /workbench", "5 Vaults & /enderchest", "8 Vaults, Claim Fly & /sellall", "CoreProtect Inspect", "Full Proxy Control"]
            },
            {
              feature: "Priority Queue",
              values: ["Standard", "Standard", "Priority Tier 1", "Priority Tier 2", "Instant Bypass", "Staff Bypass", "Root Console"]
            }
          ]
        }
      }
    }
  };

  root.ORBIS_STORE_CONFIG = ORBIS_STORE_CONFIG;
})(typeof globalThis !== "undefined" ? globalThis : window);
