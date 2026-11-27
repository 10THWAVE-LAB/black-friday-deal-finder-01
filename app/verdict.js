// Verdict badges: what each verdict means, and the short evidence line
// shown on the card. The verdict is a judgement on the sources, never a
// promise that the price will still be there when the shopper clicks.

export const VERDICTS = {
  "NEW LOW": "Lowest price the sources report this season.",
  "STRONG DEAL": "A big, well-evidenced saving.",
  "ROUTINE": "A real cut, but a small one — buy for the item, not the saving.",
};

export function verdictClass(verdict) {
  if (verdict === "NEW LOW") return "verdict-low";
  if (verdict === "STRONG DEAL") return "verdict-strong";
  return "verdict-routine";
}

export function verdictNote(verdict) {
  return VERDICTS[verdict] || "";
}
