'use client';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Award, ChefHat, Leaf, Star } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-dark">
      <div className="page-hero border-b border-dark-border">
        <div className="relative text-center py-20 px-6">
          <p className="section-label mb-4">Our Story</p>
          <h1 className="section-title text-cream">ABOUT AURUM</h1>
          <div className="divider-gold mx-auto mt-4" />
        </div>
      </div>

      {/* Story Section */}
      <section className="py-24 bg-dark">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative">
            <div className="aspect-[4/5] overflow-hidden">
              <Image src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80" alt="Aurum Restaurant" fill className="object-cover" />
            </div>
            <div className="absolute -bottom-6 -right-6 glass-card p-6 w-48">
              <p className="font-display text-5xl font-bold gold-text">15+</p>
              <p className="font-sans text-xs text-cream/60 mt-1">Years of Culinary Excellence</p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <p className="section-label mb-4">Our Philosophy</p>
            <h2 className="section-title text-cream mb-6">WHERE TASTE MEETS ELEGANCE</h2>
            <div className="divider-gold mb-8" />
            <div className="space-y-4 font-sans text-sm text-cream/60 leading-relaxed">
              <p>At Aurum, we believe dining is an art form. Founded in 2009 by acclaimed Chef Arjun Kapoor, our restaurant has become the pinnacle of fine dining in the city, earning two Michelin stars and countless awards.</p>
              <p>Every dish is a canvas. Our chefs source only the finest seasonal ingredients, partnering with local farms and international artisan producers to ensure that every bite tells a story of quality, passion, and craftsmanship.</p>
              <p>Our elegant, intimate dining rooms are designed to transport you into a world of luxury and warmth, where world-class service meets an extraordinary menu in perfect harmony.</p>
            </div>
            <div className="mt-10">
              <Link href="/reservation" className="btn-gold">Reserve Your Table</Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-dark-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="section-label mb-3">What We Stand For</p>
            <h2 className="section-title text-cream">OUR VALUES</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: ChefHat, title: 'Culinary Mastery', desc: 'Our award-winning chefs bring decades of experience from Michelin-starred kitchens worldwide.' },
              { icon: Leaf, title: 'Seasonal Freshness', desc: 'We partner with local farms and artisan suppliers to bring the finest seasonal ingredients to your plate.' },
              { icon: Star, title: 'Impeccable Service', desc: 'Every guest is treated as royalty. Our team anticipates your every need before you even realize it.' },
              { icon: Award, title: 'Excellence Always', desc: 'Two Michelin stars, five consecutive Zagat awards, and the loyalty of discerning guests worldwide.' },
            ].map(({ icon: Icon, title, desc }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass-card p-8 text-center group hover:border-gold/40 transition-all">
                <div className="w-14 h-14 border border-gold/30 flex items-center justify-center mx-auto mb-5 group-hover:border-gold transition-all">
                  <Icon size={22} className="text-gold" />
                </div>
                <h3 className="font-display text-xl text-cream mb-3">{title}</h3>
                <p className="font-sans text-xs text-cream/50 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24 bg-dark">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="section-label mb-3">The Talent</p>
            <h2 className="section-title text-cream">MEET OUR CHEFS</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Chef Arjun Kapoor', role: 'Executive Chef & Founder', bio: 'Trained in Lyon, Paris, and Tokyo. Brings 25 years of culinary artistry to every plate.', img: 'https://images.unsplash.com/photo-1583394293214-0b5da44d6bef?w=400&q=80' },
              { name: 'Chef Priya Nair', role: 'Pastry Chef', bio: 'Dessert architect with a flair for combining classical French techniques with Indian flavours.', img: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=400&q=80' },
              { name: 'Chef Rohan Mehta', role: 'Sous Chef', bio: 'Farm-to-table advocate with deep expertise in seasonal menus and sustainable gastronomy.', img: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?w=400&q=80' },
            ].map((chef) => (
              <motion.div key={chef.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="group">
                <div className="relative aspect-[3/4] overflow-hidden mb-5">
                  <Image src={chef.img} alt={chef.name} fill className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent" />
                </div>
                <h3 className="font-display text-xl text-cream">{chef.name}</h3>
                <p className="font-sans text-xs text-gold font-semibold tracking-wider uppercase mb-2">{chef.role}</p>
                <p className="font-sans text-xs text-cream/50 leading-relaxed">{chef.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
