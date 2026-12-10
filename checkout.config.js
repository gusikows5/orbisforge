/**
 * OrbisForge Official Storefront Checkout Configuration
 * Drop Payhip (https://payhip.com/b/XXXXX) or Gumroad (https://orbisforge.gumroad.com/l/XXXXX)
 * URLs into `directCheckoutUrl` at any time — buttons automatically switch to 1-click checkout.
 */
export const STORE_CONFIG = {
  brandName: "OrbisForge Studio",
  supportEmail: "w121281876@gmail.com",
  githubOrgUrl: "https://github.com/gusikows5",
  products: {
    bundle_4999: {
      id: "bundle_4999",
      badge: "BEST VALUE • SAVE $10.98",
      title: "OrbisForge Complete Hytale Commercial Bundle",
      version: "v1.0.0",
      priceUsd: 49.99,
      compareAtUsd: 60.97,
      liveDemoUrl: "demo-store/",
      directCheckoutUrl: "https://www.creem.io/product/prod_zWZnwrrzSBqhgoY4uh5JL?theme=dark",
      bbbUrl: "https://builtbybit.com/members/orbisforge.572077/",
      bbbId: "#144031 + #144158 + #144202",
      archiveName: "OrbisForge-Complete-Hytale-Commercial-Bundle-v1.0.0.zip",
      archiveSize: "13.5 MB",
      sha256: "0c761b284a17c650f37245f16bbe9d600188abc5bba052b749f8bac1b9e83ca6",
      heroImage: "assets/orbis-bundle-cover-4999.png",
      gallery: [
        "assets/orbis-bundle-cover-4999.png",
        "assets/orbis-bp-cover-1.png",
        "assets/orbis-store-cover-1.png",
        "assets/orbis-turnkey-showcase-1.png"
      ],
      summary: "All 3 production releases pre-wired 1:1: Skyblock & Lifesteal Java 25 Server Setup + OrbisBattlePass Java 25 Plugin + OrbisStore Dual-Mode Tebex Storefront.",
      highlights: [
        "Includes all 3 commercial ZIP releases + 5-Minute Full-Stack Integration Guide",
        "1:1 pre-matched Coinage Orbs, FancyCore 7-tier permissions, crate keys & Tebex webhooks",
        "$0/mo static Cloudflare/GitHub Pages storefront — saves £12.50/mo Tebex Plus fee",
        "100% DRM-free, unobfuscated Java 25 bytecode (class v69.0) & zero generative AI assets"
      ]
    },
    battlepass_1599: {
      id: "battlepass_1599",
      badge: "JAVA 25 PLUGIN • CLASS V69.0",
      title: "OrbisBattlePass | Quests & Season Pass",
      version: "v1.0.0",
      priceUsd: 15.99,
      compareAtUsd: null,
      directCheckoutUrl: "https://www.creem.io/product/prod_6Eayffj369TTiVk8QTr7s8?theme=dark",
      bbbUrl: "https://builtbybit.com/resources/orbisbattlepass-quests-season-pass.144202/",
      bbbId: "BuiltByBit #144202",
      archiveName: "OrbisBattlePass-Hytale-Java25-v1.0.0.zip",
      archiveSize: "13.3 MB",
      sha256: "84344f75b689879f7002f550df0b0b4079dbd235b93990ddc42b2fa68f4501fe",
      heroImage: "assets/orbis-bp-cover-1.png",
      gallery: [
        "assets/orbis-bp-cover-1.png",
        "assets/orbis-bp-showcase-2.png",
        "assets/orbis-bp-showcase-3.png"
      ],
      summary: "Native Hytale Java 25 dual-track 50-tier BattlePass & 36 rotating quests plugin with external SQLite WAL crash-rollback anti-dupe ledger & offline Tebex VIP queue.",
      highlights: [
        "Compiled against com.hypixel.hytale:Server:0.7.7 under OpenJDK 25 (81/81 classes major 69)",
        "External SQLite WAL ledger (synchronous=FULL) blocks 5-minute world crash-rollback dupes",
        "Zero org.slf4j classloader leaks + shaded unrelocated org.sqlite JNI driver",
        "Offline Tebex /bp grantvip queue & automated chargeback /bp revokevip lock"
      ]
    },
    skyblock_1999: {
      id: "skyblock_1999",
      badge: "TURNKEY SERVER SETUP",
      title: "OrbisForge Skyblock & Lifesteal Setup",
      version: "v1.0.0",
      priceUsd: 19.99,
      compareAtUsd: null,
      directCheckoutUrl: "https://www.creem.io/product/prod_2oGKqvxJjiWRe0r2oF2qNn?theme=dark",
      bbbUrl: "https://builtbybit.com/resources/orbisforge-skyblock-lifesteal-setup.144031/",
      bbbId: "BuiltByBit #144031",
      archiveName: "OrbisForge-Hytale-Skyblock-Lifesteal-Setup-v1.0.0.zip",
      archiveSize: "88.9 KB",
      sha256: "c16afb1b1f67eb32214767d2711def33f594759d486f4e812cc361cc7ea1165d",
      heroImage: "assets/orbis-turnkey-showcase-1.png",
      gallery: [
        "assets/orbis-turnkey-showcase-1.png",
        "assets/orbis-turnkey-showcase-2.png"
      ],
      summary: "Zero-paid-dependencies 3-world Hytale Java 25 turnkey server setup (Hub, Skyblock Islands, Lifesteal Arena) with exploit-audited shop economy & patch-day AOT guard.",
      highlights: [
        "3 pre-configured worlds + 7-tier FancyCore permissions (Wanderer -> Orbis Legend + Staff)",
        "Mathematically audited Coinage Orbs shop catalog (0 sell > buy infinite-money loops)",
        "3 balanced crate tiers (Vote, Island Challenge, Lifesteal Supply) — strict non-P2W",
        "100% clean redistribution: official dependency fetcher + Pre-Flight CLI included"
      ]
    },
    orbisstore_2499: {
      id: "orbisstore_2499",
      badge: "TEBEX STOREFRONT • DUAL MODE",
      title: "OrbisStore | Headless SPA & Twig Tebex Theme",
      version: "v1.0.0",
      priceUsd: 24.99,
      compareAtUsd: null,
      liveDemoUrl: "demo-store/",
      directCheckoutUrl: "https://www.creem.io/product/prod_1kA9Rd4X5w3YjzG2ujW6ur?theme=dark",
      bbbUrl: "https://builtbybit.com/resources/orbisstore-headless-twig-tebex-theme.144158/",
      bbbId: "BuiltByBit #144158",
      archiveName: "OrbisStore-Tebex-Headless-Twig-Dual-v1.0.0.zip",
      archiveSize: "107.2 KB",
      sha256: "ee9d6630c0bbe3ae7f64874165dff4415a06f5ef00780311d746830b6822be87",
      heroImage: "assets/orbis-store-cover-1.png",
      gallery: [
        "assets/orbis-store-cover-1.png",
        "assets/orbis-store-showcase-2.png",
        "assets/orbis-store-showcase-3.png"
      ],
      summary: "Dual-mode Tebex storefront: deploy Mode A Static Headless SPA free on Cloudflare Pages (no £12.50/mo Tebex Plus needed) or install Mode B 17-file Hosted Twig theme.",
      highlights: [
        "Mode A Zero-VPS Static SPA with native Tebex.js in-page modal checkout & zero npm build",
        "Mode B complete 17-file Tebex Plus Twig template suite with 2 instant visual presets",
        "Hardened DOMParser XSS allowlist sanitizer for external Tebex package HTML",
        "Includes 1-command Python preflight validator & Cloudflare Pages bundle packager"
      ]
    }
  },
  freeHooks: [
    {
      title: "Hytale Pre-Flight & Safe-Update Checker",
      tag: "OPEN-SOURCE MIT CLI • PYTHON STDLIB",
      repoUrl: "https://github.com/gusikows5/hytale-preflight-checker",
      releaseUrl: "https://github.com/gusikows5/hytale-preflight-checker/releases/tag/v1.0.0",
      image: "assets/hytale-preflight-showcase.png",
      summary: "7 automated pre-boot checks for Java 25 + stale HytaleServer.aot detection, Assets.zip EOCD corruption guard, UDP 5520 probe, secret-scrubbed patch backups, and shop exploit auditing."
    },
    {
      title: "Hytale Java 25 SQLite WAL & Tebex Plugin Starter",
      tag: "OPEN-SOURCE MIT SDK • GRADLE 9 + JDK 25",
      repoUrl: "https://github.com/gusikows5/hytale-java25-sqlite-starter",
      releaseUrl: "https://github.com/gusikows5/hytale-java25-sqlite-starter/releases/tag/v1.0.0",
      image: "assets/orbis-bp-showcase-2.png",
      summary: "Production Gradle 9.2 + Java 25 (class v69.0) ShadowJar blueprint solving org.sqlite native JNI loading without org.slf4j HytaleServer logger crashes, plus a zero-dep Tebex JSON validator CLI."
    }
  ]
};
