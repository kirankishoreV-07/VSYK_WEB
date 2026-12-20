import { supabase } from './supabase';
import { fetchAllRows } from './fetchAllRows';
import type { Source } from './reportAnalysis';

export const reportTables = [
  'chit_groups',
  'chit_members',
  'chit_member_transactions',
  'cash_collections',
  'auctions',
  'payment_schedules',
  'staff_collections',
  'customers',
];
export async function reportSource(): Promise<Source> {
  const at = Date.now();
  const rows = (table: string, fields: string) =>
    fetchAllRows(() => supabase.from(table).select(fields).order('id'));
  const [groups, members, ledger, cash, auctions, schedules, pending] = await Promise.all([
    rows('chit_groups', 'id,name,status,value,accounting_type,monthly_installment,duration_months'),
    rows('chit_members', 'id,chit_group_id,customer_id,participation_share,bid_status,customers(full_name)'),
    rows(
      'chit_member_transactions',
      'id,chit_member_id,amount,payment_type,status,transaction_date,notes,payment_schedules(month_number),auctions(auction_number)',
    ),
    rows('cash_collections', 'id,chit_member_id,amount,recorded_at,month_number'),
    rows('auctions', 'id,chit_group_id,auction_number,status,final_due_amount,installment_due'),
    rows('payment_schedules', 'id,chit_member_id,month_number,amount,due_date,paid'),
    fetchAllRows(() =>
      supabase.from('staff_collections').select('id,amount').eq('status', 'pending').order('id'),
    ).catch(() => null),
  ]);
  return { groups, members, ledger, cash, auctions, schedules, pending, at };
}
