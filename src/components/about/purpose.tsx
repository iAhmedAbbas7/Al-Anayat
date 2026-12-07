import type { CSSProperties } from "react";

import { AirflowLines } from "@/components/ui/airflow-lines";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { SplitWords, type WordSegment } from "@/components/ui/split-words";
import { commitments, vision } from "@/content/about";

/** The mission, in the client's words. */
const MISSION: readonly WordSegment[] = [
  { text: "Our mission is to manufacture products that are" },
  { text: "energy efficient", className: "text-brand-300" },
  { text: "and" },
  { text: "environment friendly.", className: "text-brand-300" },
];

const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` }) as CSSProperties;
const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Mission and vision: the mission as one statement, word by word, over moving air; then the vision
 * beside the three things it commits the company to.
 */
export function Purpose() {
  return (
    <section
      id="about-purpose"
      aria-labelledby="about-purpose-title"
      className="relative isolate overflow-hidden bg-ink-950 py-24 text-white sm:py-28 lg:py-36"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-dark mask-[radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent_80%)]" />
        <AirflowLines className="opacity-50" />
        <div className="absolute -bottom-96 left-1/2 size-240 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.16),transparent_62%)]" />
      </div>

      <Container>
        <Eyebrow tone="dark" className="reveal">
          Mission &amp; vision
        </Eyebrow>
        <h2
          id="about-purpose-title"
          className="reveal reveal-words mt-8 max-w-6xl font-display text-[clamp(2.25rem,1.1rem+4.1vw,5.25rem)] leading-[1.03] font-semibold tracking-[-0.04em] text-balance [font-stretch:110%]"
        >
          <SplitWords segments={MISSION} />
        </h2>

        <div className="mt-16 grid grid-cols-1 gap-12 border-t border-white/10 pt-12 lg:mt-24 lg:grid-cols-12 lg:gap-10 lg:pt-16">
          <div className="reveal lg:col-span-5">
            <h3 className="font-mono text-[0.7rem] tracking-[0.16em] text-brand-300 uppercase">
              Our vision
            </h3>
            <p className="mt-5 type-lead text-pretty text-steel-200">{vision}</p>
          </div>

          <ol aria-label="Our commitments" className="lg:col-span-6 lg:col-start-7">
            {commitments.map((commitment, index) => (
              <li
                key={commitment.title}
                className="reveal grid grid-cols-[2.75rem_1fr] border-t border-white/10 py-7 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[3.5rem_1fr]"
                style={delay(index * 110)}
              >
                <span
                  aria-hidden
                  className="pt-1.5 font-mono text-xs tracking-[0.12em] text-brand-300"
                >
                  {pad(index + 1)}
                </span>
                <div>
                  <h3 className="font-display text-[clamp(1.35rem,1.2rem+0.5vw,1.7rem)] leading-tight font-semibold tracking-[-0.02em] [font-stretch:106%]">
                    {commitment.title}
                  </h3>
                  <p className="mt-2.5 max-w-xl text-pretty text-steel-400">{commitment.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
