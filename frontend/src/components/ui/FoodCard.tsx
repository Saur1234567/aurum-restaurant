'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Star } from 'lucide-react';
import { useCartStore } from '@/lib/store';
import toast from 'react-hot-toast';

interface FoodCardProps {
  item: {
    id: number;
    name: string;
    slug: string;
    price: number;
    original_price?: number;
    short_description?: string;
    description?: string;
    image?: string | null;
    is_best_seller?: boolean;
    is_chef_special?: boolean;
    rating_avg?: number;
    rating_count?: number;
  };
}

export default function FoodCard({ item }: FoodCardProps) {
  const { addItem } = useCartStore();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({ id: item.id, name: item.name, price: item.price, image: item.image || undefined });
    toast.success(`${item.name} added to cart`);
  };

  if (!item.name || item.name === '—') {
    return (
      <div className="food-card animate-pulse">
        <div className="aspect-[4/3] skeleton" />
        <div className="p-5 space-y-2">
          <div className="h-4 skeleton rounded w-2/3" />
          <div className="h-3 skeleton rounded w-full" />
          <div className="h-3 skeleton rounded w-3/4" />
        </div>
      </div>
    );
  }

  return (
    <Link href={`/menu/${item.slug}`} className="food-card group block">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        {item.is_best_seller && <span className="badge-best-seller">Best Seller</span>}
        {item.is_chef_special && !item.is_best_seller && <span className="badge-chef">Chef's Pick</span>}
        {item.image ? (
          <Image
            src={item.image.startsWith('/') ? `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${item.image}` : item.image}
            alt={item.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full bg-dark-50 flex items-center justify-center">
            <span className="text-4xl opacity-30">🍽️</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-dark/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-display text-lg font-semibold text-cream mb-1 tracking-wide group-hover:text-gold transition-colors">
          {item.name.toUpperCase()}
        </h3>
        {(item.short_description || item.description) && (
          <p className="font-sans text-xs text-cream/40 leading-relaxed mb-4 line-clamp-2">
            {item.short_description || item.description}
          </p>
        )}

        {/* Rating */}
        {(item.rating_avg ?? 0) > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={9} className={i < Math.round(item.rating_avg!) ? 'text-gold fill-gold' : 'text-dark-border'} />
              ))}
            </div>
            <span className="font-sans text-[10px] text-cream/30">({item.rating_count})</span>
          </div>
        )}

        {/* Price + CTA */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-sans text-lg font-semibold text-cream">
              ₹{item.price.toLocaleString('en-IN')}
            </span>
            {item.original_price && item.original_price > item.price && (
              <span className="font-sans text-xs text-cream/30 line-through">
                ₹{item.original_price.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <button
            onClick={handleAdd}
            className="w-8 h-8 border border-gold/40 hover:bg-gold hover:border-gold flex items-center justify-center text-gold hover:text-dark transition-all duration-300"
            aria-label={`Add ${item.name} to cart`}
          >
            <Plus size={14} />
          </button>
        </div>
      </div>
    </Link>
  );
}
