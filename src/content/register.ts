import type { StaticImageData } from "next/image";

import { twoDigits } from "@/lib/format";

import { getClient } from "./clients";
import { projects, testimonials, type ProjectEntry } from "./projects";
import type { ProjectScope } from "./types";

export interface RegisterClient {
  readonly name: string;
  readonly logo?: StaticImageData;
}

export interface RegisterEntry {
  readonly number: string;
  readonly name: string;
  readonly location: string;
  readonly summary: string;
  readonly scopes: readonly ProjectScope[];
  readonly plants?: number;
  readonly looms?: number;
  readonly loomPlatform?: string;
  readonly clients: readonly RegisterClient[];
  readonly remark?: { readonly quote: string; readonly author: string; readonly role: string };
}

export interface RegisterChapter {
  readonly id: "humidification" | "energy";
  readonly title: string;
  readonly projects: number;
  readonly entries: readonly RegisterEntry[];
}

const TOGETHER_FROM = 3;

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
        number: `${twoDigits(number)}–${twoDigits(number + together.length - 1)}`,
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
      number: twoDigits(number),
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
