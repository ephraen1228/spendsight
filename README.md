# SpendSight — Technical Blueprint

---

## 1. Supabase Schema

### Table: `categories`

```sql
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  emoji       text not null default '📁',
  color       text not null default '#6366f1',   -- hex string, e.g. '#f43f5e'
  created_at  timestamptz not null default now()
);

-- Index for fast per-user lookups
create index categories_user_id_idx on public.categories(user_id);

-- Row-Level Security
alter table public.categories enable row level security;

create policy "Users can view their own categories"
  on public.categories for select
  using (auth.uid() = user_id);

create policy "Users can insert their own categories"
  on public.categories for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own categories"
  on public.categories for update
  using (auth.uid() = user_id);

create policy "Users can delete their own categories"
  on public.categories for delete
  using (auth.uid() = user_id);

```

---

### Table: `transactions`

```sql
create type public.transaction_type as enum ('income', 'expense');

create table public.transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  category_id  uuid references public.categories(id) on delete set null,
  type         public.transaction_type not null,
  amount       numeric(12, 2) not null check (amount > 0),
  description  text not null,
  date         date not null default current_date,
  created_at   timestamptz not null default now()
);

-- Indexes for common query patterns
create index transactions_user_id_idx       on public.transactions(user_id);
create index transactions_date_idx          on public.transactions(date desc);
create index transactions_category_id_idx   on public.transactions(category_id);
create index transactions_user_date_idx     on public.transactions(user_id, date desc);

-- Row-Level Security
alter table public.transactions enable row level security;

create policy "Users can view their own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "Users can insert their own transactions"
  on public.transactions for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own transactions"
  on public.transactions for update
  using (auth.uid() = user_id);

create policy "Users can delete their own transactions"
  on public.transactions for delete
  using (auth.uid() = user_id);

```

---

### Relationship Summary

```
auth.users
    │
    ├──< categories (user_id → auth.users.id)
    │         │
    └──< transactions (user_id → auth.users.id)
                  └── category_id → categories.id  [nullable, SET NULL on delete]

```

- One user → many categories
- One user → many transactions
- One category → many transactions (category_id is nullable so transactions survive category deletion)

---

### Seed: Default Categories

```sql
-- Call this from a Supabase Edge Function or after sign-up trigger
-- to create starter categories for new users.
insert into public.categories (user_id, name, emoji, color) values
  (auth.uid(), 'Food & Dining',    '🍔', '#f97316'),
  (auth.uid(), 'Transport',        '🚗', '#3b82f6'),
  (auth.uid(), 'Shopping',         '🛍️', '#a855f7'),
  (auth.uid(), 'Health',           '💊', '#ef4444'),
  (auth.uid(), 'Entertainment',    '🎬', '#eab308'),
  (auth.uid(), 'Utilities',        '⚡', '#6366f1'),
  (auth.uid(), 'Salary',           '💼', '#22c55e'),
  (auth.uid(), 'Freelance',        '💻', '#14b8a6');

```

---

## 2. Data Transformation Logic

All transforms operate on the type:

```ts
type Transaction = {
  id: string;
  category_id: string | null;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  date: string;           // 'YYYY-MM-DD'
  categories: {           // joined via Supabase select
    name: string;
    emoji: string;
    color: string;
  } | null;
};

```

---

### 2a. Donut / Pie Chart — Spending by Category

Goal: sum `expense` transactions by category, return Recharts-ready data.

```ts
type PieSlice = {
  name: string;       // category name
  emoji: string;
  value: number;      // total amount
  color: string;      // hex fill for the slice
  percentage: number;
};

export function buildCategoryPieData(transactions: Transaction[]): PieSlice[] {
  // 1. Filter to expenses only
  const expenses = transactions.filter((t) => t.type === 'expense');

  // 2. Accumulate totals keyed by category_id (or 'uncategorized')
  const totals = new Map<string, { name: string; emoji: string; color: string; value: number }>();

  for (const t of expenses) {
    const key   = t.category_id ?? 'uncategorized';
    const label = t.categories?.name  ?? 'Uncategorized';
    const emoji = t.categories?.emoji ?? '❓';
    const color = t.categories?.color ?? '#94a3b8';

    const existing = totals.get(key);
    if (existing) {
      existing.value += t.amount;
    } else {
      totals.set(key, { name: label, emoji, color, value: t.amount });
    }
  }

  // 3. Convert map to array and compute percentages
  const entries = Array.from(totals.values());
  const grand   = entries.reduce((sum, e) => sum + e.value, 0);

  return entries
    .map((e) => ({
      ...e,
      percentage: grand > 0 ? Math.round((e.value / grand) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value);   // largest slice first
}

```

