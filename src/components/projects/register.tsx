import type { CSSProperties } from "react";

import { Container, SectionHeading } from "@/components/ui/primitives";
import { projects } from "@/content/projects";
import { register } from "@/content/register";

import { RegisterBrowser } from "./register-browser";

const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;

/** The reference list, every project on it drawn on the same plan of a mill. */
export function Register() {
  return (
    <section
      id="references-list"
      aria-labelledby="references-list-title"
      className="scroll-mt-16 bg-white py-20 sm:py-24 lg:py-32"
    >
      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <SectionHeading
            id="references-list-title"
            eyebrow="Reference list"
            title="Every project, drawn to its scope."
            className="lg:col-span-7"
          />
          <p
            className="reveal max-w-xl type-lead text-pretty text-steel-700 lg:col-span-5 lg:pb-1.5"
            style={delay(120)}
          >
            All {projects.length} projects on our reference list, each drawn on the same plan of a
            mill with what we built there picked out.
          </p>
        </div>

        <div className="mt-14 lg:mt-20">
          <RegisterBrowser chapters={register} total={projects.length} />
        </div>
      </Container>
    </section>
  );
}
