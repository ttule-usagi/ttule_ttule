import { useEffect, useRef } from 'react';

import { usePlaceSelectionStore } from '@/lib/store/placeSelectionStore';

export const useScrollToSelectedPlace = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedId = usePlaceSelectionStore((s) => s.selectedId);

  useEffect(() => {
    if (!selectedId) return;
    const el = containerRef.current?.querySelector(`[data-place-id="${selectedId}"]`);
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [selectedId]);

  return containerRef;
};