Recharts usage:

```tsx
<PieChart>
  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100}>
    {pieData.map((slice) => (
      <Cell key={slice.name} fill={slice.color} />
    ))}
  </Pie>
  <Tooltip formatter={(v: number) => `$${v.toFixed(2)}`} />
</PieChart>

```

---

### 2b. Line Chart — Daily Spending Over Last 30 Days

Goal: one data point per day for the last 30 days, expenses and income as separate series.

```ts
type DailyPoint = {
  date: string;        // 'MMM DD', e.g. 'Jun 01'
  expenses: number;
  income: number;
};

export function buildDailyLineData(transactions: Transaction[]): DailyPoint[] {
  // 1. Build a map of all 30 days initialised to zero
  const today = new Date();
  const dayMap = new Map<string, DailyPoint>();

  for (let i = 29; i >= 0; i--) {
    const d    = new Date(today);
    d.setDate(today.getDate() - i);
    const iso  = d.toISOString().slice(0, 10);           // 'YYYY-MM-DD' — use as key
    const label = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
    dayMap.set(iso, { date: label, expenses: 0, income: 0 });
  }

  // 2. Filter to the 30-day window and accumulate
  const cutoff = new Date();
  cutoff.setDate(today.getDate() - 29);
  cutoff.setHours(0, 0, 0, 0);

  for (const t of transactions) {
    const txDate = new Date(t.date + 'T00:00:00');
    if (txDate < cutoff) continue;

    const iso  = t.date;   // 'YYYY-MM-DD'
    const slot = dayMap.get(iso);
    if (!slot) continue;

    if (t.type === 'expense') slot.expenses += t.amount;
    else                       slot.income  += t.amount;
  }

  return Array.from(dayMap.values());
}

```

Recharts usage:

```tsx
<LineChart data={lineData}>
  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
  <YAxis tickFormatter={(v) => `$${v}`} />
  <Tooltip formatter={(v: number) => `$${v.toFixed(2)}`} />
  <Line type="monotone" dataKey="expenses" stroke="#ef4444" dot={false} strokeWidth={2} />
  <Line type="monotone" dataKey="income"   stroke="#22c55e" dot={false} strokeWidth={2} />
</LineChart>

```

---

### 2c. Bar Chart — Monthly Income vs Expenses (Last 6 Months)

```ts
type MonthBar = {
  month: string;     // 'Jan', 'Feb', …
  income: number;
  expenses: number;
};

export function buildMonthlyBarData(transactions: Transaction[]): MonthBar[] {
  // Build 6-month window
  const today = new Date();
  const months: MonthBar[] = [];
  const keyMap = new Map<string, MonthBar>();

  for (let i = 5; i >= 0; i--) {
    const d     = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key   = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    const bar   = { month: label, income: 0, expenses: 0 };
    months.push(bar);
    keyMap.set(key, bar);
  }

  for (const t of transactions) {
    const key  = t.date.slice(0, 7);   // 'YYYY-MM'
    const slot = keyMap.get(key);
    if (!slot) continue;
    if (t.type === 'income')  slot.income   += t.amount;
    else                       slot.expenses += t.amount;
  }

  return months;
}

```

---

### 2d. Dashboard Summary Stats

```ts
type DashboardStats = {
  totalBalance: number;
  monthIncome: number;
  monthExpenses: number;
  monthNet: number;
};

export function buildDashboardStats(transactions: Transaction[]): DashboardStats {
  const now       = new Date();
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  let totalIncome   = 0;
  let totalExpenses = 0;
  let monthIncome   = 0;
  let monthExpenses = 0;

  for (const t of transactions) {
    if (t.type === 'income') {
      totalIncome += t.amount;
      if (t.date.startsWith(yearMonth)) monthIncome += t.amount;
    } else {
      totalExpenses += t.amount;
      if (t.date.startsWith(yearMonth)) monthExpenses += t.amount;
    }
  }

  return {
    totalBalance:  totalIncome - totalExpenses,
    monthIncome,
    monthExpenses,
    monthNet:      monthIncome - monthExpenses,
  };
}

```

---

## 3. Custom React Hooks

### `useAuth`

