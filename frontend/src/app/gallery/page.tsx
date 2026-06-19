'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { X, ZoomIn } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { galleryAPI } from '@/lib/api';

const CATEGORIES = ['', 'food', 'ambience', 'events', 'chef'];

const PLACEHOLDER_IMAGES = [
  { id: 1, image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', title: 'Signature Dish', category: 'food' },
  { id: 2, image: 'https://images.unsplash.com/photo-1550966871-3ed3cfd6a5e7?w=600&q=80', title: 'Dining Room', category: 'ambience' },
  { id: 3, image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600&q=80', title: 'Bar Area', category: 'ambience' },
  { id: 4, image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80', title: 'Chef at Work', category: 'chef' },
  { id: 5, image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80', title: 'Grilled Platter', category: 'food' },
  { id: 6, image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80', title: 'Fresh Salad', category: 'food' },
  { id: 7, image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80', title: 'Restaurant Entrance', category: 'ambience' },
  { id: 8, image: 'https://images.unsplash.com/photo-1481931098730-318b6f776db0?w=600&q=80', title: 'Dessert Art', category: 'food' },
];

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState('');
  const [selected, setSelected] = useState<any>(null);

  const { data } = useQuery({
    queryKey: ['gallery', activeCategory],
    queryFn: () => galleryAPI.getAll({ category: activeCategory || undefined }).then((r) => r.data.data.items),
  });

  const items = (data?.length ? data : PLACEHOLDER_IMAGES).filter(
    (item: any) => !activeCategory || item.category === activeCategory
  );

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-hero border-b border-dark-border">
        <div className="relative text-center py-20 px-6">
          <p className="section-label mb-4">Visual Journey</p>
          <h1 className="section-title text-cream">OUR GALLERY</h1>
          <div className="divider-gold mx-auto mt-4" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Filter Tabs */}
        <div className="flex gap-3 flex-wrap justify-center mb-12">
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2.5 text-xs font-sans font-semibold tracking-widest uppercase border transition-all ${activeCategory === cat ? 'bg-gold border-gold text-dark' : 'border-dark-border text-cream/40 hover:border-gold/40 hover:text-gold'}`}>
              {cat || 'All'}
            </button>
          ))}
        </div>

        {/* Masonry Grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
          {items.map((item: any, i: number) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
              className="relative break-inside-avoid overflow-hidden group cursor-pointer"
              onClick={() => setSelected(item)}
            >
              <div className="relative">
                <Image
                  src={item.image.startsWith('/') ? `http://localhost:5000${item.image}` : item.image}
                  alt={item.title || ''}
                  width={400}
                  height={300}
                  className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-dark/0 group-hover:bg-dark/50 transition-all duration-300 flex items-center justify-center">
                  <ZoomIn size={24} className="text-gold opacity-0 group-hover:opacity-100 transition-all duration-300 scale-50 group-hover:scale-100" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setSelected(null)}
          >
            <button className="absolute top-6 right-6 w-10 h-10 border border-white/20 flex items-center justify-center text-white hover:text-gold transition-colors">
              <X size={18} />
            </button>
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }}
              className="relative max-w-4xl max-h-[85vh] w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={selected.image.startsWith('/') ? `http://localhost:5000${selected.image}` : selected.image}
                alt={selected.title || ''}
                width={1200}
                height={800}
                className="w-full h-full object-contain"
              />
              {selected.title && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                  <p className="font-display text-xl text-cream">{selected.title}</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
