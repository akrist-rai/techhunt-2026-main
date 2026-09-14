type Briefing = { mission: string; notes: string[] };

// Player-facing case-file context. These guide investigation without
// disclosing flags, answers, or a complete decoding method.
const BRIEFINGS: Record<number, Briefing> = {
  0: { mission: "Listen closely: this opening record establishes the investigation.", notes: ["Keep notes on recurring names, places, and numbers."] },
  1: { mission: "Establish the true identity of the anonymous archive file.", notes: ["Preserve the original before renaming it.", "A file's bytes are more reliable than its label."] },
  2: { mission: "Trace the locations hidden in the evidence and find their shared pattern.", notes: ["Inspect image information beyond the visible canvas.", "Keep coordinate lists in their recorded order."] },
  3: { mission: "Find the structure inside the static and turn the signal into something readable.", notes: ["Count the evidence before choosing a decoder.", "The physical handout and digital attachment belong to one case."] },
  4: { mission: "Separate deliberate encoding from noise in the recovered message.", notes: ["Work from a copy.", "Do not execute unknown material until you understand it."] },
  5: { mission: "Study the physical evidence for the layer easiest to overlook.", notes: ["Compare strong marks with faint, mirrored, folded, or repeated details.", "Record intermediate words exactly."] },
  6: { mission: "Work through the sealed evidence one layer at a time.", notes: ["Identify every extracted file afresh.", "One extraction should lead to the next clue, not a guess."] },
  7: { mission: "Reach the service described by the case and observe how it responds.", notes: ["Use only event-supplied connection details.", "Keep terminal output and timing observations."] },
  8: { mission: "Examine the boundaries described in the record.", notes: ["This file may be updated by authorized event staff."] },
  9: { mission: "Use your assigned shell environment to investigate the boundary in this case.", notes: ["Your sandbox belongs only to your team.", "Record permissions and program behavior before changing anything."] },
  10: { mission: "Look for the repeated design that turns a whisper into evidence.", notes: ["Compare structure, not only words.", "Keep prior case notes nearby."] },
  11: { mission: "This record marks an unfinished part of the archive.", notes: ["Check event announcements for authorized updates."] },
};

export function getBriefing(no: number): Briefing {
  return BRIEFINGS[no] ?? {
    mission: "Review the evidence carefully and preserve your working notes.",
    notes: ["Follow only evidence supplied through the event platform."],
  };
}
