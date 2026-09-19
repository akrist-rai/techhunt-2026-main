import type { questionTable, assetTable } from "@/drizzle/schema";
import type { CategorySlug } from "@/config/categories";

type QuestionInsert = typeof questionTable.$inferInsert;
type AssetSeed = Omit<typeof assetTable.$inferInsert, "question_id">;

export type ChallengeSeed = QuestionInsert & {
  assets: AssetSeed[];
  categories: CategorySlug[];
};

// TechHunt 2026 challenge content — the 13-site architecture described in
// docs/deployment.md and the organizer's own Notion brief
// (techhunt/2026/2026/Tech hunt -2026/Main....md), now prefaced by 3
// beginner-track openers (no: 1-3) added ahead of it: no cyber tooling
// at all, just looking closely at something and reading (a soundtrack
// clip to name, a page to view-source, an image's EXIF metadata) — see
// challenges/01-name-that-game/, 02-view-source/, 03-property-of/. The
// original 13 shifted from no: 1-13 to no: 4-16 to make room; folder
// numbers under challenges/ and challenges/sites/ were renamed to match
// (see DEPLOYMENT.md). Each of the 13 sites teaches one popular,
// non-niche web-vulnerability class (scaled easy to expert in points)
// and blends in a secondary discipline.
//
// All 13 sites are BUILT — real SvelteKit + Tailwind apps under
// techhunt/2026/techhuntttttt/challenges/sites/ (sibling to this repo,
// both now grouped under techhuntttttt/), each independently exploited
// by hand and verified against its own built production server (see
// each site's README.md and ../challenges/DEPLOYMENT.md). None are
// DEPLOYED yet,
// though, so every `site_url` below is honestly `null` rather than a
// fabricated placeholder, following the same "surfaced, never invented"
// rule the prior seed used for its own undesigned chapters. As each site
// actually goes live, fill in its real site_url here (and re-run
// `npm run db:seed`, which upserts by `no` rather than duplicating
// rows) — `flag` is already the real, verified value for all 13 sites.
// The 3 new openers are asset-only (no site_url ever needed, same as
// side-track) — #1's flag is still a TODO (needs the organizer to
// confirm which game the track actually is; see its README), #2 and #3
// are already real, verified flags.
//
// Categories ARE real design decisions (not placeholders) — see the
// architecture plan for why each pairing was chosen.
export const CHALLENGES: ChallengeSeed[] = [
  {
    no: 1,
    slug: "name-that-game",
    // Asset-only opener, no site — built:
    // ../techhuntttttt/challenges/01-name-that-game/ (README + pointer
    // to ../techhuntttttt/challenges/music/music1.mp3). Listen to the
    // clip, name the game, flag is the game's name. Flag intentionally
    // still `null` — the track's own metadata was stripped on purpose
    // and it genuinely has to be heard, not inspected, so the organizer
    // needs to confirm the answer before this goes live (see that
    // folder's TODO).
    title: "Name That Game",
    question:
      "Listen to the soundtrack clip and name the game it's from. Flag: flag{<game_name>} (organizer TODO — see challenges/01-name-that-game/README.md).",
    flag: null,
    score: 50,
    difficulty: "easy",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["osint"],
    assets: [],
  },
  {
    no: 2,
    slug: "view-source",
    // Asset-only opener, no site — built:
    // ../techhuntttttt/challenges/02-view-source/page.html. Flag sits in
    // an HTML comment; solved with nothing but "View Page Source"
    // (Ctrl+U), no devtools. Verified by opening the file directly.
    title: "View Source",
    question:
      "Open page.html and view its source (Ctrl+U / right-click -> View Page Source), not just the rendered page. flag{v13w_s0urce_1s_st1ll_0s1nt}.",
    flag: "flag{v13w_s0urce_1s_st1ll_0s1nt}",
    score: 50,
    difficulty: "easy",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["osint"],
    assets: [],
  },
  {
    no: 3,
    slug: "property-of",
    // Asset-only opener, no site — built:
    // ../techhuntttttt/challenges/03-property-of/badge.jpg. Flag lives
    // in the image's EXIF ImageDescription field, not anywhere visible
    // on the image. Verified round-tripping via PIL.Image.getexif() and
    // independently via `strings badge.jpg`.
    title: "Property Of",
    question:
      "Check badge.jpg's metadata/properties (file info panel, or any free EXIF viewer), not just the picture itself. flag{3x1f_d4t4_1s_publ1c_1nf0}.",
    flag: "flag{3x1f_d4t4_1s_publ1c_1nf0}",
    score: 50,
    difficulty: "easy",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["osint"],
    assets: [],
  },
  {
    no: 4,
    slug: "notes-api",
    // Built: ../techhuntttttt/challenges/sites/04-notes-api/ (SvelteKit + Tailwind, not
    // deployed yet). `site_url` is the "GreenLeaf Notes" themed landing
    // page — its own "meet the team" section is the actual OSINT clue (a
    // developer's distinctive handle), leading to a GitHub repo
    // (../techhuntttttt/challenges/04-notes-api/target-repo/, not yet pushed to a real
    // GitHub account) whose README documents an IDOR bug and includes
    // the flag in a pasted repro. This `question` field is
    // organizer-facing only now — the player never sees hub-rendered
    // prose for main-track challenges, only whatever's on their own
    // themed site.
    title: "First Contact",
    question:
      "OSINT: GreenLeaf Notes landing page -> 'Devlin quietloom Marsh' -> his notes-api GitHub repo -> README's leaked repro. Flag: flag{1d0r_1s_n3v3r_j5t_th30ry}.",
    flag: "flag{1d0r_1s_n3v3r_j5t_th30ry}",
    score: 100,
    difficulty: "easy",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "osint"],
    assets: [],
  },
  {
    no: 5,
    slug: "legacy-login",
    // Built: ../techhuntttttt/challenges/sites/05-legacy-login/ ("Ironclad CRM"). OSINT clue is
    // the vendor-credit blurb naming contractor handle "rfalk-dev";
    // target repo (../techhuntttttt/challenges/05-legacy-login/target-repo/) has a real
    // ' OR '1'='1' -- bypass, verified against the actual server.js.
    title: "SQL, Actually",
    question:
      "OSINT: vendor credit -> 'rfalk-dev' GitHub -> ironclad-legacy-auth repo README. Flag: flag{sq1_1nj3ct10n_1s_f0r3v3r}.",
    flag: "flag{sq1_1nj3ct10n_1s_f0r3v3r}",
    score: 100,
    difficulty: "easy",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "osint"],
    assets: [],
  },
  {
    no: 6,
    slug: "guestbook",
    // Built: ../techhuntttttt/challenges/sites/06-guestbook/ ("~pixelwren's homepage"). OSINT
    // clue names dev handle "0xLoom"; target repo
    // (../techhuntttttt/challenges/06-guestbook/target-repo/) has a real innerHTML-based
    // stored-XSS guestbook, verified by reading the source directly.
    title: "Sign My Book",
    question:
      "OSINT: homepage credit -> '0xLoom' GitHub -> guestbook repo README. Flag: flag{st0r3d_xss_str1kes_ag41n}.",
    flag: "flag{st0r3d_xss_str1kes_ag41n}",
    score: 100,
    difficulty: "easy",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "osint"],
    assets: [],
  },
  {
    no: 7,
    slug: "mail-prefs",
    // Built: ../techhuntttttt/challenges/sites/07-mail-prefs/ ("Wavelength"). OSINT clue points
    // at the show's own GitHub handle for its prefs backend; target repo
    // (../techhuntttttt/challenges/07-mail-prefs/target-repo/) has a real CSRF-able
    // unsubscribe endpoint + a working exploit.html PoC, verified live.
    title: "Set It and Forget It",
    question:
      "OSINT: 'behind the scenes' blurb -> show's GitHub -> wavelength-prefs repo README. Flag: flag{cr0ss_s1te_r3quests_ar3nt_fr33}.",
    flag: "flag{cr0ss_s1te_r3quests_ar3nt_fr33}",
    score: 100,
    difficulty: "easy",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "osint"],
    assets: [],
  },
  {
    no: 8,
    slug: "committee-portal",
    // Built: ../techhuntttttt/challenges/sites/08-committee-portal/ ("Ridgeline Valley
    // Tech Committee" — /portal, SvelteKit + Tailwind, adapter-node).
    // Reproduces techincalcommittee-main's real
    // `password === user.passwordHash` bug. Leaked creds come from the
    // still-live /api/debug/export-users backup endpoint; any successful
    // login returns the flag. Shares one deployment with #9 and #11 (same
    // underlying app + in-memory state, three separate pages/flags).
    title: "Not Actually Hashed",
    question:
      "Live exploit: GET /api/debug/export-users leaks plaintext creds -> POST /api/login with any of them returns the flag directly. flag{pl41ntext_p4sswords_str1ke_ag41n}.",
    flag: "flag{pl41ntext_p4sswords_str1ke_ag41n}",
    score: 175,
    difficulty: "medium",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "crypto"],
    assets: [],
  },
  {
    no: 9,
    slug: "committee-devportal",
    // Built: same deployment as #8 — /devportal. The signup token is
    // embedded in /assets/app.bundle.js's config object; POST
    // /api/register with it returns the flag directly.
    title: "Not Linked From Anywhere",
    question:
      "Live exploit: GET /assets/app.bundle.js leaks the signup token -> POST /api/register with it returns the flag directly. flag{f0rc3d_br0ws1ng_p4ys_0ff}.",
    flag: "flag{f0rc3d_br0ws1ng_p4ys_0ff}",
    score: 175,
    difficulty: "medium",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "re"],
    assets: [],
  },
  {
    no: 10,
    slug: "techcorp",
    // Built: ../techhuntttttt/challenges/sites/10-techcorp/ — ported near-verbatim from last
    // year's real internal_ssrf challenge
    // (techhunt_2025-main/internal_ssrf), extended with an XOR-encoded
    // flag in the cloud-metadata response so decoding it is its own
    // small step. Verified: sitemap.xml -> /dev-panel -> SSRF to
    // /internal/config leaks the XOR key -> SSRF to 169.254.169.254
    // leaks the encoded flag -> XOR decode gives flag{ssrf_t0_th3_m3tadata_s3rv1ce}.
    title: "Enterprise Software",
    question:
      "Live exploit: sitemap.xml -> /dev-panel URL tester -> SSRF to /internal/config (leaks XOR key) -> SSRF to 169.254.169.254 (leaks XOR'd flag). flag{ssrf_t0_th3_m3tadata_s3rv1ce}.",
    flag: "flag{ssrf_t0_th3_m3tadata_s3rv1ce}",
    score: 175,
    difficulty: "medium",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "malware"],
    assets: [],
  },
  {
    no: 11,
    slug: "committee-orgchart",
    // Built: same deployment as #8/#9 — /orgchart. Session tokens are
    // md5(email) with no other check — combine with the email address
    // leaked via #8's export endpoint to forge an admin token and read
    // the unlisted "Admin Ops" club's notes (id 99) without ever knowing
    // admin's actual password.
    title: "Everyone's an Editor",
    question:
      "Live exploit: session token = md5(email), no ownership check on GET /api/clubs/:id/notes. Forge admin's token from their (leaked) email, read club id 99. flag{brok3n_acc3ss_c0ntrol_ftw}.",
    flag: "flag{brok3n_acc3ss_c0ntrol_ftw}",
    score: 175,
    difficulty: "medium",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "crypto"],
    assets: [],
  },
  {
    no: 12,
    slug: "netdiag",
    // Built: ../techhuntttttt/challenges/sites/12-netdiag/. Real command injection via
    // node:child_process exec() with unsanitized shell interpolation;
    // the flag only comes from running the sibling flagctl binary
    // (compiled from flagctl.c) with the right argument, found via
    // `strings` on the binary (flag itself is XOR-obfuscated, not a
    // plain string). Verified end to end with curl.
    title: "Ping Me",
    question:
      "Live exploit: /api/ping shell-injects on `host` -> chain `; ./flagctl --auth-code=1337-h4x` (found via strings on the binary). flag{cmd_1nj3ct10n_m33ts_th3_sh3ll}.",
    flag: "flag{cmd_1nj3ct10n_m33ts_th3_sh3ll}",
    score: 275,
    difficulty: "hard",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "pwn"],
    assets: [],
  },
  {
    no: 13,
    slug: "config-merge",
    // Built: ../techhuntttttt/challenges/sites/13-config-merge/. Real prototype pollution via
    // an unguarded recursive merge; /bundle.js is the RE artifact
    // spelling out the exact property name (`grantsAdmin`) a hidden
    // admin check reads. Verified end to end with curl. Note (see
    // README): pollution is process-global — a real concern for a
    // shared live deployment with concurrent teams, flagged for the
    // organizer, not fixed here.
    title: "Deep Merge",
    question:
      "Live exploit: GET /bundle.js reveals the merge bug + exact check -> POST /api/settings {\"__proto__\":{\"grantsAdmin\":true}} -> GET /api/whoami. flag{prot0_p0llut10n_g0es_gl0b4l}.",
    flag: "flag{prot0_p0llut10n_g0es_gl0b4l}",
    score: 275,
    difficulty: "hard",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "re"],
    assets: [],
  },
  {
    no: 14,
    slug: "filedrop",
    // Built: ../techhuntttttt/challenges/sites/14-filedrop/. Real path traversal via a
    // query-param filename (not a URL path segment — new URL()
    // normalizes ".." out of pathname before app code sees it, so the
    // bug specifically lives on ?name=). Leaks an AES-256-CBC blob whose
    // key is SHA256 of the site's own printed motto. Verified end to
    // end with curl + node crypto.
    title: "Just a PDF",
    question:
      "Live exploit: GET /files?name=../private/secret.txt leaks an AES blob; key = SHA256(site's printed motto). flag{p4th_travers4l_pl0s_4_l1ttle_c1pher}.",
    flag: "flag{p4th_travers4l_pl0s_4_l1ttle_c1pher}",
    score: 275,
    difficulty: "hard",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "crypto"],
    assets: [],
  },
  {
    no: 15,
    slug: "sso-internal",
    title: "Not On Any Menu",
    // Built: ../techhuntttttt/challenges/sites/15-sso-internal/ — standalone site with a JWT
    // alg:none forgery bug (originally prototyped as the hub's own bonus
    // "Secret Cookie" mechanic, now fully superseded and removed from
    // this app in favor of the standalone version). Hidden subdomain —
    // discoverable via a public certificate-transparency log (crt.sh)
    // once deployed, not linked from anywhere on the hub or the other 15
    // sites. Verified end to end: forge {"alg":"none"} + {"role":"admin"},
    // no signature needed at all.
    question:
      "Live exploit: forge a JWT-shaped cookie with header {\"alg\":\"none\"} and payload {\"role\":\"admin\"} — no signature required. flag{alg_n0ne_1s_n0_alg_at_all}.",
    flag: "flag{alg_n0ne_1s_n0_alg_at_all}",
    score: 400,
    difficulty: "expert",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "osint", "crypto"],
    assets: [],
  },
  {
    no: 16,
    slug: "the-vault",
    title: "The Vault",
    // Built: ../techhuntttttt/challenges/sites/16-the-vault/. Fully self-sufficient and
    // verified offline: /preview?name=<injection> (unrestricted-upload
    // site, filename-driven command injection, no prior upload needed)
    // exfiltrates vault (a fresh ret2win build, lineage:
    // techhunt_2025-main/buffer_overflow -> this app's own prior
    // docker/techhunt-shell/challenge/main.c -> this, new function
    // names/addresses each time) -> nm + a 24-byte-offset return-address
    // chain (RE: reading the binary for addresses) spells VAULTBREACHED.
    // The GH-Actions-dispatched tmate SSH path from the architecture
    // plan §4 is scaffolded (.github/workflows/provision.yml,
    // Dockerfile) as an OPTIONAL alternate live-shell route — untested,
    // needs its own GitHub repo/secrets, and the hub-side
    // verify-dispatch/session-ready endpoints it calls don't exist yet.
    question:
      "Live exploit, fully offline: GET /preview?name=<injection> leaks vault.c's binary -> nm for addresses -> ret2win chain spells VAULTBREACHED. flag{VAULTBREACHED}.",
    flag: "flag{VAULTBREACHED}",
    score: 400,
    difficulty: "expert",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["web", "pwn", "re"],
    assets: [],
  },
];

