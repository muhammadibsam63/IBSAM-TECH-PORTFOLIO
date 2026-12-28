import type { ReactNode } from "react";
import SafeImage from "@/components/ui/SafeImage";

/**
 * Device-mockup thumbnail: the project screenshot inside a laptop in the
 * centre, a phone bottom-left and a tablet bottom-right, on an amber
 * backdrop panel (Amber Black theme). The same real screenshot fills all
 * three devices. Overlay children (title text, LIVE badge) render above
 * the panel so they stay readable.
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
  const screen = (label: string) => (
    <SafeImage
      src={src}
      alt={`${title} live website screenshot on ${label}`}
      fill
      priority={priority}
      unoptimized
      sizes={sizes}
      className="device-screen object-cover object-top"
      fallbackLabel={`${title} screenshot pending`}
    />
  );

  return (
    <div
      data-device-mockup
      className={`relative aspect-[16/11] w-full overflow-hidden rounded-[22px] border border-line shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] ${className}`}
      style={{
        background:
          "radial-gradient(90% 90% at 50% 0%, rgba(245,158,11,0.34), transparent 62%), linear-gradient(150deg, #2a1704 0%, #170d03 52%, #0d0702 100%)",
      }}
    >
      <span aria-hidden className="bg-grid-fine pointer-events-none absolute inset-0 opacity-60" />
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[6%] h-[62%] w-[72%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.28),transparent_68%)] blur-2xl"
      />

      {/* Laptop / monitor — centre */}
      <div aria-hidden data-device="laptop" data-depth="1" className="absolute left-1/2 top-[9%] w-[66%] -translate-x-1/2">
        <div className="relative aspect-[16/10] overflow-hidden rounded-t-[10px] border-[5px] border-[#1c1c1e] bg-black shadow-[0_30px_60px_-24px_rgba(0,0,0,0.95)] sm:border-[7px]">
          {screen("laptop")}
          <span className="absolute left-1/2 top-[3px] h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-white/35" />
        </div>
        <div className="relative mx-[-4%] h-[9px] rounded-b-[10px] rounded-t-[2px] bg-gradient-to-b from-[#3a3a3c] to-[#171717] shadow-[0_18px_28px_-12px_rgba(0,0,0,0.9)] sm:h-[12px]">
          <span className="absolute left-1/2 top-0 h-[3px] w-[16%] -translate-x-1/2 rounded-b-md bg-black/50" />
        </div>
      </div>

      {/* Phone — bottom-left */}
      <div
        aria-hidden
        data-device="phone" data-depth="2.2" className="absolute bottom-[15%] left-[5%] w-[15%] min-w-[44px] max-w-[104px]"
      >
        <div className="relative aspect-[9/19] overflow-hidden rounded-[16%] border-[4px] border-[#1c1c1e] bg-black shadow-[0_26px_44px_-18px_rgba(0,0,0,0.95)] sm:border-[5px]">
          {screen("phone")}
          <span className="absolute left-1/2 top-[4px] h-[4px] w-[34%] -translate-x-1/2 rounded-full bg-black/85" />
        </div>
      </div>

      {/* Tablet — bottom-right */}
      <div
        aria-hidden
        data-device="tablet" data-depth="1.6" className="absolute bottom-[15%] right-[4%] w-[27%] min-w-[84px] max-w-[196px]"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[7%] border-[5px] border-[#1c1c1e] bg-black shadow-[0_26px_44px_-18px_rgba(0,0,0,0.95)] sm:border-[6px]">
          {screen("tablet")}
          <span className="absolute left-1/2 top-[3px] h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-white/35" />
        </div>
      </div>

      {children}
    </div>
  );
}
