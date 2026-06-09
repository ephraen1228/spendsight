'use client';

import { useState, useCallback, useMemo } from 'react';

export function usePagination(total: number, pageSize: number) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const range = useMemo<[number, number]>(() => {
    const from = (page - 1) * pageSize;
    const to = Math.min(from + pageSize - 1, total - 1);
    return [from, to];
  }, [page, pageSize, total]);

  const goTo = useCallback((p: number) => setPage(Math.max(1, Math.min(p, totalPages))), [totalPages]);
  const next = useCallback(() => setPage((p) => Math.min(p + 1, totalPages)), [totalPages]);
  const prev = useCallback(() => setPage((p) => Math.max(p - 1, 1)), []);

  return { page, totalPages, goTo, next, prev, range, setPage };
}
