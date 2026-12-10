/**
 * OrbisStore — Interactive Dual-Preset Sandbox Catalog (`demo-catalog.js`)
 *
 * Emulates official Tebex Headless API v1 responses when `tebexPublicToken`
 * is set to `"DEMO_ORBISFORGE"` (or any `"DEMO_*"` placeholder).
 *
 * Presets:
 *   1. `orbis-runic`     — Hytale Skyblock & Lifesteal (1:1 with OrbisForge #144031)
 *   2. `obsidian-modern` — Minecraft 1.21.4 / Multi-Game SMP Network
 *
 * Supported Demo Promo Codes:
 *   - Coupons       : `ORBIS10` (10% off), `LAUNCH20` (20% off)
 *   - Creator Codes : `ORBISFORGE` (5% creator revenue share), `OBSIDIAN`
 */

const DEMO_COUPONS = {
  ORBIS10: {
    code: "ORBIS10",
    percentOff: 10,
    label: "10% Storewide Welcome Discount"
  },
  LAUNCH20: {
    code: "LAUNCH20",
    percentOff: 20,
    label: "20% Season Launch Special"
  }
};

const DEMO_CREATOR_CODES = new Set(["ORBISFORGE", "OBSIDIAN", "HYTALE"]);

const PRESET_CATALOGS = {
  "orbis-runic": {
    account: {
      id: 144031,
      domain: "store.orbisnetwork.gg",
      name: "OrbisForge Store",
      currency: "USD",
      online_mode: true,
      game_type: "Hytale",
      logotype: "./assets/badges/orbis-crest.svg"
    },
    community: {
      goal: {
        title: "Monthly Bare-Metal Node & Anycast DDoS Shield",
        currentUsd: 385.0,
        targetUsd: 500.0
      },
      topDonator: {
        username: "KaelenVanguard",
        amountUsd: 44.97,
        summary: "Legend Rank + 2x Global Island Boosters",
        badgeIcon: "./assets/badges/legend.svg"
      },
      recentPayments: [
        {
          username: "KaelenVanguard",
          packageName: "Legend Rank [Lifetime]",
          amountUsd: 19.99,
          timeAgo: "4m ago",
          badgeIcon: "./assets/badges/legend.svg"
        },
        {
          username: "LyraSkywright",
          packageName: "Global 1.5x Island Booster",
          amountUsd: 5.99,
          timeAgo: "14m ago",
          badgeIcon: "./assets/badges/booster.svg"
        },
        {
          username: "ThaneIronhelm",
          packageName: "12x Sovereign Key Bundle",
          amountUsd: 9.99,
          timeAgo: "29m ago",
          badgeIcon: "./assets/badges/crate-key.svg"
        },
        {
          username: "AetherNomad",
          packageName: "MVP Rank [Lifetime]",
          amountUsd: 9.99,
          timeAgo: "47m ago",
          badgeIcon: "./assets/badges/mvp.svg"
        },
        {
          username: "SylvaRunecaster",
          packageName: "VIP Rank [Lifetime]",
          amountUsd: 4.99,
          timeAgo: "1h ago",
          badgeIcon: "./assets/badges/vip.svg"
        }
      ]
    },
    showcaseSeed: {
      packages: [
        { packageId: "rank_mvp_lifetime", quantity: 1 },
        { packageId: "keys_lifesteal_supply_3x", quantity: 1 }
      ],
      coupon: "ORBIS10",
      creatorCode: "ORBISFORGE"
    },
    categories: [
      {
        id: "cat_ranks",
        name: "Lifetime Ranks",
        slug: "ranks",
        order: 1,
        cumulative_upgrades: true,
        description: "Cumulative rank upgrades — Tebex automatically deducts your current rank value when ascending from Member -> VIP -> MVP -> Legend.",
        packages: [
          {
            id: "rank_vip_lifetime",
            name: "VIP Rank [Lifetime]",
            badge: "TIER I • CUMULATIVE",
            billingTag: "Lifetime",
            image: "./assets/badges/vip.svg",
            type: "single",
            base_price: 4.99,
            sales_tax: 0,
            total_price: 4.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: true,
            disable_gifting: false,
            featured: false,
            summary: "Unlock non-combat Skyblock island flight, portable /workbench, reserved server slot, and 2,500 Orbs stipend.",
            highlights: [
              "[VIP] Forged Gold prefix & reserved full-server slot",
              "4 Set Homes, 4 Co-op Island Slots, 6 Auction Listings",
              "Non-combat Island Flight & portable /workbench",
              "/kit vip (24h Thorium expedition kit + Vote Key)"
            ],
            description: `
              <p><strong>VIP Rank</strong> ascends your account above earned <code>[Member]</code> status with permanent quality-of-life utilities across Orbis Skyblock and Lifesteal realms.</p>
              <ul>
                <li><strong>Chat &amp; Queue:</strong> <code>[VIP]</code> gold prefix and priority reserved join slot when realms hit cap.</li>
                <li><strong>Realm Limits:</strong> 4 set homes, 4 co-op Skyblock island members (225x225 border), and 6 simultaneous Coinage Auction House listings.</li>
                <li><strong>Fair-Play Utilities:</strong> Own-island non-combat flight (auto-disabled during combat tags) and portable <code>/workbench</code>.</li>
                <li><strong>Kit &amp; Stipend:</strong> Access to <code>/kit vip</code> (24h cooldown, Thorium expedition gear) plus a one-time <strong>2,500 Orbs</strong> welcome grant and 2x Vote Crate Keys.</li>
              </ul>
              <p><em>Cumulative Upgrade Guarantee:</em> Pays $4.99 toward future MVP ($5.00 difference) or Legend ($15.00 difference) upgrades.</p>
            `
          },
          {
            id: "rank_mvp_lifetime",
            name: "MVP Rank [Lifetime]",
            badge: "TIER II • MOST UPGRADED",
            billingTag: "Lifetime",
            image: "./assets/badges/mvp.svg",
            type: "single",
            base_price: 9.99,
            sales_tax: 0,
            total_price: 9.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: true,
            disable_gifting: false,
            featured: false,
            summary: "Ascend with Aether Cyan status, 6 homes, 10 auction slots, portable /enderchest, /sellall hand, and Cobalt kit.",
            highlights: [
              "[MVP] Aether Cyan prefix + all VIP perks inherited",
              "6 Set Homes, 5 Co-op Island Slots, 10 Auction Listings",
              "Portable /enderchest (non-combat) & /sellall hand",
              "/kit mvp (36h Cobalt vanguard kit + 6,000 Orbs)"
            ],
            description: `
              <p><strong>MVP Rank</strong> expands your economy throughput and storage mobility while inheriting every perk from <code>[Member]</code> and <code>[VIP]</code>.</p>
              <ul>
                <li><strong>Identity:</strong> <code>[MVP]</code> Aether Cyan prefix, extended chat color codes, and Aether particle trail.</li>
                <li><strong>Expanded Quotas:</strong> 6 set homes, 5 co-op Skyblock island members (300x300 border), and 10 Coinage Auction House slots.</li>
                <li><strong>Economy Mobility:</strong> Non-combat portable <code>/enderchest</code>, instant <code>/sellall hand</code>, and client-side <code>/ptime</code> &amp; <code>/pweather</code>.</li>
                <li><strong>Kit &amp; Stipend:</strong> <code>/kit mvp</code> (36h cooldown, Cobalt vanguard gear + 2x Island Challenge Keys) and a one-time <strong>6,000 Orbs</strong> stipend.</li>
              </ul>
              <p><em>Cumulative Upgrade:</em> Only <strong>$5.00 USD</strong> when upgrading from an existing VIP account.</p>
            `
          },
          {
            id: "rank_legend_lifetime",
            name: "Legend Rank [Lifetime]",
            badge: "SOVEREIGN TIER • SAVE 20%",
            billingTag: "Lifetime",
            image: "./assets/badges/legend.svg",
            type: "single",
            base_price: 19.99,
            sales_tax: 0,
            total_price: 19.99,
            original_price: 24.99,
            discount: 5.0,
            currency: "USD",
            disable_quantity: true,
            disable_gifting: false,
            featured: true,
            summary: "Our flagship non-P2W sovereign rank: 10 homes, 400x400 island border, 15 auction slots, /sellall inventory, 12h /repair, and 15,000 Orbs.",
            highlights: [
              "[Legend] Sovereign prefix, custom /nick & Prisma trail",
              "10 Set Homes, 6 Co-op Island Slots (400x400), 15 Auctions",
              "Full /sellall inventory, 12h non-combat /repair & /feed",
              "/kit legend (Adamantite fair-play cap) + 15,000 Orbs"
            ],
            description: `
              <p><strong>Legend Rank</strong> is the pinnacle supporter tier on OrbisForge — engineered for high-volume Skyblock architects and Lifesteal tacticians without violating competitive PvP balance.</p>
              <ul>
                <li><strong>Sovereign Prestige:</strong> <code>[Legend]</code> gold-embossed prefix, custom <code>/nick</code>, Prisma particle aura, and toggleable realm join announcement.</li>
                <li><strong>Maximum Player Quotas:</strong> 10 set homes, 6 co-op island members (400x400 sovereign border), 15 Auction House slots, and 1-second teleport warmup.</li>
                <li><strong>Command Suite:</strong> Full-backpack <code>/sellall inventory</code>, <code>/repair</code> (12h non-combat cooldown), and <code>/feed</code> (10m non-combat cooldown).</li>
                <li><strong>Strict Non-P2W Fair Play:</strong> <code>/kit legend</code> grants Adamantite gear — strictly capped below endgame Mithril, Onyxium, and Prisma tiers, which must be earned in-game. Includes <strong>15,000 Orbs</strong>, 3x Challenge Keys, and 1x Lifesteal Supply Key.</li>
              </ul>
              <p><em>Cumulative Upgrade:</em> Only <strong>$10.00 USD</strong> when upgrading from MVP.</p>
            `
          }
        ]
      },
      {
        id: "cat_crate_keys",
        name: "Crate & Supply Keys",
        slug: "crate-keys",
        order: 2,
        cumulative_upgrades: false,
        description: "Instant in-game crate key bundles with transparent loot tables and zero raw Lifesteal Heart Container sales.",
        packages: [
          {
            id: "keys_vote_bundle_5x",
            name: "5x Orbis Vote & Starter Keys",
            badge: "STARTER PACK",
            billingTag: "Instant Key",
            image: "./assets/badges/crate-key.svg",
            type: "single",
            base_price: 2.49,
            sales_tax: 0,
            total_price: 2.49,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "5x Vote Crate Keys redeemable at /warp crates for Skyblock building blocks, seeds, and Orbs pouches.",
            highlights: [
              "5x Orbis Vote Crate Keys delivered in-game",
              "Builder block bundles, farm saplings & Orbs notes",
              "100% EULA & fair-play balanced drop table"
            ],
            description: `
              <p>Jumpstart a fresh Skyblock co-op island with <strong>5x Orbis Vote Crate Keys</strong> redeemable immediately at <code>/warp crates</code>.</p>
              <ul>
                <li><strong>Contents:</strong> Decorative runic stone packs, crop starter bundles, workstation catalysts, and 500–1,500 Orbs notes.</li>
                <li><strong>Delivery:</strong> Queued via official Tebex-Hytale connector; requires 1 free inventory slot while online.</li>
              </ul>
            `
          },
          {
            id: "keys_skyblock_challenge_3x",
            name: "3x Island Challenge Crate Keys",
            badge: "SKYBLOCK",
            billingTag: "Instant Key",
            image: "./assets/badges/crate-key.svg",
            type: "single",
            base_price: 3.99,
            sales_tax: 0,
            total_price: 3.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "3x Skyblock Island Challenge Keys rolling generator upgrades, biome crystals, and auto-smelter fuel.",
            highlights: [
              "3x Island Challenge Keys for /warp crates",
              "Ore generator catalysts & biome crystal tokens",
              "Cosmetic island banners & furniture blueprints"
            ],
            description: `
              <p>Accelerate island automation and architectural builds with <strong>3x Skyblock Island Challenge Crate Keys</strong>.</p>
              <ul>
                <li><strong>Drop Pool:</strong> Cobble/Thorium generator tier tokens, biome crystal changers, minion fuel cells, and rare runic lanterns.</li>
                <li><strong>Daily Cap:</strong> Limited to 5 bundles per 24 hours to keep the player-driven Coinage auction economy healthy.</li>
              </ul>
            `
          },
          {
            id: "keys_lifesteal_supply_3x",
            name: "3x Lifesteal Supply Drop Keys",
            badge: "LIFESTEAL PVP",
            billingTag: "Instant Key",
            image: "./assets/badges/crate-key.svg",
            type: "single",
            base_price: 4.99,
            sales_tax: 0,
            total_price: 4.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "3x Tactical Supply Keys for Lifesteal expeditions — brewing reagents, obsidian, and Cobalt tools (zero raw Hearts sold).",
            highlights: [
              "3x Lifesteal Supply Drop Keys",
              "Raid obsidian, potion reagents & Cobalt utilities",
              "Zero raw Heart Containers (fair combat guarantee)"
            ],
            description: `
              <p><strong>3x Lifesteal Supply Drop Keys</strong> stock your faction vault with expedition consumables without compromising contested PvP progression.</p>
              <ul>
                <li><strong>Fair-Play Pledge:</strong> Raw Max-Heart Containers and Onyxium/Mithril weapons are <strong>never</strong> sold in crates — hearts must be won in combat or crafted in-world.</li>
                <li><strong>Drop Pool:</strong> Blast-resistant obsidian stacks, alchemy reagents, Cobalt gathering tools, and tracker compasses.</li>
              </ul>
            `
          },
          {
            id: "keys_sovereign_bundle_12x",
            name: "12x Sovereign Multi-World Key Bundle",
            badge: "BEST VALUE • 12 KEYS",
            billingTag: "Bundle",
            image: "./assets/badges/crate-key.svg",
            type: "single",
            base_price: 9.99,
            sales_tax: 0,
            total_price: 9.99,
            original_price: 12.99,
            discount: 3.0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "Complete 12-key bundle: 5x Vote Keys + 5x Island Challenge Keys + 2x Lifesteal Supply Keys with server broadcast.",
            highlights: [
              "5x Vote Keys + 5x Island Challenge Keys",
              "2x Lifesteal Tactical Supply Drop Keys",
              "Server-wide celebration announcement on claim"
            ],
            description: `
              <p>Our highest-value key chest combining rewards across every OrbisForge game realm at 23% savings over individual packs.</p>
              <ul>
                <li><strong>5x Vote Crate Keys</strong> (builder &amp; Orbs starter rolls)</li>
                <li><strong>5x Skyblock Island Challenge Keys</strong> (generator &amp; biome rolls)</li>
                <li><strong>2x Lifesteal Supply Drop Keys</strong> (expedition &amp; alchemy rolls)</li>
              </ul>
            `
          }
        ]
      },
      {
        id: "cat_boosters",
        name: "Global Boosters",
        slug: "boosters",
        order: 3,
        cumulative_upgrades: false,
        description: "Community-friendly monetization: Global 1.5x Boosters buff EVERY online player simultaneously for 60 minutes.",
        packages: [
          {
            id: "booster_global_island_60m",
            name: "Global 1.5x Island Booster (60m)",
            badge: "SERVER-WIDE BUFF",
            billingTag: "60 Minutes",
            image: "./assets/badges/booster.svg",
            type: "single",
            base_price: 5.99,
            sales_tax: 0,
            total_price: 5.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "Activates 1.5x Skyblock ore generator & crop harvest speed for EVERY online player simultaneously for 60 minutes!",
            highlights: [
              "1.5x Ore Generator & Crop Tick Speed server-wide",
              "Sponsor name announced in global bossbar & chat",
              "Players send /thx for bonus Karma & Orbs tips"
            ],
            description: `
              <p>Turn store support into a server-wide celebration! Sponsoring a <strong>Global 1.5x Island Booster</strong> buffs every single online player across Orbis Skyblock for a full hour.</p>
              <ul>
                <li><strong>Effect:</strong> +50% crop growth tick speed and +50% cobblestone/ore generator output across all active islands.</li>
                <li><strong>Queue Safe:</strong> Multiple boosters stack sequentially in the server queue — zero wasted minutes, and safe offline activation.</li>
              </ul>
            `
          },
          {
            id: "booster_global_essence_60m",
            name: "Global 1.5x Essence Drop Booster (60m)",
            badge: "DUNGEON & PVE",
            billingTag: "60 Minutes",
            image: "./assets/badges/booster.svg",
            type: "single",
            base_price: 5.99,
            sales_tax: 0,
            total_price: 5.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "Boosts Trork, Feran, Outlander, and Dungeon Elemental Essence drop rates by 1.5x for the entire server for 60 minutes.",
            highlights: [
              "1.5x Elemental Essence drops across all PvE zones",
              "60-minute stackable global queue timer",
              "Sponsor spotlight badge + /thx tip rewards"
            ],
            description: `
              <p>Supercharge server-wide PvE farming! Multiplies Elemental Essence drop rates from Trork camps, Feran ruins, and Outlander dungeons by <strong>1.5x</strong> for everyone online.</p>
              <ul>
                <li><strong>Duration:</strong> 60 minutes (3,600 seconds), queued automatically if another Essence booster is already running.</li>
                <li><strong>Community Recognition:</strong> Displays your username on the top bossbar banner throughout the active boost window.</li>
              </ul>
            `
          }
        ]
      }
    ]
  },

  "obsidian-modern": {
    account: {
      id: 204890,
      domain: "store.obsidiansmp.net",
      name: "ObsidianSMP Network",
      currency: "USD",
      online_mode: true,
      game_type: "Minecraft: Java & Bedrock",
      logotype: "./assets/badges/obsidian-crest.svg"
    },
    community: {
      goal: {
        title: "Season IV Multi-Region Proxy & NVMe Cluster",
        currentUsd: 640.0,
        targetUsd: 800.0
      },
      topDonator: {
        username: "VortexArchitect",
        amountUsd: 54.97,
        summary: "Obsidian Sovereign + 2x Raid Bundles",
        badgeIcon: "./assets/badges/legend.svg"
      },
      recentPayments: [
        {
          username: "VortexArchitect",
          packageName: "Obsidian Sovereign [Lifetime]",
          amountUsd: 24.99,
          timeAgo: "2m ago",
          badgeIcon: "./assets/badges/legend.svg"
        },
        {
          username: "CrimsonQuartz",
          packageName: "10x Guild Raid Key Bundle",
          amountUsd: 14.99,
          timeAgo: "11m ago",
          badgeIcon: "./assets/badges/crate-key.svg"
        },
        {
          username: "NetheriteDrift",
          packageName: "Global 2.0x Skills XP Booster",
          amountUsd: 5.99,
          timeAgo: "23m ago",
          badgeIcon: "./assets/badges/booster.svg"
        },
        {
          username: "EchoRedstone",
          packageName: "Paladin Rank [Lifetime]",
          amountUsd: 12.99,
          timeAgo: "38m ago",
          badgeIcon: "./assets/badges/mvp.svg"
        },
        {
          username: "FrostBeacon",
          packageName: "Knight Rank [Lifetime]",
          amountUsd: 5.99,
          timeAgo: "54m ago",
          badgeIcon: "./assets/badges/vip.svg"
        }
      ]
    },
    showcaseSeed: {
      packages: [
        { packageId: "smp_rank_obsidian", quantity: 1 },
        { packageId: "smp_keys_mythic_3x", quantity: 1 }
      ],
      coupon: "ORBIS10",
      creatorCode: "ORBISFORGE"
    },
    categories: [
      {
        id: "smp_ranks",
        name: "Network Ranks",
        slug: "smp-ranks",
        order: 1,
        cumulative_upgrades: true,
        description: "Cross-realm Java & Bedrock lifetime ranks with automatic cumulative upgrade pricing.",
        packages: [
          {
            id: "smp_rank_knight",
            name: "Knight Rank [Lifetime]",
            badge: "TIER I • SURVIVAL",
            billingTag: "Lifetime",
            image: "./assets/badges/vip.svg",
            type: "single",
            base_price: 5.99,
            sales_tax: 0,
            total_price: 5.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: true,
            disable_gifting: false,
            featured: false,
            summary: "Essential SMP mobility: 5 set homes, 16 protected claim chunks, 3 player vaults, portable /workbench, and priority queue.",
            highlights: [
              "[Knight] Emerald prefix across Java & Bedrock",
              "5 Set Homes, 16 Claim Chunks, 7 Auction Slots",
              "3 Player Vaults (/pv 1-3) & portable /workbench",
              "Priority Queue Tier 1 + 5,000 Economy Shards"
            ],
            description: `
              <p><strong>Knight Rank</strong> equips survival builders and traders with expanded land claims and cross-server vaults.</p>
              <ul>
                <li><strong>Claims &amp; Homes:</strong> 5 set homes, 16 grief-protected chunks, and 7 Auction House slots.</li>
                <li><strong>Utilities:</strong> 3 cross-realm player vaults (<code>/pv</code>), portable <code>/workbench</code>, and <code>/hat</code>.</li>
              </ul>
            `
          },
          {
            id: "smp_rank_paladin",
            name: "Paladin Rank [Lifetime]",
            badge: "TIER II • GUILD CORE",
            billingTag: "Lifetime",
            image: "./assets/badges/mvp.svg",
            type: "single",
            base_price: 12.99,
            sales_tax: 0,
            total_price: 12.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: true,
            disable_gifting: false,
            featured: false,
            summary: "Built for guild officers: 8 homes, 32 claim chunks, 5 player vaults, portable /enderchest, /sell hand, and hex nick colors.",
            highlights: [
              "[Paladin] Hex-tinted tag + all Knight perks",
              "8 Set Homes, 32 Claim Chunks, 12 Auction Slots",
              "5 Player Vaults, /enderchest & /sell hand",
              "Priority Queue Tier 2 + 12,500 Economy Shards"
            ],
            description: `
              <p><strong>Paladin Rank</strong> unlocks mid-game guild territory expansion and instant hand liquidation.</p>
              <ul>
                <li><strong>Quotas:</strong> 8 set homes, 32 protected claim chunks, 12 Auction House slots, and 5 player vaults.</li>
                <li><strong>Commands:</strong> Portable <code>/enderchest</code>, <code>/sell hand</code>, client weather/time toggles, and colored nicknames.</li>
              </ul>
            `
          },
          {
            id: "smp_rank_obsidian",
            name: "Obsidian Sovereign [Lifetime]",
            badge: "FLAGSHIP • SAVE $5.00",
            billingTag: "Lifetime",
            image: "./assets/badges/legend.svg",
            type: "single",
            base_price: 24.99,
            sales_tax: 0,
            total_price: 24.99,
            original_price: 29.99,
            discount: 5.0,
            currency: "USD",
            disable_quantity: true,
            disable_gifting: false,
            featured: true,
            summary: "Ultimate SMP network command: 16 homes, 64 claim chunks, 8 vaults, non-combat claim flight, /sellall, and instant queue bypass.",
            highlights: [
              "[Obsidian] Sovereign crest, /nick & particle aura",
              "16 Set Homes, 64 Claim Chunks, 20 Auction Slots",
              "8 Player Vaults, Non-Combat Claim Fly & /sellall",
              "Instant Queue Bypass + 30,000 Economy Shards"
            ],
            description: `
              <p><strong>Obsidian Sovereign</strong> delivers maximum building freedom, claim flight, and instant economy throughput across every Season IV realm.</p>
              <ul>
                <li><strong>Maximum Territory:</strong> 16 set homes, 64 grief-protected claim chunks, 20 Auction House listings, and 8 cross-server vaults.</li>
                <li><strong>Builder Flight:</strong> Automatic flight inside your own protected claims (strictly disabled during PvP combat tags).</li>
                <li><strong>Convenience Suite:</strong> Full-inventory <code>/sellall</code>, 12h <code>/repair</code>, custom gradient <code>/nick</code>, and instant full-server queue bypass.</li>
              </ul>
            `
          }
        ]
      },
      {
        id: "smp_keys",
        name: "Vault & Raid Keys",
        slug: "vault-keys",
        order: 2,
        cumulative_upgrades: false,
        description: "Seasonal crate keys redeemable at Spawn Sanctuary with live in-game preview tables.",
        packages: [
          {
            id: "smp_keys_chronicle_5x",
            name: "5x Chronicle Crate Keys",
            badge: "SEASON IV",
            billingTag: "Instant Key",
            image: "./assets/badges/crate-key.svg",
            type: "single",
            base_price: 2.99,
            sales_tax: 0,
            total_price: 2.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "5x Chronicle Keys yielding claim block tokens, rare trim templates, and builder resource crates.",
            highlights: [
              "5x Chronicle Crate Keys delivered instantly",
              "Bonus claim chunk tokens & armor trim templates",
              "Decorative copper/tuff architect block bundles"
            ],
            description: `
              <p>Redeem <strong>5x Chronicle Crate Keys</strong> at Spawn Sanctuary for claim expansion tokens, smithing armor trims, and economy shards.</p>
            `
          },
          {
            id: "smp_keys_mythic_3x",
            name: "3x Obsidian Vault Keys",
            badge: "POPULAR KEY",
            billingTag: "Instant Key",
            image: "./assets/badges/crate-key.svg",
            type: "single",
            base_price: 6.99,
            sales_tax: 0,
            total_price: 6.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "3x high-tier Obsidian Vault Keys rolling custom cosmetic weapon skins, furniture, and spawner cages.",
            highlights: [
              "3x Obsidian Vault Keys",
              "Resource-pack weapon cosmetics & tool skins",
              "Biome terraform scrolls & shard pouches"
            ],
            description: `
              <p><strong>3x Obsidian Vault Keys</strong> unlock custom non-P2W weapon models, guild hall banners, and high-tier economy shard vouchers.</p>
            `
          },
          {
            id: "smp_keys_armory_10x",
            name: "10x Guild Raid Key Bundle",
            badge: "BEST VALUE • 10 KEYS",
            billingTag: "Bundle",
            image: "./assets/badges/crate-key.svg",
            type: "single",
            base_price: 14.99,
            sales_tax: 0,
            total_price: 14.99,
            original_price: 18.99,
            discount: 4.0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "6x Chronicle Keys + 4x Obsidian Vault Keys bundled at 21% savings with realm broadcast.",
            highlights: [
              "6x Chronicle Keys + 4x Obsidian Vault Keys",
              "Save $4.00 vs single packs",
              "Global guild announcement in chat"
            ],
            description: `
              <p>Stock your entire guild roster with <strong>6x Chronicle Crate Keys</strong> and <strong>4x Obsidian Vault Keys</strong> in one discounted chest.</p>
            `
          }
        ]
      },
      {
        id: "smp_boosters",
        name: "Global Multipliers",
        slug: "smp-boosters",
        order: 3,
        cumulative_upgrades: false,
        description: "Server-wide 60-minute skill & quarry multipliers active for all online players.",
        packages: [
          {
            id: "smp_booster_skills_60m",
            name: "Global 2.0x Skills & Jobs XP (60m)",
            badge: "2.0X SERVER BUFF",
            billingTag: "60 Minutes",
            image: "./assets/badges/booster.svg",
            type: "single",
            base_price: 5.99,
            sales_tax: 0,
            total_price: 5.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "Doubles AuraSkills & Jobs Reborn XP gain for every player online across all SMP realms for 60 minutes.",
            highlights: [
              "2.0x Skills & Jobs XP across all realms",
              "Bossbar sponsor spotlight for 60 minutes",
              "Unlock /tip rewards from grateful players"
            ],
            description: `
              <p>Activate a <strong>60-minute 2.0x Skills &amp; Jobs XP Multiplier</strong> across the entire ObsidianSMP proxy network.</p>
            `
          },
          {
            id: "smp_booster_quarry_60m",
            name: "Global 1.5x Quarry & Drop Booster (60m)",
            badge: "PVE & MINING",
            billingTag: "60 Minutes",
            image: "./assets/badges/booster.svg",
            type: "single",
            base_price: 5.99,
            sales_tax: 0,
            total_price: 5.99,
            original_price: null,
            discount: 0,
            currency: "USD",
            disable_quantity: false,
            disable_gifting: false,
            featured: false,
            summary: "Increases mob loot drops and deep-slate quarry yields by 1.5x server-wide for 60 minutes.",
            highlights: [
              "1.5x Mob Loot & Quarry Yield server-wide",
              "Sequential booster queue protection",
              "Global chat & bossbar sponsor credit"
            ],
            description: `
              <p>Boosts PvE mob drops and deep-slate quarry yields by <strong>1.5x</strong> for every online player for 60 minutes.</p>
            `
          }
        ]
      }
    ]
  }
};

