'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { TrendingUp, ShoppingBag, Calendar, Users, Star, DollarSign, Clock, ChevronRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatDate, STATUS_COLORS } from '@/lib/utils';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function AdminDashboard() {
  const { user, isAdmin } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (user && !isAdmin()) router.push('/dashboard');
    if (!user) router.push('/auth/login?redirect=/admin/dashboard');
  }, [user]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => analyticsAPI.getDashboard().then((r) => r.data.data),
    refetchInterval: 60000,
  });

  const stats = [
    { label: "Today's Revenue", value: data ? `₹${data.today.revenue.toLocaleString('en-IN')}` : '—', icon: DollarSign, color: 'text-gold', change: null },
    { label: "Today's Orders", value: data?.today.orders ?? '—', icon: ShoppingBag, color: 'text-blue-400', change: null },
    { label: "Today's Reservations", value: data?.today.reservations ?? '—', icon: Calendar, color: 'text-purple-400', change: null },
    { label: 'Monthly Revenue', value: data ? `₹${data.monthly.revenue.toLocaleString('en-IN')}` : '—', icon: TrendingUp, color: 'text-emerald-400', change: data?.monthly.revenueGrowth },
    { label: 'Total Customers', value: data?.totals.users ?? '—', icon: Users, color: 'text-orange-400', change: null },
    { label: 'Avg Rating', value: data?.totals.avgRating ?? '—', icon: Star, color: 'text-yellow-400', change: null },
    { label: 'Pending Reservations', value: data?.totals.pendingReservations ?? '—', icon: Clock, color: 'text-red-400', change: null },
    { label: 'Total Orders', value: data?.totals.orders ?? '—', icon: ShoppingBag, color: 'text-teal-400', change: null },
  ];

  return (
    <div className="min-h-screen bg-dark">
      {/* Admin Nav */}
      <div className="bg-dark-card border-b border-dark-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl text-cream">Admin Dashboard</h1>
            <p className="font-sans text-xs text-cream/40">Welcome back, {user?.name}</p>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            {[['Menu', '/admin/menu'], ['Categories', '/admin/categories'], ['Reservations', '/admin/reservations'], ['Orders', '/admin/orders'], ['Customers', '/admin/customers'], ['Reviews', '/admin/reviews']].map(([label, href]) => (
              <Link key={href} href={href} className="nav-link text-[10px]">{label}</Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="font-sans text-xs text-cream/40 tracking-wider uppercase">{stat.label}</p>
                <stat.icon size={16} className={stat.color} />
              </div>
              <p className="font-display text-2xl font-semibold text-cream">{isLoading ? '—' : stat.value}</p>
              {stat.change !== null && stat.change !== undefined && (
                <p className={cn('font-sans text-xs mt-1', stat.change >= 0 ? 'text-emerald-400' : 'text-red-400')}>
                  {stat.change >= 0 ? '↑' : '↓'} {Math.abs(stat.change)}% vs last month
                </p>
              )}
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Orders */}
          <div className="glass-card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
              <h3 className="font-display text-lg text-cream">Recent Orders</h3>
              <Link href="/admin/orders" className="text-xs text-gold hover:underline flex items-center gap-1">View All <ChevronRight size={12} /></Link>
            </div>
            <div className="divide-y divide-dark-border">
              {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-6 py-3 flex gap-3 animate-pulse">
                  <div className="h-3 skeleton rounded w-24" />
                  <div className="h-3 skeleton rounded flex-1" />
                </div>
              )) : data?.recentOrders.map((order: any) => (
                <div key={order.id} className="px-6 py-3 flex items-center justify-between hover:bg-white/2 transition-colors">
                  <div>
                    <p className="font-sans text-xs font-semibold text-cream">{order.order_number}</p>
                    <p className="font-sans text-xs text-cream/40">{order.user_name || 'Guest'} · {formatDate(order.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={cn('font-sans text-xs px-2 py-1 rounded-full', STATUS_COLORS[order.status])}>
                      {order.status}
                    </span>
                    <span className="font-sans text-xs font-bold text-cream">₹{parseFloat(order.total).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Reservations */}
          <div className="glass-card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
              <h3 className="font-display text-lg text-cream">Recent Reservations</h3>
              <Link href="/admin/reservations" className="text-xs text-gold hover:underline flex items-center gap-1">View All <ChevronRight size={12} /></Link>
            </div>
            <div className="divide-y divide-dark-border">
              {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-6 py-3 flex gap-3 animate-pulse">
                  <div className="h-3 skeleton rounded w-24" />
                  <div className="h-3 skeleton rounded flex-1" />
                </div>
              )) : data?.recentReservations.map((r: any) => (
                <div key={r.id} className="px-6 py-3 flex items-center justify-between hover:bg-white/2 transition-colors">
                  <div>
                    <p className="font-sans text-xs font-semibold text-cream">{r.name}</p>
                    <p className="font-sans text-xs text-cream/40">{r.date} at {r.time} · {r.guests} guests</p>
                  </div>
                  <span className={cn('font-sans text-xs px-2 py-1 rounded-full', STATUS_COLORS[r.status])}>
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Items */}
        {data?.topItems?.length > 0 && (
          <div className="glass-card overflow-hidden">
            <div className="px-6 py-4 border-b border-dark-border">
              <h3 className="font-display text-lg text-cream">Top Selling Items (Last 30 days)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-border">
                    {['Item', 'Qty Sold', 'Revenue'].map((h) => (
                      <th key={h} className="px-6 py-3 text-left font-sans text-[10px] font-semibold tracking-widest uppercase text-cream/30">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-border">
                  {data.topItems.map((item: any, i: number) => (
                    <tr key={i} className="hover:bg-white/2 transition-colors">
                      <td className="px-6 py-3">
                        <p className="font-sans text-xs font-semibold text-cream">{item.name}</p>
                        <p className="font-sans text-xs text-cream/40">₹{parseFloat(item.price).toLocaleString('en-IN')}</p>
                      </td>
                      <td className="px-6 py-3 font-sans text-xs text-cream/70">{item.total_sold}</td>
                      <td className="px-6 py-3 font-sans text-xs font-bold text-gold">₹{parseFloat(item.total_revenue).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
