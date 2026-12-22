import { useQuery } from '@powersync/react-native';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { cycleOf, type Cycle } from '@/domain/cycle';
import { todayJakarta, type LocalDate } from '@/domain/dates';
import type {
  Budget, Category, DayMark, Debt, FavoriteRow, Goal, Hint, Household, Item, Member, Rule, Template, Tx, Wallet,
} from '../rows';
import { useSession } from '../session';

/** Semua baca lewat sini: satu kueri per tabel, hitungan memakai fungsi domain. */
export interface Data {
  loading: boolean;
  today: LocalDate;
  cycle: Cycle;
  startDay: number;
  household: Household | null;
  me: Member | null;
  partner: Member | null;
  members: Member[];
  wallets: Wallet[];
  categories: Category[];
  /** termasuk draf dan yang terhapus; saring lewat fungsi domain atau `live` */
  transactions: Tx[];
  /** tidak terhapus */
  live: Tx[];
  rules: Rule[];
  goals: Goal[];
  templates: Template[];
  items: Item[];
  budgets: Budget[];
  debts: Debt[];
  favorites: FavoriteRow[];
  hints: Hint[];
  dayMarks: DayMark[];
  kv: Record<string, string>;
}

const DataContext = createContext<Data | null>(null);

function useToday(): LocalDate {
  const [today, setToday] = useState(() => todayJakarta());
  useEffect(() => {
    const tick = () => setToday(todayJakarta());
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') tick(); });
    const h = setInterval(tick, 60_000);
    return () => { sub.remove(); clearInterval(h); };
  }, []);
  return today;
}

function useRows<T>(sql: string): { data: T[]; loading: boolean } {
  const q = useQuery<T>(sql);
  return { data: q.data as T[], loading: q.isLoading };
}

export function DataProvider({ children }: { children: ReactNode }) {
  const userId = useSession((s) => s.userId);
  const today = useToday();
  const households = useRows<Household>('SELECT * FROM households');
  const members = useRows<Member>('SELECT * FROM members ORDER BY role DESC');
  const wallets = useRows<Wallet>('SELECT * FROM wallets WHERE deleted_at IS NULL ORDER BY sort_order, created_at');
  const categories = useRows<Category>('SELECT * FROM categories WHERE deleted_at IS NULL ORDER BY sort_order, name');
  const transactions = useRows<Tx>('SELECT * FROM transactions ORDER BY occurred_on DESC, occurred_at DESC');
  const rules = useRows<Rule>('SELECT * FROM recurring_rules WHERE deleted_at IS NULL ORDER BY day_of_month');
  const goals = useRows<Goal>('SELECT * FROM savings_goals WHERE deleted_at IS NULL AND archived_at IS NULL ORDER BY sort_order, target_date');
  const templates = useRows<Template>('SELECT * FROM shopping_templates WHERE deleted_at IS NULL AND archived_at IS NULL ORDER BY sort_order, name');
  const items = useRows<Item>('SELECT * FROM shopping_items WHERE deleted_at IS NULL ORDER BY sort_order, created_at');
  const budgets = useRows<Budget>('SELECT * FROM budgets WHERE deleted_at IS NULL');
  const debts = useRows<Debt>('SELECT * FROM debts WHERE deleted_at IS NULL ORDER BY due_on');
  const favorites = useRows<FavoriteRow>('SELECT * FROM favorites WHERE deleted_at IS NULL ORDER BY sort_order');
  const hints = useRows<Hint>('SELECT * FROM category_hints ORDER BY hits DESC');
  const dayMarks = useRows<DayMark>('SELECT * FROM day_marks');
  const kv = useRows<{ id: string; value: string }>('SELECT id, value FROM app_kv');

  const value = useMemo<Data>(() => {
    const me = members.data.find((m) => m.user_id === userId) ?? null;
    const household = households.data.find((h) => h.id === me?.household_id) ?? null;
    const startDay = household?.cycle_start_day ?? 25;
    return {
      loading: members.loading || households.loading || wallets.loading || categories.loading || transactions.loading,
      today,
      cycle: cycleOf(today, startDay),
      startDay,
      household,
      me,
      partner: members.data.find((m) => m.id !== me?.id && m.household_id === me?.household_id) ?? null,
      members: members.data,
      wallets: wallets.data,
      categories: categories.data,
      transactions: transactions.data,
      live: transactions.data.filter((t) => !t.deleted_at),
      rules: rules.data,
      goals: goals.data,
      templates: templates.data,
      items: items.data,
      budgets: budgets.data,
      debts: debts.data,
      favorites: favorites.data,
      hints: hints.data,
      dayMarks: dayMarks.data,
      kv: Object.fromEntries(kv.data.map((r) => [r.id, r.value])),
    };
  }, [userId, today, households.data, households.loading, members.data, members.loading, wallets.data, wallets.loading,
    categories.data, categories.loading, transactions.data, transactions.loading, rules.data, goals.data,
    templates.data, items.data, budgets.data, debts.data, favorites.data, hints.data, dayMarks.data, kv.data]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): Data {
  const v = useContext(DataContext);
  if (!v) throw new Error('DataProvider belum dipasang');
  return v;
}