function roundMoney(amount) {
  return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
}

/**
 * Resolve normalized preset key (`"orbis-runic"` or `"obsidian-modern"`).
 *
 * @param {string} presetId
 * @returns {"orbis-runic" | "obsidian-modern"}
 */
export function resolvePresetKey(presetId) {
  return presetId === "obsidian-modern" ? "obsidian-modern" : "orbis-runic";
}

/**
 * Retrieve a deep-cloned preset catalog definition.
 *
 * @param {string} presetId
 */
export function getDemoPresetData(presetId) {
  const key = resolvePresetKey(presetId);
  return structuredClone(PRESET_CATALOGS[key]);
}

/**
 * Locate a package across all categories in a demo preset.
 *
 * @param {string} presetId
 * @param {string | number} packageId
 */
export function findDemoPackage(presetId, packageId) {
  const key = resolvePresetKey(presetId);
  const target = String(packageId);
  for (const cat of PRESET_CATALOGS[key].categories) {
    for (const pkg of cat.packages) {
      if (String(pkg.id) === target) {
        return structuredClone({
          ...pkg,
          category: { id: cat.id, name: cat.name }
        });
      }
    }
  }
  return null;
}

/**
 * Stateful Sandbox Store Manager backing `TebexClient` in Demo Mode.
 * Stores per-preset demo baskets in `sessionStorage` (falling back to in-memory Map)
 * so buyers can switch between `orbis-runic` and `obsidian-modern` without ID collisions.
 */
