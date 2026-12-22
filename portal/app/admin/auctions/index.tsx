import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppLogo } from '../../../components/AppLogo';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { supabase } from '../../../lib/supabase';
import {
  dedupeAuctionRows,
  filterScheduledUpcomingForTab,
  sanitizePlaceholderAuctionSchedules,
} from '../../../lib/auctionUtils';
import { getAuctionWinnerDisplayName } from '../../../lib/auctionWinner';
import { AuctionHistoryPanel } from '../../../components/admin/auctions/AuctionHistoryPanel';

// ─── Types ────────────────────────────────────────────────────
export type AuctionRow = {
  id: string;
  chit_group_id: string;
  auction_number: number | null;
  status: string;
  scheduled_at: string | null;
  closes_at: string | null;
  ended_at: string | null;
  current_bid: number;
  min_bid: number;
  max_bid: number | null;
  discount_amount: number;
  dividend_amount: number;
  final_due_amount: number;
  winner_prize_amount: number;
  winner_name: string | null;
  winner_member_id: string | null;
  chit_groups: { name: string; group_code: string; value: number; capacity: number; accounting_type?: string; status: string } | null;
  _bid_count?: number;
  _winner_display?: string;
};

// ─── Helpers ──────────────────────────────────────────────────
const fmt = (d: string | null) => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};
const fmtRupees = (paise: number) => `₹${Math.round(paise / 100).toLocaleString('en-IN')}`;
const statusColor = (s: string) =>
  s === 'live' ? '#10B981' : s === 'completed' ? '#005E7D' : s === 'cancelled' ? '#EF4444' : '#F59E0B';
const statusBg = (s: string) =>
  s === 'live' ? '#D1FAE5' : s === 'completed' ? '#E0F2FE' : s === 'cancelled' ? '#FEE2E2' : '#FEF3C7';

async function loadAuctionRows(): Promise<AuctionRow[]> {
  const rows: AuctionRow[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabase.from('auctions')
      .select('*, chit_groups(name, group_code, value, capacity, accounting_type, status)')
      .order('scheduled_at', { ascending: false }).order('id', { ascending: true })
      .range(offset, offset + 499);
    if (error) throw error;
    rows.push(...((data || []) as AuctionRow[]));
    if (!data || data.length < 500) return rows;
  }
}

