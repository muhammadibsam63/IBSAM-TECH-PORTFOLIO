import { CheckCircle2, AlertTriangle, Save, Upload, Trash2, ExternalLink } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import PortraitCropper from "@/components/admin/PortraitCropper";
import { db } from "@/lib/db";
import { focalToPosition, getProfile, portraitFor } from "@/lib/profile";
import {
  removePortraitAction,
  saveProfileAction,
  uploadPortraitAction,
} from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

const field =
  "mt-2 w-full border border-line bg-[#0A1A2E] px-3 py-2.5 text-sm text-ink outline-none focus:border-accent";

export default async function AdminProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  const profile = await getProfile();
  const portrait = portraitFor(profile);
  const uploaded = Boolean(profile.portraitUrl);
  const mediaCount = await db.mediaAsset.count().catch(() => 0);

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Identity</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">PROFILE.</h1>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-muted">
          Name, biography, contact channels, availability and the hero statistics. Every value
          here is read by the public site on the next request — no rebuild required.
        </p>
      </header>

      {saved ? (
        <p className="mt-5 flex items-center gap-2 border border-accent/40 bg-accent/[0.05] p-4 text-[13px] text-accent">
          <CheckCircle2 size={14} aria-hidden /> Saved and published.
        </p>
      ) : null}
      {error ? (
        <p className="mt-5 flex items-start gap-2 border border-[#5a3a00] bg-[#1a1305] p-4 text-[13px] text-[#d0b98a]">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          {error === "size"
            ? "That image is larger than 4 MB."
            : error === "type"
              ? "Use a PNG, JPEG or WebP image."
              : "Choose an image file before uploading."}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <section className="border border-line bg-[#07131C] p-5">
          <div className="flex items-center justify-between">
            <p className="mono-label">Portrait</p>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5f5f5f]">
              {uploaded ? "Uploaded" : "Bundled file"}
            </span>
          </div>

          <div className="relative mt-4 aspect-[3/4] w-full overflow-hidden border border-line bg-[#0A1A2E]">
            {portrait ? (
              <SafeImage
                src={portrait}
                alt="Current profile photograph"
                fill
                sizes="(min-width: 1024px) 32vw, 90vw"
                style={{ objectPosition: focalToPosition(profile.portraitFocus) }}
                className="object-cover"
                fallbackLabel="No photograph"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <p className="mono-label">No photograph</p>
              </div>
            )}
          </div>
          <p className="mt-3 break-all font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            {portrait ?? "none"} · {mediaCount} media records
          </p>

          <form action={uploadPortraitAction} className="mt-5 space-y-3 border-t border-line pt-6">
            <div>
              <label htmlFor="portrait" className="mono-label block">
                Replace photograph
              </label>
              <input
                id="portrait"
                name="portrait"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                required
                className="mt-2 w-full border border-line bg-[#0A1A2E] p-2 text-[11px] text-muted file:mr-3 file:border-0 file:bg-accent file:px-3 file:py-1.5 file:font-mono file:text-[10px] file:uppercase file:tracking-[0.14em] file:text-black"
              />
            </div>
            <PortraitCropper value={profile.portraitFocus} src={portrait} />
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5f5f5f]">
              PNG, JPEG or WebP · max 4 MB
            </p>
            <SubmitButton className="btn btn-accent h-[42px] w-full px-4 text-[12px]">
              <Upload size={14} aria-hidden /> Upload and publish
            </SubmitButton>
          </form>

          {uploaded ? (
            <form action={removePortraitAction} className="mt-3">
              <SubmitButton
               
                className="inline-flex w-full items-center justify-center gap-2 border border-[#5a2222] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#e08b8b]"
              >
                <Trash2 size={12} aria-hidden /> Remove uploaded photo
              </SubmitButton>
            </form>
          ) : null}
        </section>

        <form action={saveProfileAction} className="space-y-6">
          <section className="border border-line bg-[#07131C] p-5">
            <p className="mono-label">Identity</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fullName" className="mono-label block">Full name</label>
                <input id="fullName" name="fullName" defaultValue={profile.fullName} className={field} />
              </div>
              <div>
                <label htmlFor="brand" className="mono-label block">Brand</label>
                <input id="brand" name="brand" defaultValue={profile.brand} className={field} />
              </div>
              <div>
                <label htmlFor="title" className="mono-label block">Professional title</label>
                <input id="title" name="title" defaultValue={profile.title} className={field} />
              </div>
              <div>
                <label htmlFor="location" className="mono-label block">Location</label>
                <input id="location" name="location" defaultValue={profile.location} className={field} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="shortBio" className="mono-label block">Short biography</label>
                <textarea id="shortBio" name="shortBio" rows={3} defaultValue={profile.shortBio} className={field} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="longBio" className="mono-label block">Full biography</label>
                <textarea id="longBio" name="longBio" rows={4} defaultValue={profile.longBio} className={field} />
              </div>
            </div>
          </section>

          <section className="border border-line bg-[#07131C] p-5">
            <p className="mono-label">Contact &amp; social</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="email" className="mono-label block">Email</label>
                <input id="email" name="email" type="email" defaultValue={profile.email} className={field} />
              </div>
              <div>
                <label htmlFor="phone" className="mono-label block">Phone</label>
                <input id="phone" name="phone" defaultValue={profile.phone} className={field} />
              </div>
              <div>
                <label htmlFor="whatsapp" className="mono-label block">WhatsApp</label>
                <input id="whatsapp" name="whatsapp" defaultValue={profile.whatsapp} className={field} />
              </div>
              <div>
                <label htmlFor="github" className="mono-label block">GitHub URL</label>
                <input id="github" name="github" defaultValue={profile.github} className={field} />
              </div>
              <div>
                <label htmlFor="instagram" className="mono-label block">Instagram URL</label>
                <input id="instagram" name="instagram" defaultValue={profile.instagram} className={field} />
              </div>
              <div>
                <label htmlFor="linkedin" className="mono-label block">LinkedIn URL</label>
                <input id="linkedin" name="linkedin" defaultValue={profile.linkedin} className={field} />
              </div>
            </div>
          </section>

          <section className="border border-line bg-[#07131C] p-5">
            <p className="mono-label">Availability &amp; hero</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="availabilityText" className="mono-label block">Availability badge</label>
                <input
                  id="availabilityText"
                  name="availabilityText"
                  defaultValue={profile.availabilityText}
                  className={field}
                />
              </div>
              <label className="flex items-center gap-3 self-end border border-line bg-[#0A1A2E] px-3 py-2.5 text-[12px] text-ink">
                <input
                  type="checkbox"
                  name="availability"
                  defaultChecked={profile.availability}
                  className="h-4 w-4 accent-[#22D3EE]"
                />
                Open to internship opportunities
              </label>
              <div className="sm:col-span-2">
                <label htmlFor="heroHeading" className="mono-label block">
                  Hero heading (line break per new line)
                </label>
                <textarea id="heroHeading" name="heroHeading" rows={2} defaultValue={profile.heroHeading} className={field} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="heroIntro" className="mono-label block">Hero introduction</label>
                <textarea id="heroIntro" name="heroIntro" rows={3} defaultValue={profile.heroIntro} className={field} />
              </div>
              <div>
                <label htmlFor="statProjects" className="mono-label block">Live projects</label>
                <input id="statProjects" name="statProjects" defaultValue={profile.statProjects} className={field} />
              </div>
              <div>
                <label htmlFor="statHackathons" className="mono-label block">Hackathons</label>
                <input id="statHackathons" name="statHackathons" defaultValue={profile.statHackathons} className={field} />
              </div>
              <div>
                <label htmlFor="statTraining" className="mono-label block">Training label</label>
                <input id="statTraining" name="statTraining" defaultValue={profile.statTraining} className={field} />
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
            <SubmitButton className="btn btn-accent h-[46px] px-5 text-[12px]">
              <Save size={15} aria-hidden /> Save profile
            </SubmitButton>
            <a href="/" target="_blank" rel="noreferrer" className="btn btn-ghost h-[46px] px-4 text-[12px]">
              <ExternalLink size={14} aria-hidden /> View site
            </a>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5f5f5f]">
              {profile.updatedAt ? `Updated ${profile.updatedAt.toISOString().slice(0, 16).replace("T", " ")}` : "Not yet edited"}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