export class DemoCatalogEngine {
  /**
   * @param {string} initialPreset
   */
  constructor(initialPreset = "orbis-runic") {
    this.preset = resolvePresetKey(initialPreset);
    this.memoryBaskets = new Map();
    this.extraGoalUsd = new Map();
    this.extraRecentPayments = new Map();
  }

  setPreset(presetId) {
    this.preset = resolvePresetKey(presetId);
  }

  getStorageKey(preset = this.preset) {
    return `orbis_demo_basket_v1_${resolvePresetKey(preset)}`;
  }

  loadRawState() {
    const key = this.getStorageKey();
    try {
      const raw = globalThis.sessionStorage?.getItem(key);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      // Ignore storage quota/sandbox errors and fall back to memory map
    }
    return this.memoryBaskets.get(key) ?? null;
  }

  saveRawState(state) {
    const key = this.getStorageKey();
    this.memoryBaskets.set(key, structuredClone(state));
    try {
      globalThis.sessionStorage?.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore private-browsing storage restrictions
    }
  }

  createFreshState(username = "") {
    const ident = `tbx-demo-${this.preset}-${Date.now().toString(36)}`;
    const fresh = {
      ident,
      preset: this.preset,
      username: username || "OrbisExplorer",
      items: [],
      coupons: [],
      creatorCode: ""
    };
    this.saveRawState(fresh);
    return fresh;
  }

