import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GroupKey, MediaItem, SortDir, SortKey } from '../types';
import { fetchAllMedia, groupItems, sortItems } from '../utils';

export function useMedia() {
  const [raw, setRaw] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [after, setAfter] = useState<string | undefined>(undefined);

  const loadMore = useCallback(async () => {
    if (loading || !hasNextPage) return;
    setLoading(true);
    try {
      const { items, page_info } = await fetchAllMedia(after);
      setRaw(prev => [...prev, ...items]);
      setHasNextPage(page_info.has_next_page);
      setAfter(page_info.end_cursor || undefined);
    } finally {
      setLoading(false);
    }
  }, [loading, hasNextPage, after]);

  useEffect(() => {
    loadMore();
  }, []);

  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [groupKey, setGroupKey] = useState<GroupKey>('month');

  const itemsSorted = useMemo(
    () => sortItems(raw, sortKey, sortDir),
    [raw, sortKey, sortDir],
  );
  const sections = useMemo(
    () => groupItems(itemsSorted, groupKey),
    [itemsSorted, groupKey],
  );

  return {
    raw,
    sections,
    loading,
    loadMore,
    hasNextPage,
    sortKey,
    sortDir,
    groupKey,
    setSortKey,
    setSortDir,
    setGroupKey,
  };
}
