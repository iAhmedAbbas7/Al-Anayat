import { Pause, Play } from "lucide-react";

export function PlayPauseIcon({
  paused,
  className = "size-3.5",
}: {
  paused: boolean;
  className?: string;
}) {
  const Icon = paused ? Play : Pause;
  return <Icon aria-hidden className={className} />;
}
