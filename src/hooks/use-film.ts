import { useRef, useState } from "react";

import { scrollPast, scrollToBeat, type FilmTimeline } from "@/lib/film";

export function useFilm(timeline: FilmTimeline) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const jumpTo = (index: number, smooth: boolean) =>
    scrollToBeat(sectionRef.current, stageRef.current, timeline.starts[index], smooth);
  const skip = () => scrollPast(sectionRef.current);

  return { sectionRef, stageRef, active, setActive, jumpTo, skip };
}