  ensureState(username = "") {
    const existing = this.loadRawState();
    if (existing && existing.preset === this.preset) {
      if (username && existing.username !== username) {
        existing.username = username;
        this.saveRawState(existing);
      }
      return existing;
    }
    return this.createFreshState(username);
  }

  /**
   * Pre-seed the demo basket with 2 showcase packages + `ORBIS10` coupon when
   * deep-linked via `?cart=1` or `?cart=open` on an empty session so live
   * storefront previews and automated QA captures display a populated cart drawer.
   *
   * @param {string} username
   */
  seedShowcaseBasketIfEmpty(username = "") {
    const state = this.ensureState(username);
    if (state.items.length > 0) {
      return this.serializeBasket(state);
    }
    const seed = PRESET_CATALOGS[this.preset].showcaseSeed;
    for (const entry of seed.packages) {
      const pkg = findDemoPackage(this.preset, entry.packageId);
      if (pkg) {
        state.items.push({
          packageId: String(pkg.id),
          quantity: entry.quantity,
          targetUsername: ""
        });
      }
    }
    if (seed.coupon && DEMO_COUPONS[seed.coupon]) {
      state.coupons = [seed.coupon];
    }
    if (seed.creatorCode) {
      state.creatorCode = seed.creatorCode;
    }
    this.saveRawState(state);
    return this.serializeBasket(state);
  }

