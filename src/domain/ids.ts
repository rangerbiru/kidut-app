import { v5 } from 'uuid';
import type { LocalDate } from './dates';

export const KIDUT_NS = '6f1c2d9e-3b7a-4c51-9e2f-8a4d0b7c1e35';

/** ID deterministik anti-ganda saat offline (02-ERD §4). */
export const recurringTxId = (ruleId: string, date: LocalDate) => v5(`rutin:${ruleId}:${date}`, KIDUT_NS);
export const shoppingItemId = (templateId: string, cycleStart: LocalDate) => v5(`belanja:${templateId}:${cycleStart}`, KIDUT_NS);
export const dayMarkId = (memberId: string, day: LocalDate) => v5(`nihil:${memberId}:${day}`, KIDUT_NS);
export const notificationTxId = (notificationKey: string) => v5(`notif:${notificationKey}`, KIDUT_NS);
