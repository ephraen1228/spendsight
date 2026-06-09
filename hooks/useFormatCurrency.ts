'use client';

import { useCallback } from 'react';
import { formatCurrency, DEFAULT_CURRENCY } from '@/lib/currencies';
import { useWorkspace } from '@/contexts/WorkspaceContext';

export function useFormatCurrency() {
  const { activeWorkspace } = useWorkspace();

  return useCallback(
    (amount: number) => {
      const code = activeWorkspace?.currency_code ?? DEFAULT_CURRENCY.code;
      const symbol = activeWorkspace?.currency_symbol ?? DEFAULT_CURRENCY.symbol;
      return formatCurrency(amount, code, symbol);
    },
    [activeWorkspace]
  );
}
