'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShoppingCart, User, LogOut, ChevronDown, Calendar } from 'lucide-react';
import { useAuthStore, useCartStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Menu', href: '/menu' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Reservation', href: '/reservation' },
  { label: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuthStore();
  const { itemCount, toggleCart } = useCartStore();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const isHome = pathname === '/';

  return (
    <>
      <motion.header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
          scrolled || !isHome
            ? 'bg-dark/95 backdrop-blur-xl border-b border-dark-border shadow-dark'
            : 'bg-transparent'
        )}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-18">
          {/* Logo */}
          <Link href="/" className="flex flex-col">
            <span className="font-display text-2xl font-bold tracking-wider text-cream">AURUM</span>
            <span className="font-sans text-[8px] tracking-[0.5em] uppercase text-gold">RESTAURANT</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn('nav-link', pathname === link.href && 'text-gold after:w-full')}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            {/* Cart */}
            <button
              onClick={toggleCart}
              className="relative p-2 text-cream/70 hover:text-gold transition-colors"
              aria-label="Open cart"
            >
              <ShoppingCart size={18} />
              {itemCount() > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold text-dark text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {itemCount()}
                </span>
              )}
            </button>

            {/* User */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 text-cream/70 hover:text-gold transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center">
                    <span className="text-gold text-xs font-bold">{user.name[0]}</span>
                  </div>
                  <ChevronDown size={14} className={cn('transition-transform', userMenuOpen && 'rotate-180')} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 top-full mt-2 w-52 glass-card rounded shadow-dark py-2"
                    >
                      <div className="px-4 py-3 border-b border-dark-border">
                        <p className="font-sans text-xs text-gold font-semibold tracking-wider">{user.name}</p>
                        <p className="font-sans text-xs text-cream/40 mt-0.5 truncate">{user.email}</p>
                      </div>
                      <Link href="/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-xs font-sans text-cream/70 hover:text-gold hover:bg-white/5 transition-colors">
                        <User size={14} /> Dashboard
                      </Link>
                      <Link href="/dashboard/orders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-xs font-sans text-cream/70 hover:text-gold hover:bg-white/5 transition-colors">
                        <Calendar size={14} /> My Orders
                      </Link>
                      {isAdmin() && (
                        <Link href="/admin/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-xs font-sans text-gold hover:bg-gold/10 transition-colors border-t border-dark-border">
                          <span className="w-2 h-2 bg-gold rounded-full" /> Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-sans text-red-400 hover:bg-red-400/10 transition-colors border-t border-dark-border"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link href="/auth/login" className="hidden sm:flex items-center gap-1.5 text-xs font-sans font-semibold tracking-widest uppercase text-cream/70 hover:text-gold transition-colors">
                <User size={14} /> Login
              </Link>
            )}

            {/* Book CTA */}
            <Link href="/reservation" className="hidden sm:flex btn-gold text-xs py-2.5 px-5 rounded-none gap-2">
              <Calendar size={13} /> Book a Table
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-cream/70 hover:text-gold transition-colors"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div className="absolute inset-0 bg-dark/95 backdrop-blur-xl" onClick={() => setMobileOpen(false)} />
            <div className="absolute right-0 top-0 bottom-0 w-72 bg-dark-card border-l border-dark-border flex flex-col pt-24 px-8">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07 }}
                >
                  <Link
                    href={link.href}
                    className={cn('block py-4 font-sans text-sm font-medium tracking-widest uppercase border-b border-dark-border transition-colors',
                      pathname === link.href ? 'text-gold' : 'text-cream/70 hover:text-gold'
                    )}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <div className="mt-8">
                <Link href="/reservation" className="btn-gold w-full justify-center text-xs py-3">
                  Book a Table
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer to prevent content behind fixed nav */}
      {!isHome && <div className="h-18" />}
    </>
  );
}
