'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Calendar, ChevronRight, MapPin, Clock, Phone, Star, Play } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { menuAPI, reviewAPI } from '@/lib/api';
import FoodCard from '@/components/ui/FoodCard';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.1, ease: 'easeOut' } }),
};

function Section({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref} initial="hidden" animate={inView ? 'visible' : 'hidden'} className={className}>
      {children}
    </motion.div>
  );
}

export default function HomePage() {
  const { data: specialsData } = useQuery({
    queryKey: ['chef-specials'],
    queryFn: () => menuAPI.getChefSpecials().then((r) => r.data.data.items),
  });

  const { data: reviewsData } = useQuery({
    queryKey: ['reviews-featured'],
    queryFn: () => reviewAPI.getAll({ is_featured: 'true', limit: 3 }).then((r) => r.data.data.reviews),
  });

  return (
    <>
      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-dark">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-dark via-dark/80 to-dark/30 z-10" />
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&q=80')] bg-cover bg-center" />
        </div>

        {/* Social Sidebar */}
        <div className="absolute left-6 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-4 hidden md:flex">
          {['instagram', 'facebook', 'whatsapp'].map((s) => (
            <a key={s} href="#" className="w-8 h-8 border border-cream/20 hover:border-gold flex items-center justify-center text-cream/40 hover:text-gold transition-all text-xs uppercase">
              {s[0]}
            </a>
          ))}
        </div>

        {/* Content */}
        <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-16 pt-24 pb-16">
          <div className="max-w-2xl">
            <motion.p variants={fadeUp} custom={0} initial="hidden" animate="visible" className="section-label mb-4">
              Fine Dining Experience
            </motion.p>
            <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="visible"
              className="font-display font-semibold leading-none mb-2"
              style={{ fontSize: 'clamp(4rem, 10vw, 8rem)' }}
            >
              <span className="block text-cream">EXQUISITE</span>
              <span className="block gold-text">FLAVORS</span>
            </motion.h1>
            <motion.div variants={fadeUp} custom={2} initial="hidden" animate="visible" className="w-16 h-px bg-gold-gradient mb-6" />
            <motion.p variants={fadeUp} custom={3} initial="hidden" animate="visible"
              className="font-sans text-sm text-cream/70 leading-relaxed max-w-md mb-10"
            >
              A culinary journey of taste, passion & elegance. Experience the art of fine dining like never before.
            </motion.p>
            <motion.div variants={fadeUp} custom={4} initial="hidden" animate="visible" className="flex flex-wrap gap-4">
              <Link href="/reservation" className="btn-gold gap-2">
                Book a Table <ArrowRight size={15} />
              </Link>
              <Link href="/menu" className="btn-outline-gold gap-2">
                Explore Menu <Calendar size={14} />
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Slide indicator */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 z-20 hidden md:flex flex-col items-center gap-3">
          <span className="font-sans text-xs text-gold font-semibold">01</span>
          <div className="w-px h-20 bg-dark-border relative overflow-hidden">
            <motion.div className="absolute inset-x-0 top-0 bg-gold" style={{ height: '60%' }} animate={{ y: ['-100%', '200%'] }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }} />
          </div>
          <span className="font-sans text-xs text-cream/30 font-semibold">03</span>
        </div>

        {/* Info Bar */}
        <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-cream/10">
          <div className="max-w-7xl mx-auto px-6 py-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: MapPin, label: 'Location', value: '123 Gourmet Street, Foodie City' },
              { icon: Clock, label: 'Opening Hours', value: 'Mon – Sun  |  11:00 AM – 11:00 PM' },
              { icon: Phone, label: 'Contact', value: '+91 98765 43210\ninfo@aurum.com' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon size={14} className="text-gold mt-1 shrink-0" />
                <div>
                  <p className="font-sans text-[10px] font-semibold tracking-widest uppercase text-gold mb-1">{label}</p>
                  <p className="font-sans text-xs text-cream/60 leading-relaxed whitespace-pre-line">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT STRIP ── */}
      <Section className="py-24 bg-dark-100">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          {/* Image side */}
          <motion.div variants={fadeUp} className="relative">
            <div className="aspect-[4/3] overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1550966871-3ed3cfd6a5e7?w=800&q=80"
                alt="Restaurant ambience"
                fill className="object-cover"
              />
            </div>
            <button className="absolute inset-0 flex items-end justify-start p-6 group">
              <div className="flex items-center gap-3 glass-card px-4 py-3">
                <div className="w-10 h-10 bg-gold rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play size={14} fill="currentColor" className="text-dark ml-0.5" />
                </div>
                <span className="font-sans text-xs font-semibold tracking-widest uppercase text-cream/80">Ambience Tour</span>
              </div>
            </button>
          </motion.div>

          {/* Text side */}
          <div>
            <motion.p variants={fadeUp} className="section-label mb-4">About Us</motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="section-title text-cream mb-6">
              WHERE TASTE<br />MEETS ELEGANCE
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="font-sans text-sm text-cream/60 leading-relaxed mb-10">
              At Aurum, we believe dining is more than just food – it's an experience. Our chefs craft every dish with premium ingredients and artistic passion to delight your senses.
            </motion.p>

            <div className="grid grid-cols-3 gap-6">
              {[
                { icon: '👨‍🍳', title: 'Expert Chefs', desc: 'Crafted by experienced culinary masters.' },
                { icon: '🌿', title: 'Fresh Ingredients', desc: 'We use only the freshest & finest ingredients.' },
                { icon: '✨', title: 'Unforgettable', desc: 'Elegant ambiance & impeccable service.' },
              ].map((item) => (
                <motion.div key={item.title} variants={fadeUp} custom={1} className="text-center">
                  <div className="text-2xl mb-3">{item.icon}</div>
                  <p className="font-sans text-xs font-semibold tracking-widest uppercase text-cream mb-2">{item.title}</p>
                  <p className="font-sans text-xs text-cream/40 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ── CHEF'S SPECIALS ── */}
      <Section className="py-24 bg-dark">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <motion.p variants={fadeUp} className="section-label mb-3">Chef's Specials –</motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="section-title text-cream">CHEF'S SPECIALS</motion.h2>
            <motion.p variants={fadeUp} custom={2} className="font-sans text-xs text-cream/40 mt-2 tracking-wider">Handpicked flavors, curated for you.</motion.p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(specialsData || placeholderItems).map((item: any, i: number) => (
              <motion.div key={item.id || i} variants={fadeUp} custom={i * 0.1}>
                <FoodCard item={item} />
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/menu" className="btn-outline-gold">
              View Full Menu <ChevronRight size={15} />
            </Link>
          </div>
        </div>
      </Section>

      {/* ── STATS ── */}
      <Section className="py-20 bg-dark-100 border-y border-dark-border">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { value: '15+', label: 'Years of Excellence' },
            { value: '200+', label: 'Signature Dishes' },
            { value: '50K+', label: 'Happy Guests' },
            { value: '12', label: 'Award Winning Chefs' },
          ].map((stat, i) => (
            <motion.div key={stat.label} variants={fadeUp} custom={i * 0.1} className="text-center">
              <p className="font-display text-5xl font-bold gold-text mb-2">{stat.value}</p>
              <p className="font-sans text-xs text-cream/50 tracking-wider uppercase">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ── RESERVATION CTA ── */}
      <Section className="py-24 bg-dark relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1920&q=80')] bg-cover bg-center" />
        </div>
        <div className="relative max-w-4xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.p variants={fadeUp} className="section-label mb-4">Reserve Your Table</motion.p>
              <motion.h2 variants={fadeUp} custom={1} className="section-title text-cream mb-4">RESERVE YOUR<br />TABLE</motion.h2>
              <div className="divider-gold" />
            </div>
            <motion.div variants={fadeUp} custom={1} className="glass-card p-8">
              <ReservationMiniForm />
            </motion.div>
          </div>
        </div>
      </Section>

      {/* ── REVIEWS ── */}
      <Section className="py-24 bg-dark-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <motion.p variants={fadeUp} className="section-label mb-3">Testimonials</motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="section-title text-cream">WHAT OUR GUESTS SAY</motion.h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(reviewsData || placeholderReviews).map((review: any, i: number) => (
              <motion.div key={review.id || i} variants={fadeUp} custom={i * 0.1} className="glass-card p-8">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} size={12} className={s < (review.rating || 5) ? 'text-gold fill-gold' : 'text-dark-border'} />
                  ))}
                </div>
                <p className="font-serif text-base text-cream/80 leading-relaxed mb-6 italic">"{review.comment}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gold/20 border border-gold/30 rounded-full flex items-center justify-center">
                    <span className="font-sans text-gold text-xs font-bold">{(review.name || 'G')[0]}</span>
                  </div>
                  <div>
                    <p className="font-sans text-xs font-semibold text-cream">{review.name || 'Guest'}</p>
                    <p className="font-sans text-xs text-cream/40">Verified Diner</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}

// ── Mini Reservation Form ─────────────────────────────
function ReservationMiniForm() {
  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      <div className="grid grid-cols-2 gap-3">
        <input type="date" className="input-dark text-xs" min={new Date().toISOString().split('T')[0]} />
        <select className="input-dark text-xs bg-dark-50">
          {['07:00 PM', '07:30 PM', '08:00 PM', '08:30 PM', '09:00 PM', '09:30 PM'].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <select className="input-dark text-xs bg-dark-50 w-full">
        {[1,2,3,4,5,6,7,8].map((n) => <option key={n}>{n} {n === 1 ? 'Person' : 'People'}</option>)}
      </select>
      <Link href="/reservation" className="btn-gold w-full justify-center text-xs py-3">
        Book Now <ArrowRight size={14} />
      </Link>
      <p className="font-sans text-xs text-cream/30 text-center">
        For special requests, call us at{' '}
        <a href="tel:+919876543210" className="text-gold hover:underline">+91 98765 43210</a>
      </p>
    </form>
  );
}

// Placeholders while loading
const placeholderItems = Array.from({ length: 4 }, (_, i) => ({
  id: i,
  name: '—',
  slug: '#',
  price: 0,
  short_description: '',
  is_best_seller: false,
  is_chef_special: false,
  image: null,
  rating_avg: 0,
  rating_count: 0,
}));

const placeholderReviews = [
  { id: 1, rating: 5, comment: 'The Ribeye Steak was cooked to absolute perfection. Truly Michelin-star quality.', name: 'Priya Sharma' },
  { id: 2, rating: 5, comment: 'World class dining experience. The truffle pasta was unlike anything I have had before.', name: 'Rahul Mehta' },
  { id: 3, rating: 4, comment: 'Exceptional experience from start to finish. Presentation like art.', name: 'Ananya Kapoor' },
];
