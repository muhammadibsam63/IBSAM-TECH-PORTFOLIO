import localFont from "next/font/local";

// Self-hosted copies of the same Google Fonts families. Keeping the files in
// the repository lets the production build finish without network access to
// fonts.googleapis.com.

export const spaceGrotesk = localFont({
  src: "../fonts/space-grotesk-latin-300-700.woff2",
  weight: "300 700",
  style: "normal",
  display: "swap",
  variable: "--font-space-grotesk",
});

export const sora = localFont({
  src: "../fonts/sora-latin-300-700.woff2",
  weight: "300 700",
  style: "normal",
  display: "swap",
  variable: "--font-sora",
});

export const inter = localFont({
  src: "../fonts/inter-latin-100-900.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
});

export const spaceMono = localFont({
  src: [
    { path: "../fonts/space-mono-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/space-mono-latin-700.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-space-mono",
});

// Editorial serif used for italic counterpoints to the grotesk display face.
export const instrumentSerif = localFont({
  src: [
    { path: "../fonts/instrument-serif-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  display: "swap",
  variable: "--font-instrument-serif",
});

export const jetbrainsMono = localFont({
  src: "../fonts/jetbrains-mono-latin-400-700.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-jetbrains-mono",
});
