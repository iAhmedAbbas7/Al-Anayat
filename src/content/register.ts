import type { StaticImageData } from "next/image";

import { getClient } from "./clients";
import { projects, testimonials, type ProjectEntry } from "./projects";
import type { ProjectScope } from "./types";

/**
 * The reference list as the projects page sets it out: the published projects in two chapters,
 * humidification first, numbered straight through. Mills that had the same work done in the same
 * city are listed together. Nothing is added to what the list publishes.
 */

export interface RegisterClient {
  readonly name: string;
  readonly logo?: StaticImageData;
}

export interface RegisterEntry {
  /** Its number on the list: "07", or "29–37" for mills listed together. */
  readonly number: string;
  /** The mill, or how many are listed together ("Nine mills"). */
  readonly name: string;
  readonly location: string;
  readonly summary: string;
  readonly scopes: readonly ProjectScope[];
  readonly plants?: number;
  readonly looms?: number;
  readonly loomPlatform?: string;
  readonly clients: readonly RegisterClient[];
  /** What the client's chief executive said of us, beside the client's first project. */
  readonly remark?: { readonly quote: string; readonly author: string; readonly role: string };
}

export interface RegisterChapter {
  readonly id: "humidification" | "energy";
  readonly title: string;
  /** Projects in the chapter, each of the mills listed together counted. */
  readonly projects: number;
  readonly entries: readonly RegisterEntry[];
}

/** Mills with the same work in the same city are listed together from this many. */
const TOGETHER_FROM = 3;

const pad = (value: number) => String(value).padStart(2, "0");

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const inWords = (count: number) => WORDS[count] ?? String(count);

const clientOf = (project: ProjectEntry): RegisterClient => ({
  name: project.clientName,
  logo: project.clientSlug ? getClient(project.clientSlug).logo : undefined,
});

function remarkOn(project: ProjectEntry) {
  const testimonial = testimonials.find((entry) => entry.clientSlug === project.clientSlug);
  if (!testimonial) return undefined;
  const first = projects.find((entry) => entry.clientSlug === testimonial.clientSlug);
  if (first !== project) return undefined;
  return { quote: testimonial.quote, author: testimonial.author, role: testimonial.role };
}

function chapter(
  id: RegisterChapter["id"],
  title: string,
  list: readonly ProjectEntry[],
  start: number,
): RegisterChapter {
  const work = (project: ProjectEntry) => `${project.summary}|${project.location}`;
  const alike = (project: ProjectEntry) => list.filter((entry) => work(entry) === work(project));

  const entries: RegisterEntry[] = [];
  const listed = new Set<string>();
  let number = start;
  for (const project of list) {
    const together = alike(project);
    if (together.length >= TOGETHER_FROM) {
      if (listed.has(work(project))) continue;
      listed.add(work(project));
      entries.push({
        number: `${pad(number)}–${pad(number + together.length - 1)}`,
        name: `${inWords(together.length)} mills`,
        location: project.location,
        summary: project.summary,
        scopes: project.scopes,
        clients: together.map(clientOf),
      });
      number += together.length;
      continue;
    }
    entries.push({
      number: pad(number),
      name: project.clientName,
      location: project.location,
      summary: project.summary,
      scopes: project.scopes,
      plants: project.plants,
      looms: project.looms,
      loomPlatform: project.loomPlatform,
      clients: [clientOf(project)],
      remark: remarkOn(project),
    });
    number += 1;
  }
  return { id, title, projects: list.length, entries };
}

const humidification = projects.filter((project) => project.scopes.includes("humidification"));
const energy = projects.filter((project) => !project.scopes.includes("humidification"));

export const register: readonly RegisterChapter[] = [
  chapter("humidification", "Humidification", humidification, 1),
  chapter("energy", "Energy and ventilation", energy, humidification.length + 1),
];