  /**
   * Format internal demo state into official Tebex Headless API v1 Basket schema.
   */
  serializeBasket(state) {
    const packages = [];
    let baseSubtotal = 0;

    for (const item of state.items) {
      const pkg = findDemoPackage(this.preset, item.packageId);
      if (!pkg) {
        continue;
      }
      const qty = pkg.disable_quantity ? 1 : Math.max(1, Math.min(99, Number(item.quantity) || 1));
      const lineSubtotal = roundMoney(pkg.base_price * qty);
      baseSubtotal = roundMoney(baseSubtotal + lineSubtotal);

      packages.push({
        id: pkg.id,
        name: pkg.name,
        description: pkg.summary,
        image: pkg.image,
        qty,
        base_price: pkg.base_price,
        line_total: lineSubtotal,
        disable_quantity: Boolean(pkg.disable_quantity),
        in_basket: {
          quantity: qty,
          price: lineSubtotal,
          gift_username_id: item.targetUsername || null,
          gift_username: item.targetUsername || null
        }
      });
    }

    let totalPercentOff = 0;
    const couponObjects = [];
    for (const code of state.coupons) {
      const def = DEMO_COUPONS[code];
      if (def) {
        totalPercentOff = Math.min(50, totalPercentOff + def.percentOff);
        couponObjects.push({
          coupon_code: def.code,
          discount_percentage: def.percentOff,
          label: def.label
        });
      }
    }

    const discountAmount = roundMoney(baseSubtotal * (totalPercentOff / 100));
    const totalPrice = Math.max(0, roundMoney(baseSubtotal - discountAmount));

    return {
      data: {
        ident: state.ident,
        complete: false,
        id: 90412,
        country: "US",
        ip: "127.0.0.1",
        username_id: state.username || null,
        username: state.username || null,
        base_price: baseSubtotal,
        sales_tax: 0.0,
        discount_amount: discountAmount,
        total_price: totalPrice,
        currency: "USD",
        packages,
        coupons: couponObjects,
        creator_code: state.creatorCode || null,
        links: {
          checkout: `#demo-checkout-${state.ident}`
        }
      }
    };
  }

