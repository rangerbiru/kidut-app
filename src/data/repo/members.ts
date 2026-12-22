import { z } from 'zod';
import { patchRow } from './base';

const patch = z.object({
  display_name: z.string().trim().min(1).max(30).optional(),
  reminder_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  reminder_on: z.union([z.literal(0), z.literal(1)]).optional(),
});

export const updateMember = (id: string, input: z.input<typeof patch>) => patchRow('members', id, patch.parse(input));

export const setCycleStartDay = (householdId: string, day: number) =>
  patchRow('households', householdId, { cycle_start_day: z.number().int().min(1).max(28).parse(day) });
