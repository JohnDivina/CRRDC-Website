import React from "react";
import { externalProjects } from "@/data/externalProjects";

/**
 * Displays externally funded research projects in a responsive card grid
 * directly beneath the Facilities section. Renders nothing when empty.
 */
export function ExternalProjects() {
  if (externalProjects.length === 0) {
    return null;
  }

  return (
    <section
      id="external-projects"
      className="overflow-hidden border-b border-neutral-200/80 bg-[#fbfcf9] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            External Projects
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            Research projects funded by partner agencies and companies.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {externalProjects.map((project, index) => (
            <article
              key={`${project.title}-${index}`}
              className="group flex min-w-0 flex-col justify-between rounded-2xl bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.045)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,0,0,0.09)]"
            >
              <div>
                <h3 className="text-lg font-bold tracking-tight text-neutral-900 transition-colors group-hover:text-[#009639]">
                  {project.title}
                </h3>

                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-neutral-600">
                  {project.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-xs text-neutral-500">
                <span className="font-medium text-neutral-700">
                  {project.fundedBy}
                </span>
                {project.duration && (
                  <span className="shrink-0 text-neutral-500">
                    {project.duration}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
