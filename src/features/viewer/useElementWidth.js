import { useEffect, useState } from 'react';

/** Width of an element's content box, updated when it resizes. */
export function useElementWidth(element) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return width;
}
