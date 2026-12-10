function watchElements(selector: string, onElement: (element: Element) => void) {
  const visit = (scope: ParentNode) => scope.querySelectorAll(selector).forEach(onElement);

  visit(document);
  const mutations = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches(selector)) onElement(node);
        visit(node);
      }
    }
  });
  mutations.observe(document.body, { childList: true, subtree: true });
  return () => mutations.disconnect();
}

export function observeElements(
  selector: string,
  options: IntersectionObserverInit,
  onEntry: (entry: IntersectionObserverEntry, observer: IntersectionObserver) => void,
) {
  const intersection = new IntersectionObserver((entries) => {
    for (const entry of entries) onEntry(entry, intersection);
  }, options);
  const stop = watchElements(selector, (element) => intersection.observe(element));

  return () => {
    stop();
    intersection.disconnect();
  };
}
