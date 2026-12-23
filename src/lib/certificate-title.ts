/**
 * Short display names for certificates. The full official title stays in the
 * data (alt text, issuer/detail lines, CV, admin) — only the big showcase
 * heading and thumbnail overlay use the short form so long credential names
 * do not dominate the layout.
 */
const SHORT_TITLES: Array<{ match: RegExp; short: string }> = [
  { match: /az-104/i, short: "Microsoft AZ-104" },
  { match: /google ai professional/i, short: "Google AI Professional" },
  { match: /google ai for research/i, short: "Google AI Research" },
  { match: /saylani coding night/i, short: "Saylani Coding Night" },
];

export function shortCertificateTitle(title: string): string {
  const clean = title.trim();
  for (const { match, short } of SHORT_TITLES) {
    if (match.test(clean)) return short;
  }
  // Generic fallback: drop parentheticals and trailing descriptors, then
  // keep at most four words so any future long title stays tidy.
  const stripped = clean
    .replace(/\([^)]*\)/g, "")
    .replace(/\s*[—–-]\s*(certificate|certification|preparation|participation).*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  const words = stripped.split(" ").filter(Boolean);
  return words.length > 4 ? words.slice(0, 4).join(" ") : stripped || clean;
}