// Non-sequential side track — solving these never reveals or blocks
// anything in the main 16 (3 beginner openers + 13 sites). Seeded with
// `no` >= 900.
//
// 910+ are real artifacts from blackvault-main/range/ (the organizer's
// own pre-built RE/forensics/crypto/malware training range), copied into
// challenges/side-track/<slug>/ in this session and independently
// re-verified (each flag below was reproduced from scratch, not copied
// from that range's own README on faith). Their ORIGINAL `BV{...}` flag
// format is kept as-is rather than rebuilt/re-embedded to match this
// event's `flag{...}` convention — several are compiled binaries or a
// PNG with bytes appended past IEND, and re-embedding a new flag string
// would mean recompiling/regenerating the artifact, not just editing
// text. Noted here explicitly rather than silently shipping mixed
// formats without comment.
//
// Assets are intentionally NOT wired up as URLs yet — upload each real
// file (paths noted per entry) via /admin/uploads first, then paste the
// resulting URL into this file's `assets` array, rather than pointing at
// a path that doesn't exist on this app.
export const SIDE_TRACK: ChallengeSeed[] = [
  {
    no: 902,
    slug: "more-terminal",
    title: "More Terminal",
    question:
      "An nc-accessible service ticks every few seconds and closes every open connection on each tick — but it always says something first. Catch what it prints, and keep catching.\n\nSee docs/challenges/902-more-terminal.md for the deployed host once this is live.",
    flag: null,
    score: 50,
    difficulty: "medium",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["pwn"],
    assets: [],
  },
  {
    no: 910,
    slug: "crackme-warmup",
    title: "Crackme Warm-up",
    // File to upload: challenges/side-track/crackme-warmup/crackme1
    // (source alongside it for reference). Verified:
    // `./crackme1 letmein` -> "ACCESS GRANTED". This one's answer is a
    // plain password, not flag{}-wrapped — that's the artifact's own
    // design (see crackme1.c's own comment), kept as-is.
    question:
      "A small ELF binary wants a specific input — find it (strings, or read .rodata in a disassembler) and pass it as argv[1].",
    flag: "letmein",
    score: 50,
    difficulty: "easy",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["re"],
    assets: [],
  },
  {
    no: 911,
    slug: "cold-memory",
    // File to upload: challenges/side-track/cold-memory/memory-sample.raw
    // Verified: `strings -n6 memory-sample.raw | grep -Ei
    // 'svch0st|185\.220|telemetry|exfil'` surfaces an
    // `exfil>>QlZ7...` line; base64-decoding the part after `>>` gives
    // the flag directly.
    title: "Cold Memory",
    question:
      "A memory dump has IOCs planted in it. Grep for anything that looks like exfiltrated data, then decode what you find.",
    flag: "BV{m3m0ry_d0nt_l13}",
    score: 75,
    difficulty: "medium",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["re", "malware"],
    assets: [],
  },
  {
    no: 912,
    slug: "packed-sample",
    // File to upload: challenges/side-track/packed-sample/packed.exe
    // Verified: real UPX-packed ELF (`strings packed.exe | grep UPX`
    // confirms the packer). The flag string is readable directly via
    // plain `strings` on this particular sample without even unpacking
    // it — UPX doesn't guarantee every string stays compressed — but
    // `upx -d` to a real OEP is still the intended/instructive move
    // (see blackvault-main/range/README.md §07 for the full unpack
    // walkthrough).
    title: "Packed Sample",
    question:
      "A real UPX-packed sample is waiting to be unpacked and triaged.",
    flag: "BV{unp4ck3d_w1th_upx}",
    score: 75,
    difficulty: "medium",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["malware"],
    assets: [],
  },
  {
    no: 913,
    slug: "ciphertext-drop",
    // File to upload: challenges/side-track/ciphertext-drop/ciphertexts.txt
    // Four independently-decodable lines in the same file (caesar+7,
    // double-base64, XOR 0x42, and simple reversal) — all four verified
    // by hand, decoding respectively to BV{r0t_and_r0ll},
    // BV{b4se_st4ck}, BV{x0r_me_42}, and BV{m1rror_m1rror}. The XOR one
    // is picked as this slot's required answer; the other three are
    // free bonus practice within the same download, not separately
    // scored.
    title: "Ciphertext Drop",
    question:
      "A handful of ciphertexts, one line per cipher. Decode the XOR 0x42 one for the flag — the other three are the same idea with different ciphers, yours to practice on for free.",
    flag: "BV{x0r_me_42}",
    score: 50,
    difficulty: "easy",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["crypto"],
    assets: [],
  },
  {
    no: 914,
    slug: "stego-carve",
    // Files to upload: challenges/side-track/stego-carve/photo.png and
    // carve_me.bin. Verified: `strings photo.png | grep BV` finds
    // BV{4ft3r_1end} sitting past the PNG's IEND chunk (required
    // answer). carve_me.bin is a text file with a ZIP appended to it —
    // `unzip -p carve_me.bin` gives BV{4pp3nd3d_z1p} as a second, bonus
    // (not separately scored) flag in the same download.
    title: "Stego & Carving",
    question:
      "A PNG that looks perfectly normal isn't done after its IEND chunk. (A second file in this download has a similar trick, worth finding for free but not separately scored.)",
    flag: "BV{4ft3r_1end}",
    score: 50,
    difficulty: "easy",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["re"],
    assets: [],
  },
  {
    no: 915,
    slug: "network-forensics",
    // File to upload: challenges/side-track/network-forensics/capture.pcap
    // Verified: `strings capture.pcap | grep -E 'MZ|BV\{|DOS mode'`
    // surfaces an executable's DOS stub carved straight out of the
    // capture, with BV{c4rv3d_fr0m_http} alongside it. The original
    // range also has a second, harder DNS-exfil-decode flag
    // (BV{pcap_dn5_3xf1l} per blackvault-main/range/README.md §09) in
    // the same file, not independently re-verified here — mention it as
    // optional bonus content only, don't rely on it being exactly right
    // until someone re-checks it.
    title: "Network Forensics",
    question:
      "A real packet capture: a beacon, a DNS exfil, and an executable that was never supposed to leave the network in the clear.",
    flag: "BV{c4rv3d_fr0m_http}",
    score: 75,
    difficulty: "medium",
    site_url: null,
    unlocks_challenge_id: null,
    categories: ["malware"],
    assets: [],
  },
];