export default function AdminAuctionsIndex() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'history' | 'upcoming'>('upcoming');
  const [refreshing, setRefreshing] = useState(false);
  const [allAuctions, setAllAuctions] = useState<AuctionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchAll = async () => {
    try {
      let rows = await loadAuctionRows();
      const sanitized = await sanitizePlaceholderAuctionSchedules(supabase, rows);
      if (sanitized) {
        rows = await loadAuctionRows();
      }
      rows = [
        ...dedupeAuctionRows(rows).filter(row => !['completed', 'cancelled'].includes(row.status)),
        ...rows.filter(row => ['completed', 'cancelled'].includes(row.status)),
      ];

      const ids = rows.map(r => r.id);
      if (ids.length > 0) {
        const countMap: Record<string, number> = {};
        for (let chunk = 0; chunk < ids.length; chunk += 100) {
          for (let offset = 0; ; offset += 500) {
            const { data: bidCounts, error } = await supabase.from('auction_bids')
              .select('id, auction_id').in('auction_id', ids.slice(chunk, chunk + 100))
              .eq('is_retracted', false).order('id', { ascending: true }).range(offset, offset + 499);
            if (error) throw error;
            for (const b of bidCounts || []) countMap[b.auction_id] = (countMap[b.auction_id] || 0) + 1;
            if (!bidCounts || bidCounts.length < 500) break;
          }
        }
        rows.forEach(r => { r._bid_count = countMap[r.id] || 0; });
      }

      const winnerMemberIds = [
        ...new Set(
          rows
            .map((r) => r.winner_member_id)
            .filter((id): id is string => !!id),
        ),
      ];
      if (winnerMemberIds.length > 0) {
        const { data: winnerMembers } = await supabase
          .from('chit_members')
          .select('id, ticket_number, customers(full_name)')
          .in('id', winnerMemberIds);
        const memberRefs = (winnerMembers || []).map((m: any) => ({
          id: m.id,
          ticket_number: m.ticket_number,
          customers: Array.isArray(m.customers) ? m.customers[0] : m.customers,
        }));
        rows.forEach((r) => {
          r._winner_display = getAuctionWinnerDisplayName(r, memberRefs);
        });
      } else {
        rows.forEach((r) => {
          r._winner_display = getAuctionWinnerDisplayName(r, []);
        });
      }

      setAllAuctions(rows);
      setFetchError(null);
    } catch (err) {
      console.error('Error fetching auctions:', err);
      setFetchError('Could not update auction records. Pull down to retry; existing records may be out of date.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    // Debounced refetch shared by both realtime tables (coalesces bursts of bids).
    const scheduleRefetch = () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      refreshTimer.current = setTimeout(fetchAll, 400);
    };
    const ch = supabase.channel('admin-auctions-rt')
      // Auction status / settlement changes (live banner, history, winner).
      .on('postgres_changes', { event: '*', schema: 'public', table: 'auctions' }, scheduleRefetch)
      // Bids drive the per-row bid counts shown on this dashboard — without this
      // subscription the counts only changed on auction status updates, never on
      // new bids. (Requires migration 031 to publish auction_bids to realtime.)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'auction_bids' }, scheduleRefetch)
      .subscribe();

    // Safety-net poll: if realtime drops (app backgrounded, network change),
    // the dashboard still converges within 15s instead of needing a manual refresh.
    const poll = setInterval(fetchAll, 15000);

    return () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      clearInterval(poll);
      supabase.removeChannel(ch);
    };
  }, []);

  const live = allAuctions.filter(a => a.status === 'live');
  const upcoming = allAuctions.filter(a => a.status === 'upcoming');
  const scheduledUpcoming = filterScheduledUpcomingForTab(allAuctions);
  const pending = upcoming.filter(auction => !scheduledUpcoming.includes(auction)).sort((left, right) =>
    (left.chit_groups?.name || '').localeCompare(right.chit_groups?.name || '')
    || (left.auction_number ?? 0) - (right.auction_number ?? 0),
  );
  const history = allAuctions.filter(a => a.status === 'completed' || a.status === 'cancelled');


  return (
    <SafeAreaView style={st.container} edges={['top']}>
      {/* App Bar */}
      <View testID="admin-heading" style={st.appBar}>
        <View style={st.appBarLeft}>
          <AppLogo size={36} />
          <Text style={st.appBarTitle}>Auctions</Text>
        </View>
        <TouchableOpacity
          style={st.liveBtn}
          accessibilityRole="button"
          onPress={() => { Haptics.selectionAsync(); router.push('/admin/groups'); }}
        >
          <Text style={st.liveBtnText}>Browse Groups</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={st.tabs}>
        {(['upcoming', 'history'] as const).map(t => (
          <TouchableOpacity key={t} style={[st.tab, activeTab === t && st.tabActive]} onPress={() => { setActiveTab(t); Haptics.selectionAsync(); }}>
            <Text style={[st.tabText, activeTab === t && st.tabTextActive]}>
              {t === 'upcoming' ? `Upcoming  ${upcoming.length > 0 ? `(${upcoming.length})` : ''}` : 'History'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#005E7D" />}>

        {!!fetchError && <Text style={{ color: '#B91C1C', marginBottom: 14 }}>{fetchError}</Text>}

        {loading ? (
          <ActivityIndicator color="#005E7D" size="large" style={{ marginTop: 60 }} />
        ) : activeTab === 'upcoming' ? (
          <UpcomingTab live={live} scheduled={scheduledUpcoming} pending={pending} router={router} />
        ) : (
          <AuctionHistoryPanel history={history} />
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Upcoming Tab ─────────────────────────────────────────────
function UpcomingTab({ live, scheduled, pending, router }: {
  live: AuctionRow[];
  scheduled: AuctionRow[];
  pending: AuctionRow[];
  router: ReturnType<typeof useRouter>;
}) {
  const liveGroups = new Set(live.map(auction => auction.chit_group_id));
  return (
    <View>
      {live.map(auction => (
        <TouchableOpacity
          key={auction.id}
          accessibilityRole="button"
          style={st.liveBanner}
          onPress={() => router.push({ pathname: '/admin/auctions/live', params: { auctionId: auction.id } })}
        >
          <View style={st.livePulse} />
          <View style={{ flex: 1 }}>
            <Text style={st.liveBannerTitle}>Open Live Auction</Text>
            <Text style={st.liveBannerSub}>
              {auction.chit_groups?.name} · Auction #{auction.auction_number} · {auction._bid_count || 0} bids
            </Text>
          </View>
        </TouchableOpacity>
      ))}

      {!live.length && <Text style={st.noLiveSub}>No auction is currently live.</Text>}

      {([
        { title: 'Scheduled Auctions', rows: scheduled, configured: true },
        { title: 'Auctions to Set Up', rows: pending, configured: false },
      ]).map(({ title, rows, configured }) => rows.length > 0 && (
        <React.Fragment key={title}>
          <Text style={st.sectionTitle}>{title}</Text>
          {rows.map(a => {
            const groupHasLiveAuction = liveGroups.has(a.chit_group_id);
            const canStart = a.chit_groups?.status === 'active' && !groupHasLiveAuction;
            return (
              <View key={a.id} style={st.upcomingCard}>
                <View style={st.upcomingHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={st.upcomingGroup}>{a.chit_groups?.name}</Text>
                    <Text style={st.upcomingCode}>{a.chit_groups?.group_code ? `${a.chit_groups.group_code} · ` : ''}Auction #{a.auction_number}</Text>
                  </View>
                  <View style={[st.statusPill, { backgroundColor: statusBg('upcoming') }]}>
                    <Text style={[st.statusPillText, { color: statusColor('upcoming') }]}>{configured ? 'SCHEDULED' : 'NEEDS SETUP'}</Text>
                  </View>
                </View>

                {configured && <View style={st.upcomingGrid}>
                  <View style={st.upcomingCell}>
                    <Text style={st.cellLabel}>STARTS</Text>
                    <Text style={st.cellVal}>{fmt(a.scheduled_at)}</Text>
                  </View>
                  <View style={st.upcomingCell}>
                    <Text style={st.cellLabel}>CLOSES</Text>
                    <Text style={st.cellVal}>{fmt(a.closes_at)}</Text>
                  </View>
                  <View style={st.upcomingCell}>
                    <Text style={st.cellLabel}>CHIT VALUE</Text>
                    <Text style={st.cellVal}>{fmtRupees(a.chit_groups?.value || 0)}</Text>
                  </View>
                  <View style={st.upcomingCell}>
                    <Text style={st.cellLabel}>BID RANGE</Text>
                    <Text style={st.cellVal}>{fmtRupees(a.min_bid)} – {a.max_bid ? fmtRupees(a.max_bid) : 'No max'}</Text>
                  </View>
                </View>}
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`${canStart ? 'Start live auction' : 'Open group'} · ${a.chit_groups?.name || 'Chit group'} · Auction #${a.auction_number}`}
                  style={st.auctionAction}
                  onPress={() => router.push({
                    pathname: '/admin/groups/[id]',
                    params: {
                      id: a.chit_group_id,
                      ...(canStart ? { prepareAuction: a.id } : {}),
                    },
                  })}
                >
                  <Text style={st.liveBtnText}>{canStart ? 'Start Live Auction' : 'Open Group'}</Text>
                </TouchableOpacity>
                {groupHasLiveAuction && <Text style={st.noLiveSub}>Another auction is live in this group.</Text>}
                {a.chit_groups?.status === 'draft' && <Text style={st.noLiveSub}>Activate this group before starting an auction.</Text>}
              </View>
            );
          })}
        </React.Fragment>
      ))}

      {!live.length && scheduled.length === 0 && pending.length === 0 && (
        <View style={st.emptyCard}>
          <Text style={st.emptyText}>No upcoming auctions configured yet.</Text>
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────
const st = StyleSheet.create({
  auctionAction: { backgroundColor: '#005E7D', borderRadius: 10, minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  container: { flex: 1, backgroundColor: '#F8F9FF' },
  appBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 64, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  appBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarContainer: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  avatar: { width: '100%', height: '100%' },
  appBarTitle: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 20, color: '#0F172A', letterSpacing: -0.5 },
  liveBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#10B981', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 100 },
  liveBtnText: { fontFamily: 'Inter_700Bold', fontSize: 11, color: '#FFFFFF', letterSpacing: 0.5 },
  tabs: { flexDirection: 'row', backgroundColor: '#FFFFFF', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  tab: { paddingVertical: 14, marginRight: 24, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: '#005E7D' },
  tabText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: '#64748B' },
  tabTextActive: { color: '#005E7D' },
  scroll: { padding: 20, paddingBottom: 40 },
  sectionTitle: { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 16, color: '#0F172A', marginBottom: 14, marginTop: 4 },

  // Live banner
  liveBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#10B981', borderRadius: 18, padding: 18, marginBottom: 20, gap: 12 },
  livePulse: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#FFFFFF' },
  liveBannerTitle: { fontFamily: 'Inter_700Bold', fontSize: 11, color: '#FFFFFF', letterSpacing: 1, marginBottom: 4 },
  liveBannerSub: { fontFamily: 'Inter_500Medium', fontSize: 13, color: 'rgba(255,255,255,0.85)' },

  noLiveSub: { fontFamily: 'Inter_400Regular', fontSize: 12, color: '#94A3B8', textAlign: 'center', lineHeight: 18 },

  // Upcoming card
  upcomingCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#F1F5F9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  upcomingHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  upcomingGroup: { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 16, color: '#0B1C30' },
  upcomingCode: { fontFamily: 'Inter_500Medium', fontSize: 12, color: '#64748B', marginTop: 2 },
  upcomingGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  upcomingCell: { minWidth: '45%' },

  // Status pill
  statusPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 100 },
  statusPillText: { fontFamily: 'Inter_700Bold', fontSize: 10, letterSpacing: 0.5 },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  statCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#F1F5F9' },
  statLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 9, color: '#94A3B8', letterSpacing: 0.8, marginBottom: 4 },
  statVal: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 18, color: '#0B1C30' },

  // History card
  historyCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#F1F5F9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  historyHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  historyGroup: { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 16, color: '#0B1C30' },
  historyCode: { fontFamily: 'Inter_500Medium', fontSize: 12, color: '#64748B', marginTop: 2 },
  historyDateRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  historyDateLabel: { fontFamily: 'Inter_500Medium', fontSize: 12, color: '#94A3B8' },
  historyDateVal: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: '#0B1C30' },

  // Winner bar
  winnerBar: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F0FDF4', borderRadius: 14, padding: 12, marginBottom: 14, borderWidth: 1, borderColor: '#BBF7D0' },
  winnerAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center' },
  winnerAvatarText: { fontFamily: 'Inter_700Bold', fontSize: 16, color: '#FFFFFF' },
  winnerLabel: { fontFamily: 'Inter_700Bold', fontSize: 9, color: '#64748B', letterSpacing: 0.5 },
  winnerName: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: '#0B1C30' },
  winnerPrize: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 16, color: '#005E7D' },

  // Settlement grid
  settlementGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  settlementCell: { minWidth: '45%', backgroundColor: '#F8FAFC', borderRadius: 10, padding: 10 },

  // Shared cell styles
  cellLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 9, color: '#94A3B8', letterSpacing: 0.8, marginBottom: 3 },
  cellVal: { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 14, color: '#0B1C30' },
  cellValGreen: { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 14, color: '#10B981' },

  emptyCard: { backgroundColor: '#F8FAFC', borderRadius: 16, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 22 },
});
