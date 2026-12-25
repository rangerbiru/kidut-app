import { Schema, Table, column } from '@powersync/react-native';

/** Cerminan supabase/migrations. uuid/date/timestamptz/jsonb → text; boolean/bigint → integer. */
const text = column.text;
const int = column.integer;
const stamps = { created_at: text, updated_at: text } as const;
const soft = { ...stamps, deleted_at: text } as const;

const households = new Table({ name: text, cycle_start_day: int, invite_code: text, created_by: text, ...stamps });
const members = new Table({
  household_id: text, user_id: text, display_name: text, role: text, reminder_time: text, reminder_on: int, avatar_url: text, ...stamps,
});
const wallets = new Table({
  household_id: text, name: text, owner_member_id: text, kind: text, provider: text, opening_balance: int,
  sort_order: int, last_reconciled_at: text, archived_at: text, ...soft,
});
const categories = new Table({
  household_id: text, name: text, direction: text, icon: text, keywords: text, system_key: text,
  sort_order: int, archived_at: text, ...soft,
});
const savings_goals = new Table({
  household_id: text, wallet_id: text, name: text, icon: text, target_amount: int, target_date: text,
  sort_order: int, achieved_at: text, archived_at: text, ...soft,
});
const debts = new Table({
  household_id: text, counterparty: text, direction: text, amount: int, due_on: text, note: text,
  settled_at: text, created_by: text, ...soft,
});
const recurring_rules = new Table({
  household_id: text, kind: text, amount: int, wallet_id: text, to_wallet_id: text, category_id: text, note: text,
  day_of_month: int, auto_confirm: int, count_before_due: int, starts_on: text, active: int, ...soft,
});
const shopping_templates = new Table({
  household_id: text, name: text, estimate: int, quantity_note: text, category_id: text, default_wallet_id: text,
  sort_order: int, archived_at: text, ...soft,
});
const transactions = new Table(
  {
    household_id: text, kind: text, status: text, amount: int, wallet_id: text, to_wallet_id: text, category_id: text,
    occurred_on: text, occurred_at: text, note: text, source: text, created_by: text, recurring_rule_id: text,
    goal_id: text, debt_id: text, notification_key: text, ...soft,
  },
  { indexes: { by_date: ['occurred_on'], by_wallet: ['wallet_id'] } },
);
const shopping_items = new Table({
  household_id: text, cycle_start: text, template_id: text, name: text, quantity_note: text, estimate: int,
  actual: int, category_id: text, checked_by: text, checked_at: text, transaction_id: text, sort_order: int, ...soft,
});
const budgets = new Table({ household_id: text, category_id: text, amount: int, ...soft });
const category_hints = new Table({ household_id: text, pattern: text, category_id: text, hits: int, ...stamps });
const favorites = new Table({
  household_id: text, member_id: text, signature: text, state: text, label: text, kind: text, amount: int,
  category_id: text, wallet_id: text, note: text, sort_order: int, ...soft,
});
const day_marks = new Table({ household_id: text, member_id: text, day: text, mark: text, ...stamps });

/* Hanya lokal (02-ERD §1): teks notifikasi asli tidak boleh keluar dari HP. */
const notification_sources = new Table(
  { provider: text, package_name: text, wallet_id: text, enabled: int },
  { localOnly: true },
);
const notification_log = new Table(
  { package_name: text, title: text, body: text, posted_at: text, parse_status: text, parsed_json: text },
  { localOnly: true },
);
const app_kv = new Table({ value: text }, { localOnly: true });

export const AppSchema = new Schema({
  households, members, wallets, categories, savings_goals, debts, recurring_rules, shopping_templates,
  transactions, shopping_items, budgets, category_hints, favorites, day_marks,
  notification_sources, notification_log, app_kv,
});

export type Database = (typeof AppSchema)['types'];
