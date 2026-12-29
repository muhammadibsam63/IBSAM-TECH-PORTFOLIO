import type { ReactNode } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { PHONE_THUMBNAILS } from "@/lib/phone-thumbnails";

/**
 * Per-project focal point for the laptop cover-crop, tuned so the
 * headline/main visual stays cleanly framed.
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
 * Device-mockup thumbnail matching Muhammad's reference composition:
 * a clean light-grey studio panel, a large laptop centred with a thin
 * dark bezel and visible base, a smartphone overlapping the
 * bottom-left and a portrait tablet overlapping the bottom-right.
 * Every screen is filled edge-to-edge with the project's real
 * screenshot — laptop focal cover-crop, phone/tablet the purpose-made
 * portrait crop — no letterbox bars, no cut headline. A faint amber
 * tint in the corner ties the light panel to the Amber Black theme.
 * Overlay children (title chip, LIVE badge) render above the panel.
 *
 * Positioning note: devices are placed with explicit left/right
 * offsets, never translate centring — GSAP animates transform on
 * [data-device] for the float, and a Tailwind translate utility
 * combined with GSAP's xPercent pushed the laptop out of the panel
 * on mobile.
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
  const portrait = PHONE_THUMBNAILS[title] ?? src;
  const screen = (label: "laptop" | "phone" | "tablet") => (
    <SafeImage
      src={label === "laptop" ? src : portrait}
      alt={`${title} live website screenshot on ${label}`}
      fill
      priority={priority}
      unoptimized
      sizes={sizes}
      className="device-screen object-cover"
      style={{
        objectPosition:
          label === "laptop"
            ? (FOCAL[title] ?? "50% 42%")
            : label === "tablet"
              ? "50% 22%"
              : "50% 50%",
      }}
      fallbackLabel={`${title} screenshot pending`}
    />
  );

  return (
    <div
      data-device-mockup
      className={`relative aspect-[10/9] w-full overflow-hidden rounded-[22px] border border-black/10 shadow-[0_40px_90px_-45px_rgba(0,0,0,0.85)] sm:aspect-[16/11] ${className}`}
      style={{
        background:
          "radial-gradient(70% 60% at 88% 0%, rgba(245,158,11,0.10), transparent 60%), linear-gradient(165deg, #f5f5f3 0%, #e9e9e7 52%, #dbdbd8 100%)",
      }}
    >
      {/* Soft studio floor shadow under the devices */}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-[2.5%] left-[7%] h-[7%] w-[86%] rounded-[100%] bg-[radial-gradient(ellipse,rgba(0,0,0,0.28),transparent_70%)] blur-md"
      />

      {/* Laptop — centre, large, thin dark bezel + visible base */}
      <div
        aria-hidden
        data-device="laptop"
        data-depth="1"
        className="absolute left-[9%] top-[5%] z-[1] w-[82%] sm:left-[14%] sm:top-[7%] sm:w-[72%]"
      >
        <div className="rounded-t-[13px] bg-[#141414] p-[1.7%] pb-[2.4%] shadow-[0_34px_50px_-26px_rgba(0,0,0,0.55)] ring-1 ring-black/30">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] bg-white">
            {screen("laptop")}
            <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.10),transparent_42%)]" />
          </div>
        </div>
        {/* Base / stand */}
        <div className="relative mx-[-3.5%] h-[8px] rounded-b-[9px] rounded-t-[2px] bg-gradient-to-b from-[#3d3d3d] via-[#232323] to-[#101010] shadow-[0_16px_24px_-12px_rgba(0,0,0,0.6)] sm:h-[11px]">
          <span className="absolute left-1/2 top-0 h-[3px] w-[15%] -translate-x-1/2 rounded-b-md bg-black/60" />
        </div>
      </div>

      {/* Phone — overlapping bottom-left, full mobile screenshot */}
      <div
        aria-hidden
        data-device="phone"
        data-depth="2.2"
        className="absolute bottom-[3.5%] left-[4%] z-[2] w-[19%] min-w-[54px] max-w-[112px] sm:left-[4.5%] sm:w-[16.5%]"
      >
        <div
          className="bg-[#141414] p-[4.5%] shadow-[0_28px_40px_-18px_rgba(0,0,0,0.6)] ring-1 ring-black/30"
          style={{ borderRadius: "15% / 7.5%" }}
        >
          <div
            className="relative aspect-[9/19] overflow-hidden bg-white"
            style={{ borderRadius: "11% / 5.5%" }}
          >
            {screen("phone")}
            <span className="absolute left-1/2 top-[3px] h-[4px] w-[34%] -translate-x-1/2 rounded-full bg-black/85" />
            <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.10),transparent_45%)]" />
          </div>
        </div>
      </div>

      {/* Tablet — overlapping bottom-right, portrait like the reference */}
      <div
        aria-hidden
        data-device="tablet"
        data-depth="1.6"
        className="absolute bottom-[3.5%] right-[3.5%] z-[2] w-[27%] min-w-[92px] max-w-[196px] sm:right-[4%] sm:w-[24%]"
      >
        <div
          className="bg-[#141414] p-[4%] shadow-[0_28px_40px_-18px_rgba(0,0,0,0.6)] ring-1 ring-black/30"
          style={{ borderRadius: "7% / 5.5%" }}
        >
          <div
            className="relative aspect-[3/4] overflow-hidden bg-white"
            style={{ borderRadius: "4.5% / 3.5%" }}
          >
            {screen("tablet")}
            <span className="absolute left-1/2 top-[3px] h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-black/40" />
            <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.10),transparent_45%)]" />
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}
