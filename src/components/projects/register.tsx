import { Container, SectionIntro } from "@/components/ui/primitives";
import { projects } from "@/content/projects";
import { register } from "@/content/register";

import { RegisterBrowser } from "./register-browser";

export function Register() {
  return (
    <section
      id="references-list"
      aria-labelledby="references-list-title"
      className="scroll-mt-16 bg-white py-20 sm:py-24 lg:py-32"
    >
      <Container>
        <SectionIntro
          id="references-list-title"
          eyebrow="Reference list"
          title="Every project, drawn to its scope."
        >
          All {projects.length} projects on our reference list, each drawn on the same plan of a
          mill with what we built there picked out.
        </SectionIntro>

        <div className="mt-14 lg:mt-20">
          <RegisterBrowser chapters={register} total={projects.length} />
        </div>
      </Container>
    </section>
  );
}
