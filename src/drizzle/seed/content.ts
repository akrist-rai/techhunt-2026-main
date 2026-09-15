import type { questionTable, assetTable } from "@/drizzle/schema";

type QuestionInsert = typeof questionTable.$inferInsert;
type AssetSeed = Omit<typeof assetTable.$inferInsert, "question_id">;

export type ChapterSeed = QuestionInsert & { assets: AssetSeed[] };

// TechHunt 2026 story content — transcribed directly from
// `techhunt_2026/TechHunt '25/main story/` (the canonical, currently-drafted
// narrative), cross-checked against the actual downloaded puzzle assets in
// `drive-download-20260913T181351Z-1-001/` and the already-built pwn
// challenge source in `docs/archive/techhunt-2025/`.
//
// IMPORTANT — a correction made while building this seed: the Notion
// index's "Flags" list has chapter 10's flag blank and a separate
// "11. Epicaricacy" entry, which earlier research read as a missing
// 11th/finale chapter. But chapter 10's own file ("10. The Endless
// Whisper") ends with an explicit "flag: Epicaricacy" line — that's a
// mis-numbering in the index, not a real 11th chapter.
//
// Chapters 0-10 are the original drafted material. Chapter 8's challenge
// (robots.txt/noscript, see src/app/(dash)/archive/) and chapters 11-12
// (the finale — see challenges/11-ten-locks-one-key/ and
// challenges/12-the-confession/) were designed afterward to close the
// "thirteen pieces of the truth" promise from the intro: 0 is the
// prologue, 1-10 are ten collected pieces, 11-12 bring the story to a
// close. Bonus 901/902 remain separate, non-sequential stubs below.
export const CHAPTERS: ChapterSeed[] = [
  {
    no: 0,
    title: "Introduction",
    question:
      "Audio Clip 0 (Anaya):\n\n\"I'm Anaya, and if you're hearing this, it means I trusted you enough to share my trail. You may think this is just a game, but the stakes are real. Find the clues I've left, uncover the truth, and expose those who hide in the shadows. Be warned: they will try to stop you. If you can find the 13 pieces of the truth, the bigger picture will be revealed... Find me.\"",
    flag: null,
    score: 0,
    assets: [],
  },
  {
    no: 1,
    title: "The Faceless Archive",
    question:
      "Audio Clip 1:\n\nIt was late… the archives smelled of dust and forgotten cries. My eyes fell upon a case file. Not the kind you keep neatly labeled — no, this one had no name, no cover, no face. Just a blank shell. But if only I could label it.. find its extension perhaps.\n\nTen years ago, my classmate Anaya vanished. People wrote it off as a ghost story, a whisper swallowed by time. But something about it lingered. A trail. A shadow. And then I found them: thirteen discs. Each one carried fragments of pain, each one a piece of the path she carved before disappearing.\n\nI couldn't let it go. So I followed. I followed across thirteen shadows.",
    flag: "Paranoia",
    score: 100,
    assets: [
      {
        name: "the_faceless_archive.gif",
        url: "/story-assets/01-faceless-archive/the_faceless_archive.gif",
        type: "image",
        downloadable: true,
      },
    ],
  },
  {
    no: 2,
    title: "Lines between the Lost",
    question:
      "The picture looks still, but stillness deceives. Nothing about her was ever simple. Every surface hid a trail, every silence concealed a pattern. Places leave scars the way people do — names scattered like fragments, waiting to be connected.\n\nCities. Lines. Paths. You can almost see it when you step back… the outline of a truth no one else bothered to draw.\n\nShe had her favorite places, the quiet corners where the world never asked questions. I made a list of them — each a shadow on the wall. If she was anywhere, it would be in one of those places.",
    flag: "Lacunae",
    score: 150,
    assets: [
      {
        name: "lies_between_the_lost.jpg",
        url: "/story-assets/02-lines-between-the-lost/lies_between_the_lost.jpg",
        type: "image",
        downloadable: true,
      },
      {
        name: "coordinates_ahmedabad.txt",
        url: "/story-assets/02-lines-between-the-lost/2A432B7E8F8543D09055B472687F282E.txt",
        type: "zip",
        downloadable: true,
      },
      {
        name: "coordinates_mumbai.txt",
        url: "/story-assets/02-lines-between-the-lost/4C38180182CA472E80B849A180780F5C.txt",
        type: "zip",
        downloadable: true,
      },
      {
        name: "coordinates_kochi.txt",
        url: "/story-assets/02-lines-between-the-lost/A5BEB4D06E3B40B1A5CEF564A6EF32A4.txt",
        type: "zip",
        downloadable: true,
      },
      {
        name: "coordinates_patna.txt",
        url: "/story-assets/02-lines-between-the-lost/BC2127CDF1694E9BA3BAA690321CFF23.txt",
        type: "zip",
        downloadable: true,
      },
      {
        name: "coordinates_rajasthan.txt",
        url: "/story-assets/02-lines-between-the-lost/C7E8E623C0D9478396986B779B6CDBC5.txt",
        type: "zip",
        downloadable: true,
      },
      {
        name: "coordinates_pune.txt",
        url: "/story-assets/02-lines-between-the-lost/D55D6BF76F184FA98F85379892670F5E.txt",
        type: "zip",
        downloadable: true,
      },
      {
        name: "coordinates_dubai.txt",
        url: "/story-assets/02-lines-between-the-lost/FB8CBD7FC59E4600963F81EA471E272E.txt",
        type: "zip",
        downloadable: true,
      },
    ],
  },
  {
    no: 3,
    title: "Fragments in Static",
    question:
      "I stayed at the station. Files, photographs, dead ends… they consumed me. The clock struck past midnight, and yet, I couldn't leave. My wife called — I didn't answer. The file demanded me. Her face demanded me. Each piece of data looked the same… But when I stepped back, the pattern whispered something more — the answer lies in a place where order is born from switches.\n\nShe couldn't have strayed far. That was never her way. She clung to the familiar, rooted in places that spoke her language. Western streets, foreign crowds — she had no love for them, no trust. Her disdain for that world kept her orbit small. Which meant I only had to search the old circles, the paths she'd already walked, not too far from me. It has to be within Asia.\n\nTell me, do you ever feel a ghost staring at you from the paper you read?\n\n(Physical challenge — a printed sheet is handed out at the venue alongside the downloadable file below.)",
    flag: "Phantasm",
    score: 150,
    assets: [
      {
        name: "fragments_in_the_static.txt",
        url: "/story-assets/03-fragments-in-static/fragments_in_the_static.txt",
        type: "zip",
        downloadable: true,
      },
    ],
  },
  {
    no: 4,
    title: "Truth In Lies",
    question:
      "Thirteen. Always thirteen. Thirteen steps in the alley she was last seen. Thirteen fingerprints smudged on glass. Thirteen pills scattered in her friend's drawer. A pattern… or a curse. Sometimes I think the world wanted her gone, and I was chosen to unearth her.\n\nThey said her trail ended somewhere in the East, but trails don't end — they fade, they shift. What I found wasn't her voice, not exactly, but echoes of it — warped, twisted into nonsense. Words that meant nothing until they meant too much. Like someone trying to speak through noise, bending language until it became unrecognizable. Each gap between the sounds felt deliberate — like silence itself was carrying her message.\n\nMaybe that's what she became — a ghost written between lines, hidden where no one looks. I just hope I can still hear her before the silence does.",
    flag: "Anhedonia",
    score: 200,
    assets: [
      {
        name: "payload.jsfuck.js — TODO: the writing team's JSFuck payload file hasn't been supplied yet",
        url: "/story-assets/TODO-not-yet-supplied",
        type: "url",
        downloadable: false,
      },
    ],
  },
  {
    no: 5,
    title: "Broken Light Trails",
    question:
      "The longer I studied her trail, the more certain I felt she had never left. The sounds, the pauses… they belonged here, to streets I knew too well. Not distant. Close.\n\nHer voice circled a place she once loved — where neon lights still hum and machines blink in restless rhythm, swallowing coins and time in equal measure. That place was her kind of chaos — loud enough to hide secrets, bright enough to make them look harmless. If there's a key to her silence, it's buried somewhere in that glow.\n\nShe never spoke straight. Her meaning moved in mirrored steps — one thought hiding behind another, always turning, always folding. And just when I thought I had it, she'd shift the tone — three beats off, like a melody slightly out of sync, enough to make you question what you heard.\n\nIn the quiet between the noise, I found traces — faint, almost invisible. The kind people overlook, tucked where no one bothers to look twice. But that's her way. She leaves her truth in the places most forget to check. And I think… she's still waiting there.\n\n(Physical challenge — arcade-themed printout, key: \"Palimpsest\")",
    flag: "Oneirophrenia",
    score: 200,
    assets: [],
  },
  {
    no: 6,
    title: "The Suffocated Truth",
    question:
      "They told me to stop digging. That some truths deserve the mercy of being buried. But I can't. Not when her shadow breathes beneath my skin, whispering through every heartbeat that I'm not done yet.\n\nWhat I found seemed harmless — a shard of memory, weightless, meaningless. But the more I turned it in my hands, the more it unfolded. Layers upon layers, stitched together with lies and silence. Each one came away like dead skin — fragile, bitter, alive for only a moment before it gave way to the next.\n\nAnd the deeper I went, the more I realized it wasn't her I was uncovering — it was me. Every peel, every cut, every truth I clawed free left me smaller. Hollower. I don't know what waits at the final layer… but I'm terrified it might be nothing at all.",
    flag: "Dissonance",
    score: 250,
    assets: [
      {
        name: "nested_archive.7z",
        url: "/story-assets/06-suffocated-truth/nested_archive.7z",
        type: "zip",
        downloadable: true,
      },
    ],
  },
  {
    no: 7,
    title: "A Hollow Equation",
    question:
      "The deeper I dig, the less I find her… and the more I feel myself slipping away.\n\nI thought I was unearthing her secrets, but it's me that's coming apart — layer by layer.\n\nHer traces weren't just hidden. They were arranged — like she wanted to be found, but only by someone willing to lose everything to do it.\n\nEvery clue folds in on itself. Every answer points back to me.\n\nI haven't slept in days. The coffee's gone cold, the walls hum with her silence. Sarah called again — I couldn't answer. The kids' voices on the machine sound like memories from another life.\n\nNine times I thought I was close. Nine times the trail turned, cutting deeper. Maybe she didn't vanish. Maybe she became the spaces between things — the quiet that waits when the screen goes dark.\n\nNow there's one final piece. Not in the files. Not in the noise. Somewhere I have to reach, not search.\n\nThe cursor blinks, waiting — mocking — asking what I'm really trying to find.\n\nWhen I finally uncover what's left… will it be her truth? Or mine?\n\n(last answer: \"nihilism\" — this chapter's own service must be reached, not just downloaded)",
    flag: "Monomania",
    score: 250,
    assets: [
      {
        name: "connection info — TODO: infra not deployed for local/dev builds",
        url: "TBD — this chapter's live service isn't stood up outside the real event infra",
        type: "url",
        downloadable: false,
      },
    ],
  },
  {
    no: 8,
    title: "After Laughter Died",
    question:
      "The house doesn't sound the same anymore. No footsteps. No laughter. Just the hum of lights and the ghost of voices that used to wait for me.\n\nSarah left quietly — no door slammed, no goodbye. Just a note on the table, unsigned. Maybe that's what broke me. All my life, I've chased what's hidden behind names, and now I can't stop staring at the ones that aren't there.\n\nI walk old streets again — every locked gate feels like it's waiting for the right whisper. But sometimes, if you knock just right, the walls answer back. She left traces in places neither fully open nor closed — liminal corners where two worlds almost touch. I had to check the thresholds where the builders rest, between the old syntax and the new intelligence.\n\nSarah keeps the kids away now. Says I've lost myself in ghosts. Maybe she's right. But ghosts don't ruin lives — people do. And somewhere, beneath all this static and silence, I can still feel her shadow smiling. Anaya.",
    flag: "Sonder",
    score: 250,
    assets: [
      {
        name: "an old listing",
        url: "/archive/threshold",
        type: "url",
        downloadable: false,
      },
    ],
  },
  {
    no: 9,
    title: "When Boundaries Break",
    question:
      "They told me the lines would keep me safe. That boundaries exist for a reason. But lines blur when you stare at them too long, and safety is only a word people use to calm themselves.\n\nShe never respected those lines. She slipped past them in ways I couldn't explain — a name where it didn't belong, a trace hidden inside another. Small things, but they spread. They always spread.\n\nNow I feel it in myself. Thoughts that don't stay where they should. Memories spilling into places they were never meant to touch. I can't tell if I'm following her across those fractures, or if she's been waiting for me on the other side all along.\n\nA binary is waiting for you below — willing to lend you its name, if you can make it stumble the right way. Download it. Run it. Find what it isn't supposed to say.",
    flag: "Disinhibition",
    score: 400,
    assets: [
      {
        name: "main",
        url: "/story-assets/09-when-boundaries-break/main",
        type: "zip",
        downloadable: true,
      },
    ],
  },
  {
    no: 10,
    title: "The Endless Whisper",
    question:
      "I told her the world would know. That I had come looking. That if anything happened to me, her name would burn through every report, every headline. From that day on, her life would be stitched with suspicion — every door a question, every whisper a wound.\n\nBut words fade, and people forget. So I made sure the truth wouldn't depend on me alone. I taught it to repeat itself — cold, exact, unfeeling. It speaks only in patterns, but anyone who listens closely will hear what I meant. Not through words… but through design.\n\nI wanted her to feel the kind of suffering I had learned to carry… to understand it the way I did.",
    flag: "Epicaricacy",
    score: 300,
    assets: [],
  },
  {
    no: 11,
    title: "Ten Locks, One Key",
    question:
      "Ten pieces. I have ten pieces of her now, and each one felt like nothing on its own — a word scrawled where I least expected it, dismissed the moment I found it. But I kept them. All of them. And when I finally laid them out side by side, in the order I found them, I realized I hadn't been collecting scraps. I'd been building a key.\n\nTen words. Ten locks. Read only their first letters, in the order I found them, and you'll have what she actually left me — buried under a language even I almost didn't recognize at first.\n\nWhatever this key opens, I don't think it was meant for me. I think it was meant for whoever came looking after I couldn't anymore.",
    flag: "Hiraeth",
    score: 350,
    assets: [
      {
        name: "ciphertext.txt",
        url: "/story-assets/11-ten-locks-one-key/ciphertext.txt",
        type: "zip",
        downloadable: true,
      },
    ],
  },
  {
    no: 12,
    title: "Thirteen Pieces",
    question:
      "She told me where to look, in the end. Not in words — in a handshake. A conversation between two machines that thought no one was listening, agreeing on a secret the way she and I once agreed on everything without saying it out loud.\n\nI captured it. All of it. The curve they shook hands over was smaller than either of them realized — small enough that I could walk every point on it myself, by hand, until I found the one number that mattered.\n\nWhat's inside, once you've broken that handshake, isn't a location. It's an admission. Mine, not hers. I have to read it before I can decide whether to keep looking, or to finally stop.\n\nThe capture is attached, along with a page from her notebook. Recover the shared secret. Decrypt what's inside. And when you're done — ask yourself if you were ever finding her, or just finding patterns you wanted to see.",
    flag: "Apophenia",
    score: 450,
    assets: [
      {
        name: "chapter12.pcap",
        url: "/story-assets/12-the-confession/chapter12.pcap",
        type: "zip",
        downloadable: true,
      },
      {
        name: "notebook_page.txt",
        url: "/story-assets/12-the-confession/notebook_page.txt",
        type: "zip",
        downloadable: true,
      },
    ],
  },
  {
    // A real, final, flag-bearing chapter — not a technical placeholder.
    // Two reasons it exists: (1) userTable.progress has a foreign key into
    // questionTable.no, so advancing past chapter 12 needs a chapter 13 to
    // land on or the final flag submission itself fails; (2) the intro's
    // "13 pieces of the truth" promise reads most literally as 13
    // flag-bearing chapters, which 1-13 now are exactly.
    no: 13,
    title: "What's Left",
    question:
      "The confession didn't name a place. It named a feeling — hers, then mine, layered so close together by the end I couldn't tell where one stopped and the other started.\n\nI never filed a report. There was nothing left to report. She wasn't missing. She'd just finally stopped being findable by someone who only knew how to look for patterns.\n\nI closed the file today. Not because I found her. Because I finally understood I wasn't looking for Anaya anymore. I was looking for a reason to keep looking.\n\nThirteen pieces. Thirteen years, maybe, if I'm honest about when this really started. I'm done chasing shadows down a well of my own making. Whatever this feeling is — the quiet after, the first steady breath in a decade — I think it's the last piece I needed. The word for it is written on the case file's final tab, in her handwriting, like she knew exactly how this would end.\n\nSolace.",
    flag: "Solace",
    score: 100,
    assets: [],
  },
];

// The two "First Fucks" bonus challenges — non-sequential, per the Notion
// brainstorm doc. Seeded with `no` >= 900, well outside the main sequential
// range so flagSubmit.ts's progress gate never applies to them — see
// bonusFlagSubmit.ts, which handles their submissions instead, and
// src/app/(dash)/questions/bonus/ (not the main Act grid).
export const BONUS: ChapterSeed[] = [
  {
    no: 901,
    title: "Secret Cookie",
    question:
      "A flag is encrypted and stored in an HTTP cookie. Decrypt it — or find a faster way in. Visit the page below to get started.",
    flag: "Impostor",
    score: 50,
    assets: [
      {
        name: "secret cookie",
        url: "/bonus/secret-cookie",
        type: "url",
        downloadable: false,
      },
    ],
  },
  {
    no: 902,
    title: "More Terminal",
    question:
      "An nc-accessible service ticks every 5 seconds and closes every open connection on each tick — but it always says something first. Catch what it prints, and keep catching.\n\nLocal dev: nc localhost 9021\nLive event: see docs/challenges/902-more-terminal.md for the deployed host.",
    flag: "Vigilance",
    score: 50,
    assets: [],
  },
];
