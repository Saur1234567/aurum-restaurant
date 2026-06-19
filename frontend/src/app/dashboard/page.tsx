'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingBag, Calendar, DollarSign, User, ChevronRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { userAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { cn, formatDate, STATUS_COLORS } from '@/lib/utils';

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) router.push('/auth/login?redirect=/dashboard');
  }, [user]);

  const { data } = useQuery({
    queryKey: ['user-dashboard'],
    queryFn: () => userAPI.getDashboard().then((r) => r.data.data),
    enabled: !!user,
  });

  if (!user) return null;

  const stats = [
    { label: 'Total Orders', value: data?.stats.orders ?? '—', icon: ShoppingBag, color: 'text-blue-400' },
    { label: 'Reservations', value: data?.stats.reservations ?? '—', icon: Calendar, color: 'text-purple-400' },
    { label: 'Total Spent', value: data ? `₹${data.stats.spent.toLocaleString('en-IN')}` : '—', icon: DollarSign, color: 'text-gold' },
  ];

  return (
    <div className="min-h-screen bg-dark">
      <div className="bg-dark-card border-b border-dark-border">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl text-cream">My Dashboard</h1>
            <p className="font-sans text-xs text-cream/40">Welcome back, {user.name}</p>
          </div>
          <div className="flex gap-3">
            <Link href="/dashboard/profile" className="btn-outline-gold text-xs py-2.5">Profile</Link>
            <button onClick={logout} className="font-sans text-xs text-red-400 hover:text-red-300 transition-colors">Sign Out</button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="font-sans text-xs text-cream/40 tracking-wider uppercase">{s.label}</p>
                <s.icon size={16} className={s.color} />
              </div>
              <p className="font-display text-2xl font-semibold text-cream">{s.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <div className="glass-card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
              <h3 className="font-display text-lg text-cream">Recent Orders</h3>
              <Link href="/dashboard/orders" className="text-xs text-gold hover:underline flex items-center gap-1">View All <ChevronRight size={12} /></Link>
            </div>
            <div className="divide-y divide-dark-border">
              {!data ? (
                Array.from({ length: 3 }).map((_, i) => <div key={i} className="px-6 py-3 h-14 skeleton" />)
              ) : data.recentOrders.length === 0 ? (
                <div className="px-6 py-8 text-center">
                  <ShoppingBag size={32} className="text-dark-border mx-auto mb-2" />
                  <p className="font-sans text-xs text-cream/30">No orders yet</p>
                  <Link href="/menu" className="text-xs text-gold hover:underline mt-2 inline-block">Browse Menu</Link>
                </div>
              ) : data.recentOrders.map((order: any) => (
                <div key={order.id} className="px-6 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-sans text-xs font-semibold text-cream">{order.order_number}</p>
                    <p className="font-sans text-xs text-cream/40 truncate max-w-40">{order.item_names}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={cn('font-sans text-xs px-2 py-1 rounded-full', STATUS_COLORS[order.status])}>{order.status}</span>
                    <span className="font-sans text-xs font-bold text-cream">₹{parseFloat(order.total).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Reservations */}
          <div className="glass-card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
              <h3 className="font-display text-lg text-cream">Upcoming Reservations</h3>
              <Link href="/reservation" className="text-xs text-gold hover:underline flex items-center gap-1">Book <ChevronRight size={12} /></Link>
            </div>
            <div className="divide-y divide-dark-border">
              {!data ? (
                Array.from({ length: 2 }).map((_, i) => <div key={i} className="px-6 py-3 h-14 skeleton" />)
              ) : data.upcomingReservations.length === 0 ? (
                <div className="px-6 py-8 text-center">
                  <Calendar size={32} className="text-dark-border mx-auto mb-2" />
                  <p className="font-sans text-xs text-cream/30">No upcoming reservations</p>
                  <Link href="/reservation" className="text-xs text-gold hover:underline mt-2 inline-block">Book a Table</Link>
                </div>
              ) : data.upcomingReservations.map((r: any) => (
                <div key={r.id} className="px-6 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-sans text-xs font-semibold text-cream">{formatDate(r.date)} at {r.time}</p>
                    <p className="font-sans text-xs text-cream/40">{r.guests} guests {r.occasion ? `· ${r.occasion}` : ''}</p>
                  </div>
                  <span className={cn('font-sans text-xs px-2 py-1 rounded-full', STATUS_COLORS[r.status])}>{r.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Book Table', href: '/reservation', icon: Calendar },
            { label: 'Order Food', href: '/menu', icon: ShoppingBag },
            { label: 'My Orders', href: '/dashboard/orders', icon: ShoppingBag },
            { label: 'My Profile', href: '/dashboard/profile', icon: User },
          ].map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} className="glass-card p-4 flex flex-col items-center gap-3 hover:border-gold/40 transition-all group">
              <Icon size={20} className="text-gold group-hover:scale-110 transition-transform" />
              <span className="font-sans text-xs text-cream/60 group-hover:text-cream transition-colors">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
