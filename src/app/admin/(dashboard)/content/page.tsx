import { Save, CheckCircle2 } from "lucide-react";
import { aboutContentDefaults, getContent, homeContentDefaults } from "@/lib/queries";
import { saveContentAction } from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const [home, about] = await Promise.all([
    getContent("home", homeContentDefaults),
    getContent("about", aboutContentDefaults),
  ]);

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Site copy</p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">CONTENT.</h1>
        <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted">
          The headline copy used across the home and about pages. Saving publishes the new
          text immediately.
        </p>
      </header>

      {saved ? (
        <p className="mt-5 flex items-center gap-2 border border-accent/40 bg-accent/[0.05] p-4 text-[13px] text-accent">
          <CheckCircle2 size={14} aria-hidden />
          Content saved and published.
        </p>
      ) : null}

      <form action={saveContentAction} className="mt-6 space-y-6">
        <section className="border border-line bg-[#100722] p-5">
          <p className="mono-label">Home page</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="home.availability" className="mono-label mb-2 block">
                Availability badge
              </label>
              <input
                id="home.availability"
                name="home.availability"
                defaultValue={String(home.availability)}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="home.role" className="mono-label mb-2 block">
                Role line
              </label>
              <input
                id="home.role"
                name="home.role"
                defaultValue={String(home.role)}
                className="field"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="home.intro" className="mono-label mb-2 block">
                Hero introduction
              </label>
              <textarea
                id="home.intro"
                name="home.intro"
                rows={3}
                defaultValue={String(home.intro)}
                className="field resize-y"
              />
            </div>
            <div>
              <label htmlFor="home.statement" className="mono-label mb-2 block">
                Statement band
              </label>
              <input
                id="home.statement"
                name="home.statement"
                defaultValue={String(home.statement)}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="home.ctaTitle" className="mono-label mb-2 block">
                Closing call to action
              </label>
              <input
                id="home.ctaTitle"
                name="home.ctaTitle"
                defaultValue={String(home.ctaTitle)}
                className="field"
              />
            </div>
          </div>
        </section>

        <section className="border border-line bg-[#100722] p-5">
          <p className="mono-label">About page</p>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="about.bio" className="mono-label mb-2 block">
                Biography
              </label>
              <textarea
                id="about.bio"
                name="about.bio"
                rows={4}
                defaultValue={String(about.bio)}
                className="field resize-y"
              />
            </div>
            <div>
              <label htmlFor="about.philosophy" className="mono-label mb-2 block">
                Philosophy quote
              </label>
              <textarea
                id="about.philosophy"
                name="about.philosophy"
                rows={3}
                defaultValue={String(about.philosophy)}
                className="field resize-y"
              />
            </div>
            <div>
              <label htmlFor="about.goals" className="mono-label mb-2 block">
                Career goals
              </label>
              <textarea
                id="about.goals"
                name="about.goals"
                rows={3}
                defaultValue={String(about.goals)}
                className="field resize-y"
              />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <SubmitButton className="btn btn-accent h-[46px] px-5 text-[12px]">
            <Save size={15} aria-hidden />
            Save content
          </SubmitButton>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5f5f5f]">
            Changes are stored in the SiteContent table
          </p>
        </div>
      </form>
    </div>
  );
}
