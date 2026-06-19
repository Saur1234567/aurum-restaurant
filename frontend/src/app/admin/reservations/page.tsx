'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reservationAPI } from '@/lib/api';
import { cn, formatDate, STATUS_COLORS } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminReservationsPage() {
  const qc = useQueryClient();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data } = useQuery({
    queryKey: ['admin-reservations', { status, page }],
    queryFn: () => reservationAPI.getAll({ status: status || undefined, page, limit: 20 }).then((r) => r.data.data),
    refetchInterval: 30000,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => reservationAPI.updateStatus(id, { status }),
    onSuccess: () => { toast.success('Status updated'); qc.invalidateQueries({ queryKey: ['admin-reservations'] }); },
  });

  const STATUS_LIST = ['pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show'];

  return (
    <div className="min-h-screen bg-dark">
      <div className="bg-dark-card border-b border-dark-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="font-display text-2xl text-cream">Reservations</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Status Filter */}
        <div className="flex gap-2 flex-wrap mb-8">
          {['', ...STATUS_LIST].map((s) => (
            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
              className={cn('px-4 py-2 text-xs font-sans font-semibold tracking-wider uppercase border transition-all',
                status === s ? 'bg-gold border-gold text-dark' : 'border-dark-border text-cream/40 hover:border-gold/40 hover:text-gold')}>
              {s || 'All'}
            </button>
          ))}
        </div>

        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-border">
                  {['Ref #', 'Guest', 'Date & Time', 'Guests', 'Occasion', 'Status', 'Update'].map((h) => (
                    <th key={h} className="px-5 py-4 text-left font-sans text-[10px] font-semibold tracking-widest uppercase text-cream/30">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border">
                {data?.reservations.map((r: any) => (
                  <tr key={r.id} className="hover:bg-white/2 transition-colors">
                    <td className="px-5 py-4 font-sans text-xs font-mono text-gold">{r.reservation_number}</td>
                    <td className="px-5 py-4">
                      <p className="font-sans text-xs font-semibold text-cream">{r.name}</p>
                      <p className="font-sans text-xs text-cream/40">{r.email}</p>
                      <p className="font-sans text-xs text-cream/40">{r.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-sans text-xs text-cream">{formatDate(r.date)}</p>
                      <p className="font-sans text-xs text-cream/40">{r.time}</p>
                    </td>
                    <td className="px-5 py-4 font-sans text-xs text-cream/70">{r.guests}</td>
                    <td className="px-5 py-4 font-sans text-xs text-cream/50">{r.occasion || '—'}</td>
                    <td className="px-5 py-4">
                      <span className={cn('font-sans text-xs px-2 py-1 rounded-full', STATUS_COLORS[r.status])}>{r.status}</span>
                    </td>
                    <td className="px-5 py-4">
                      <select defaultValue={r.status}
                        onChange={(e) => updateMutation.mutate({ id: r.id, status: e.target.value })}
                        className="input-dark bg-dark-50 text-xs py-1.5 pr-6 min-w-32">
                        {STATUS_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-dark-border">
              <p className="font-sans text-xs text-cream/30">{data.pagination.total} total reservations</p>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 border border-dark-border text-xs text-cream/50 hover:border-gold/40 disabled:opacity-30 transition-all">←</button>
                <button disabled={page === Math.ceil(data.pagination.total / 20)} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 border border-dark-border text-xs text-cream/50 hover:border-gold/40 disabled:opacity-30 transition-all">→</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
