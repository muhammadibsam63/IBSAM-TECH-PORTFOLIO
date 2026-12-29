import type { ReactNode } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { PHONE_THUMBNAILS } from "@/lib/phone-thumbnails";

/**
 * Per-project focal point for laptop/tablet cover-crops, tuned so the
 * headline/main visual stays cleanly framed in both frames.
 */
const FOCAL: Record<string, string> = {
  "SMIT BOOTCAMP": "32% 38%",
  "FreelanceHub X": "34% 42%",
  "Trimora Traders": "38% 45%",
  AeroTrip: "62% 40%",
  FOODBRIDGE: "36% 42%",
  "APEX VELOCITY": "50% 46%",
};

/**
 * Device-mockup thumbnail: the project screenshot inside a large laptop
 * in the centre, a phone overlapping the bottom-left corner and a tablet
 * overlapping the bottom-right, on an amber backdrop panel (Amber Black
 * theme). The same real screenshot fills all three devices. Overlay
 * children (title text, LIVE badge) render above the panel.
 *
 * Positioning note: devices are placed with explicit left/right offsets,
 * never translate centring — GSAP animates transform on [data-device]
 * for the float, and a Tailwind translate utility combined with GSAP's
 * xPercent pushed the laptop out of the panel on mobile.
 */
export default function DeviceMockup({
  src,
  title,
  priority = false,
  sizes,
  children,
  className = "",
}: {
  src: unknown;
  title: string;
  priority?: boolean;
  sizes?: string;
  children?: ReactNode;
  className?: string;
}) {
  /*
   * Screenshot fitting v2: every screen fills edge-to-edge (cover), no
   * letterbox bars. Laptop/tablet cover-crop around a per-project focal
   * point; the tall phone frame uses a purpose-made 9:19 portrait crop
   * of the same screenshot (headline/visual cleanly framed) when one
   * exists for the project, falling back to a focal cover-crop.
   */
  const screen = (label: "laptop" | "phone" | "tablet") => (
    <SafeImage
      src={label === "phone" ? (PHONE_THUMBNAILS[title] ?? src) : src}
      alt={`${title} live website screenshot on ${label}`}
      fill
      priority={priority}
      unoptimized
      sizes={sizes}
      className="device-screen object-cover"
      style={{ objectPosition: label === "phone" ? "50% 50%" : (FOCAL[title] ?? "50% 42%") }}
      fallbackLabel={`${title} screenshot pending`}
    />
  );

  return (
    <div
      data-device-mockup
      className={`relative aspect-[10/9] w-full overflow-hidden rounded-[22px] border border-line shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] sm:aspect-[16/11] ${className}`}
      style={{
        background:
          "radial-gradient(90% 90% at 50% 0%, rgba(245,158,11,0.34), transparent 62%), linear-gradient(150deg, #2a1704 0%, #170d03 52%, #0d0702 100%)",
      }}
    >
      <span aria-hidden className="bg-grid-fine pointer-events-none absolute inset-0 opacity-60" />
      <span
        aria-hidden
        className="pointer-events-none absolute left-[14%] top-[4%] h-[62%] w-[72%] rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.28),transparent_68%)] blur-2xl"
      />
      {/* Floor glow under the devices */}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-[13%] left-[10%] h-[10%] w-[80%] rounded-[100%] bg-[radial-gradient(ellipse,rgba(245,158,11,0.35),transparent_70%)] blur-xl"
      />

      {/* Laptop / monitor — centre, large and clearly visible */}
      <div aria-hidden data-device="laptop" data-depth="1" className="absolute left-[9%] top-[6%] z-[1] w-[82%] sm:left-[16%] sm:top-[8%] sm:w-[68%]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-t-[12px] border-[5px] border-[#1c1c1e] bg-black shadow-[0_30px_60px_-24px_rgba(0,0,0,0.95)] ring-1 ring-white/10 sm:border-[7px]">
          {screen("laptop")}
          <span className="absolute left-1/2 top-[3px] h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-white/35" />
          <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.14),transparent_42%)]" />
        </div>
        <div className="relative mx-[-4%] h-[9px] rounded-b-[10px] rounded-t-[2px] bg-gradient-to-b from-[#3a3a3c] to-[#171717] shadow-[0_18px_28px_-12px_rgba(0,0,0,0.9)] sm:h-[12px]">
          <span className="absolute left-1/2 top-0 h-[3px] w-[16%] -translate-x-1/2 rounded-b-md bg-black/50" />
        </div>
      </div>

      {/* Phone — overlapping bottom-left */}
      <div
        aria-hidden
        data-device="phone" data-depth="2.2" className="absolute bottom-[17%] left-[4%] z-[2] w-[17%] min-w-[52px] max-w-[104px] sm:bottom-[15%] sm:left-[5%] sm:w-[15%]"
      >
        <div className="relative aspect-[9/19] overflow-hidden rounded-[16%] border-[4px] border-[#1c1c1e] bg-black shadow-[0_26px_44px_-18px_rgba(0,0,0,0.95)] ring-1 ring-white/10 sm:border-[5px]">
          {screen("phone")}
          <span className="absolute left-1/2 top-[4px] h-[4px] w-[34%] -translate-x-1/2 rounded-full bg-black/85" />
          <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.12),transparent_45%)]" />
        </div>
      </div>

      {/* Tablet — overlapping bottom-right */}
      <div
        aria-hidden
        data-device="tablet" data-depth="1.6" className="absolute bottom-[17%] right-[3%] z-[2] w-[31%] min-w-[96px] max-w-[196px] sm:bottom-[15%] sm:right-[4%] sm:w-[27%]"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[7%] border-[5px] border-[#1c1c1e] bg-black shadow-[0_26px_44px_-18px_rgba(0,0,0,0.95)] ring-1 ring-white/10 sm:border-[6px]">
          {screen("tablet")}
          <span className="absolute left-1/2 top-[3px] h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-white/35" />
          <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.12),transparent_45%)]" />
        </div>
      </div>

      {children}
    </div>
  );
}
