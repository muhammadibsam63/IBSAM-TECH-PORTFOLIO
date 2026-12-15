"use client";

import { useState } from "react";

type ServiceItem = {
  title: string;
  description: string;
  tags: string[];
};

export default function ServicesAccordion({ services }: { services: ServiceItem[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mt-10 border-t border-line">
      {services.map((service, index) => {
        const isOpen = open === index;
        const panelId = `service-panel-${index}`;
        return (
          <article
            key={service.title}
            data-service-row
            className="group/row relative border-b border-line"
          >
            <span
              aria-hidden
              className={`absolute left-0 top-0 h-px bg-accent transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isOpen ? "w-full" : "w-0 group-hover/row:w-1/3"
              }`}
            />
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center gap-4 py-6 text-left md:gap-8 md:py-8"
              >
                <span className="w-8 shrink-0 font-mono text-[10px] tracking-[0.16em] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={`flex-1 font-display text-[clamp(1.45rem,3.6vw,3.05rem)] leading-[1] tracking-[-0.035em] transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover/row:translate-x-1.5 ${
                    isOpen ? "text-accent" : "text-ink group-hover/row:text-accent"
                  }`}
                >
                  {service.title}
                </span>
                <span
                  aria-hidden
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500 md:h-12 md:w-12 ${
                    isOpen
                      ? "rotate-45 border-accent bg-accent text-bg"
                      : "border-line-strong text-muted group-hover/row:border-accent/60 group-hover/row:bg-accent/10 group-hover/row:text-accent"
                  }`}
                >
                  <i className="fa-solid fa-plus text-[13px]" />
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="grid gap-5 pb-8 pl-12 md:grid-cols-[1fr_auto] md:items-end md:pl-16">
                  <p className="max-w-[62ch] text-[14px] leading-relaxed text-silver/70">
                    {service.description}
                  </p>
                  <ul className="flex flex-wrap gap-2 md:justify-end">
                    {service.tags.map((tag) => (
                      <li key={tag} className="chip">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
