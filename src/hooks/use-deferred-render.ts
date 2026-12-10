import { startTransition, useEffect, useState } from "react";

type Load = () => Promise<unknown>;

let queue: Promise<void> = Promise.resolve();

const nextIdle = () =>
  new Promise<void>((resolve) => {
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(() => resolve(), { timeout: 1000 });
    } else {
      setTimeout(resolve, 50);
    }
  });

export function useDeferredRender(wanted: boolean, load?: Load) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!wanted || ready) return;
    let active = true;
    const turn = queue.then(nextIdle).then(async () => {
      if (!active) return;
      await load?.();
      if (active) startTransition(() => setReady(true));
    });
    queue = turn.catch(reportError);
    return () => {
      active = false;
    };
  }, [wanted, ready, load]);

  return ready;
}