  getAccount() {
    const data = getDemoPresetData(this.preset);
    return { data: data.account };
  }

  getCategories(includePackages = true) {
    const data = getDemoPresetData(this.preset);
    const categories = data.categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      order: cat.order,
      cumulative_upgrades: cat.cumulative_upgrades,
      packages: includePackages
        ? cat.packages.map((pkg) => ({
            ...pkg,
            category: { id: cat.id, name: cat.name }
          }))
        : []
    }));
    return { data: categories };
  }

  getCommunitySnapshot() {
    const base = getDemoPresetData(this.preset).community;
    const bonusUsd = this.extraGoalUsd.get(this.preset) ?? 0;
    const extraPayments = this.extraRecentPayments.get(this.preset) ?? [];
    return {
      goal: {
        title: base.goal.title,
        currentUsd: roundMoney(base.goal.currentUsd + bonusUsd),
        targetUsd: base.goal.targetUsd
      },
      topDonator: base.topDonator,
      recentPayments: [...extraPayments, ...base.recentPayments].slice(0, 5)
    };
  }

  createBasket(username = "") {
    const state = this.ensureState(username);
    return this.serializeBasket(state);
  }

  getBasket(ident) {
    const state = this.ensureState();
    if (ident && state.ident !== ident) {
      return this.serializeBasket(state);
    }
    return this.serializeBasket(state);
  }

  addPackage({ packageId, quantity = 1, targetUsername = "" }) {
    const pkg = findDemoPackage(this.preset, packageId);
    if (!pkg) {
      throw new Error(`Package "${packageId}" was not found in the active catalog.`);
    }
    const state = this.ensureState();
    const normalizedGift = String(targetUsername || "").trim();
    const existing = state.items.find(
      (it) => String(it.packageId) === String(pkg.id) && (it.targetUsername || "") === normalizedGift
    );

    const safeQty = pkg.disable_quantity ? 1 : Math.max(1, Math.min(99, Number(quantity) || 1));
    if (existing) {
      existing.quantity = pkg.disable_quantity ? 1 : Math.min(99, existing.quantity + safeQty);
    } else {
      state.items.push({
        packageId: String(pkg.id),
        quantity: safeQty,
        targetUsername: normalizedGift
      });
    }

    this.saveRawState(state);
    return this.serializeBasket(state);
  }

  removePackage(packageId) {
    const state = this.ensureState();
    state.items = state.items.filter((it) => String(it.packageId) !== String(packageId));
    this.saveRawState(state);
    return this.serializeBasket(state);
  }

  updateQuantity(packageId, quantity) {
    const state = this.ensureState();
    const numericQty = Number(quantity);
    if (!Number.isFinite(numericQty) || numericQty <= 0) {
      return this.removePackage(packageId);
    }
    const pkg = findDemoPackage(this.preset, packageId);
    const target = state.items.find((it) => String(it.packageId) === String(packageId));
    if (target) {
      target.quantity = pkg?.disable_quantity ? 1 : Math.min(99, Math.max(1, Math.trunc(numericQty)));
      this.saveRawState(state);
    }
    return this.serializeBasket(state);
  }

  applyCoupon(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) {
      throw new Error("Enter a coupon code (try ORBIS10 or LAUNCH20 in Demo Mode).");
    }
    const coupon = DEMO_COUPONS[code];
    if (!coupon) {
      throw new Error(`Invalid coupon "${code}". Demo Mode supports ORBIS10 (10% off) and LAUNCH20 (20% off).`);
    }
    const state = this.ensureState();
    if (!state.coupons.includes(code)) {
      state.coupons = [code];
      this.saveRawState(state);
    }
    return this.serializeBasket(state);
  }

  removeCoupon(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    const state = this.ensureState();
    state.coupons = state.coupons.filter((c) => c !== code);
    this.saveRawState(state);
    return this.serializeBasket(state);
  }

  applyCreatorCode(rawCreator) {
    const code = String(rawCreator || "").trim().toUpperCase();
    if (!code) {
      throw new Error("Enter a creator code (try ORBISFORGE in Demo Mode).");
    }
    if (!DEMO_CREATOR_CODES.has(code)) {
      throw new Error(`Creator code "${code}" is not registered. Try ORBISFORGE in Demo Mode.`);
    }
    const state = this.ensureState();
    state.creatorCode = code;
    this.saveRawState(state);
    return this.serializeBasket(state);
  }

  removeCreatorCode() {
    const state = this.ensureState();
    state.creatorCode = "";
    this.saveRawState(state);
    return this.serializeBasket(state);
  }

  completeDemoCheckout(playerUsername = "") {
    const state = this.ensureState(playerUsername);
    const snapshot = this.serializeBasket(state).data;
    if (!snapshot.packages.length) {
      throw new Error("Your basket is empty. Add a package before launching checkout.");
    }

    const buyer = playerUsername || state.username || "OrbisExplorer";
    const firstPkg = snapshot.packages[0];
    const prevBonus = this.extraGoalUsd.get(this.preset) ?? 0;
    this.extraGoalUsd.set(this.preset, roundMoney(prevBonus + snapshot.total_price));

    const prevFeed = this.extraRecentPayments.get(this.preset) ?? [];
    this.extraRecentPayments.set(this.preset, [
      {
        username: buyer,
        packageName:
          snapshot.packages.length > 1
            ? `${firstPkg.name} (+${snapshot.packages.length - 1} more)`
            : firstPkg.name,
        amountUsd: snapshot.total_price,
        timeAgo: "Just now",
        badgeIcon: firstPkg.image || "./assets/badges/legend.svg"
      },
      ...prevFeed
    ]);

    // Reset basket cleanly after simulated purchase
    this.createFreshState(buyer);

    return {
      transactionId: `TBX-DEMO-${Date.now().toString(36).toUpperCase()}`,
      username: buyer,
      totalUsd: snapshot.total_price,
      itemCount: snapshot.packages.reduce((acc, p) => acc + (p.qty || 1), 0)
    };
  }
}
