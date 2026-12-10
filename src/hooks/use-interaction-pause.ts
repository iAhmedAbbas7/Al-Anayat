import { useState, type FocusEvent, type PointerEvent } from "react";

export function useInteractionPause({ visibleFocusOnly = false } = {}) {
  const [interacting, setInteracting] = useState(false);

  const handlers = {
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setInteracting(true);
    },
    onPointerLeave: () => setInteracting(false),
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (!visibleFocusOnly || event.target.matches(":focus-visible")) setInteracting(true);
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteracting(false);
    },
  };

  return [interacting, handlers] as const;
}
