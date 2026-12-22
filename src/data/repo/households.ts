import { z } from 'zod';
import { supabase } from '../supabase';

/** Satu-satunya panggilan server selain auth dan antrian unggah. */
const person = z.object({ displayName: z.string().trim().min(1).max(30), role: z.enum(['suami', 'istri']) });

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  if (!supabase) throw new Error('not_configured');
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message);
  return data as T;
}

export async function createHousehold(displayName: string, role: 'suami' | 'istri') {
  const v = person.parse({ displayName, role });
  return rpc<{ household_id: string; member_id: string; invite_code: string }>('create_household', { p_display_name: v.displayName, p_role: v.role });
}

export async function joinHousehold(code: string, displayName: string, role: 'suami' | 'istri') {
  const v = person.parse({ displayName, role });
  return rpc<{ household_id: string; member_id: string }>('join_household', {
    p_code: z.string().regex(/^\d{6}$/).parse(code), p_display_name: v.displayName, p_role: v.role,
  });
}
