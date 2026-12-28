import SafeImage from "@/components/ui/SafeImage";
import { focalToPosition } from "@/lib/images";
import { PORTRAIT_CUTOUT } from "@/lib/portrait-cutout";

type PortraitProps = {
  variant?: "hero" | "about" | "contact";
  className?: string;
  priority?: boolean;
  src?: string | null;
  /** "center" or a "x% y%" focal point from the profile cropper. */
  focus?: string;
};

const captions: Record<NonNullable<PortraitProps["variant"]>, string> = {
  hero: "Karachi, PK — 24.8607° N",
  about: "Portrait / working notes",
  contact: "Available for internship",
};

/**
 * The published photograph is used when the profile has one, falling back to
 * the bundled portrait file. An unusable path renders an intentional plate
 * instead of a broken image.
 */
export default function Portrait({
  variant = "hero",
  className = "",
  priority,
  src = null,
  focus = "center",
}: PortraitProps) {
  return (
    <figure className={`relative overflow-hidden border border-line bg-[#1a0f04] ${className}`}>
      <span className="pointer-events-none absolute left-0 top-0 z-20 h-4 w-4 border-l border-t border-accent" />
      <span className="pointer-events-none absolute right-0 top-0 z-20 h-4 w-4 border-r border-t border-accent" />
      <span className="pointer-events-none absolute bottom-0 left-0 z-20 h-4 w-4 border-b border-l border-accent" />
      <span className="pointer-events-none absolute bottom-0 right-0 z-20 h-4 w-4 border-b border-r border-accent" />
      <span className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,transparent_55%,rgba(5,5,5,0.75))]" />
      <span className="pointer-events-none absolute inset-y-0 right-0 z-10 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(251,191,36,0.16))] mix-blend-screen" />

      <div className="relative aspect-[3/4] w-full">
        <div className={src?.startsWith("/images/portrait.") ? "absolute inset-x-3 bottom-10 top-4" : "absolute inset-0"}>
        <SafeImage
          src={src?.startsWith("/images/portrait.") ? PORTRAIT_CUTOUT : src}
          alt="Portrait of Muhammad Ibsam"
          fill
          priority={priority}
          sizes="(min-width: 1024px) 36vw, 90vw"
          className={src?.startsWith("/images/portrait.") ? "object-contain object-bottom" : "object-cover"}
          style={{ objectPosition: src?.startsWith("/images/portrait.") ? "50% 100%" : focalToPosition(focus) }}
          fallbackLabel="Portrait"
          fallback={
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_50%_35%,rgba(245,158,11,0.2),transparent_60%)]">
              <div className="pointer-events-none absolute inset-0 bg-grid-fine opacity-40" />
              <span className="font-display text-[clamp(4rem,12vw,8rem)] leading-none text-ink/90">
                MI
              </span>
              <span className="mono-label text-[10px]">Portrait slot</span>
            </div>
          }
        />
        </div>
      </div>

      <figcaption className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between px-4 py-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/75">
          {captions[variant]}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent">
          IBSAM®
        </span>
      </figcaption>
    </figure>
  );
}