**Purpose:** Wraps Supabase auth state, exposes `user`, `session`, `signIn`, `signUp`, `signOut`, `loading`.  
**Key logic:** Subscribe to `supabase.auth.onAuthStateChange`, clean up listener on unmount. Persist session via Supabase's built-in cookie/local-storage handling in Next.js with the `@supabase/ssr` package.

---

### `useCategories`

**Purpose:** Full CRUD for the `categories` table for the current user.  
**Returns:** `{ categories, loading, error, addCategory, updateCategory, deleteCategory }`  
**Key logic:** Initial fetch on mount. Optimistic updates — mutate local state immediately, roll back on API error. Supabase Realtime subscription optional but recommended so multiple tabs stay in sync.

---

### `useTransactions(filters?)`

**Purpose:** Fetch transactions with optional filter parameters (date range, type, category_id).  
**Returns:** `{ transactions, loading, error, addTransaction, updateTransaction, deleteTransaction, refetch }`  
**Key logic:** Accept a `filters` object as a parameter; re-fetch when filters change via `useEffect`. Always join categories inline: `supabase.from('transactions').select('*, categories(name, emoji, color)')`. Support pagination via `range()` for the transactions table page.

---

### `useDashboardData`

**Purpose:** Fetch all the data the dashboard needs in a single coordinated hook.  
**Returns:** `{ stats, pieData, lineData, barData, recentTransactions, loading, error }`  
**Key logic:** Fetch last 6 months of transactions in one query (the line chart needs 30 days, the bar chart 6 months — fetch 6 months and let the transforms filter further). Run all four transform functions (`buildDashboardStats`, `buildCategoryPieData`, `buildDailyLineData`, `buildMonthlyBarData`) inside a `useMemo` that depends on the raw transaction array. Expose `refetch` so child components can trigger a refresh after a mutation.

---

### `useTransactionForm(transaction?)`

**Purpose:** Manage form state for the add/edit transaction modal.  
**Returns:** `{ form, setField, errors, validate, reset, isDirty }`  
**Key logic:** Accept an optional `transaction` for edit mode — initialise state from it. Run client-side validation (amount > 0, description not empty, date not in future optional). Expose `isDirty` to warn before discarding changes.

---

### `useCategoryForm(category?)`

**Purpose:** Manage form state for the add/edit category modal.  
**Returns:** `{ form, setField, errors, validate, reset }`  
**Key logic:** Provide a colour picker value (hex string) and an emoji picker value. Validate that `name` is unique within the user's category list (check against the `categories` array from `useCategories`).

---

### `usePagination(totalCount, pageSize)`

**Purpose:** Stateless pagination helper for the transactions table.  
**Returns:** `{ page, totalPages, goTo, next, prev, range }` where `range` is `[from, to]` ready for Supabase's `.range(from, to)`.

---

### `useDebounce(value, delay)`

**Purpose:** Utility hook for debouncing search/filter inputs.  
**Returns:** `debouncedValue`  
**Key logic:** Standard `setTimeout`/`clearTimeout` pattern in `useEffect`.

---

## Quick-Reference: Transform Inputs vs. Chart Outputs


| Transform              | Input filter             | Recharts component     | Key props                                      |
| ---------------------- | ------------------------ | ---------------------- | ---------------------------------------------- |
| `buildCategoryPieData` | expenses only, all time  | `<PieChart>` + `<Pie>` | `dataKey="value"`, `<Cell fill={slice.color}>` |
| `buildDailyLineData`   | last 30 days, all types  | `<LineChart>`          | two `<Line>` keys: `expenses`, `income`        |
| `buildMonthlyBarData`  | last 6 months, all types | `<BarChart>`           | two `<Bar>` keys: `income`, `expenses`         |
| `buildDashboardStats`  | current month + all time | Stat cards             | plain numbers                                  |


## Supabase Query Cheat Sheet

```ts
// Transactions joined with category metadata (use everywhere)
const { data } = await supabase
  .from('transactions')
  .select('*, categories(name, emoji, color)')
  .eq('user_id', user.id)
  .gte('date', sixMonthsAgo)
  .order('date', { ascending: false });

// Paginated transactions
const { data, count } = await supabase
  .from('transactions')
  .select('*, categories(name, emoji, color)', { count: 'exact' })
  .eq('user_id', user.id)
  .range(from, to)
  .order('date', { ascending: false });

// Insert transaction
const { error } = await supabase
  .from('transactions')
  .insert({ user_id: user.id, ...form });

```

