'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { menuAPI, categoryAPI } from '@/lib/api';
import FoodCard from '@/components/ui/FoodCard';

const SORT_OPTIONS = [
  { label: 'Featured', value: 'display_order' },
  { label: 'Price: Low', value: 'price_asc' },
  { label: 'Price: High', value: 'price_desc' },
  { label: 'Rating', value: 'rating_avg' },
  { label: 'Newest', value: 'created_at' },
];

export default function MenuPage() {
  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [sort, setSort] = useState('display_order');
  const [filters, setFilters] = useState({ is_vegetarian: false, is_vegan: false, is_gluten_free: false });
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryAPI.getAll().then((r) => r.data.data.categories),
  });

  const [sortField, sortOrder] = sort === 'price_asc' ? ['price', 'ASC']
    : sort === 'price_desc' ? ['price', 'DESC']
    : [sort, 'DESC'];

  const queryParams = {
    category: activeCategory || undefined,
    search: search || undefined,
    sort: sortField,
    order: sortOrder,
    page,
    limit: 12,
    ...(filters.is_vegetarian && { is_vegetarian: 'true' }),
    ...(filters.is_vegan && { is_vegan: 'true' }),
    ...(filters.is_gluten_free && { is_gluten_free: 'true' }),
  };

  const { data, isLoading } = useQuery({
    queryKey: ['menu', queryParams],
    queryFn: () => menuAPI.getAll(queryParams).then((r) => r.data.data),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleCategoryChange = (slug: string) => {
    setActiveCategory(slug === activeCategory ? '' : slug);
    setPage(1);
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-dark">
      {/* Hero */}
      <div className="page-hero border-b border-dark-border">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&q=20')] bg-cover bg-center" />
        </div>
        <div className="relative max-w-4xl mx-auto px-6 text-center py-20">
          <p className="section-label mb-4">Our Offerings</p>
          <h1 className="section-title text-cream">EXPLORE OUR MENU</h1>
          <div className="divider-gold mx-auto" />
          <p className="font-sans text-xs text-cream/40 mt-4 tracking-wider">Handcrafted dishes made with the finest ingredients</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Search + Filters Bar */}
        <div className="flex flex-col lg:flex-row gap-4 mb-10">
          <form onSubmit={handleSearch} className="flex-1 flex gap-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/30" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search dishes, ingredients..."
                className="input-dark pl-10 pr-4 w-full"
              />
            </div>
            <button type="submit" className="btn-gold px-6 text-xs py-3">Search</button>
          </form>

          <div className="flex gap-3">
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              className="input-dark bg-dark-50 pr-8 text-xs min-w-36"
            >
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`relative flex items-center gap-2 px-4 py-3 border text-xs font-sans font-semibold tracking-widest uppercase transition-all ${showFilters ? 'border-gold text-gold' : 'border-dark-border text-cream/50 hover:border-gold/40 hover:text-gold'}`}
            >
              <SlidersHorizontal size={13} /> Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-gold text-dark text-[9px] font-bold rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-8">
            <div className="flex flex-wrap gap-4">
              {[
                { key: 'is_vegetarian', label: '🌱 Vegetarian' },
                { key: 'is_vegan', label: '🥦 Vegan' },
                { key: 'is_gluten_free', label: '🌾 Gluten Free' },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-4 h-4 border transition-all ${filters[key as keyof typeof filters] ? 'bg-gold border-gold' : 'border-dark-border group-hover:border-gold/40'} flex items-center justify-center`}>
                    {filters[key as keyof typeof filters] && <span className="text-dark text-[8px] font-bold">✓</span>}
                  </div>
                  <input type="checkbox" className="sr-only" checked={filters[key as keyof typeof filters]}
                    onChange={() => { setFilters((f) => ({ ...f, [key]: !f[key as keyof typeof filters] })); setPage(1); }} />
                  <span className="font-sans text-xs text-cream/70 group-hover:text-gold transition-colors">{label}</span>
                </label>
              ))}
              {activeFilterCount > 0 && (
                <button onClick={() => setFilters({ is_vegetarian: false, is_vegan: false, is_gluten_free: false })}
                  className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 font-sans ml-auto">
                  <X size={11} /> Clear Filters
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Categories */}
        <div className="flex gap-3 overflow-x-auto pb-2 mb-10 scrollbar-hide">
          <button
            onClick={() => handleCategoryChange('')}
            className={`shrink-0 px-5 py-2.5 text-xs font-sans font-semibold tracking-widest uppercase border transition-all ${!activeCategory ? 'bg-gold text-dark border-gold' : 'border-dark-border text-cream/50 hover:border-gold/40 hover:text-gold'}`}
          >
            All
          </button>
          {catData?.map((cat: any) => (
            <button
              key={cat.slug}
              onClick={() => handleCategoryChange(cat.slug)}
              className={`shrink-0 px-5 py-2.5 text-xs font-sans font-semibold tracking-widest uppercase border transition-all ${activeCategory === cat.slug ? 'bg-gold text-dark border-gold' : 'border-dark-border text-cream/50 hover:border-gold/40 hover:text-gold'}`}
            >
              {cat.name}
              {cat.item_count > 0 && <span className="ml-1.5 text-[10px] opacity-60">({cat.item_count})</span>}
            </button>
          ))}
        </div>

        {/* Results Count */}
        {data && (
          <p className="font-sans text-xs text-cream/30 mb-6">
            Showing {data.items.length} of {data.pagination.total} dishes
            {search && <> for "<span className="text-gold">{search}</span>"</>}
          </p>
        )}

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="food-card animate-pulse">
                <div className="aspect-[4/3] skeleton" />
                <div className="p-5 space-y-2">
                  <div className="h-4 skeleton rounded w-2/3" />
                  <div className="h-3 skeleton rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : data?.items.length === 0 ? (
          <div className="text-center py-24">
            <p className="font-display text-3xl text-cream/30 mb-3">No dishes found</p>
            <p className="font-sans text-xs text-cream/20">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {data?.items.map((item: any, i: number) => (
              <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <FoodCard item={item} />
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {data && data.pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 border border-dark-border text-xs font-sans text-cream/50 hover:border-gold/40 hover:text-gold disabled:opacity-30 transition-all">
              ← Prev
            </button>
            {Array.from({ length: data.pagination.pages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)}
                className={`w-9 h-9 text-xs font-sans font-semibold border transition-all ${page === p ? 'bg-gold border-gold text-dark' : 'border-dark-border text-cream/40 hover:border-gold/40 hover:text-gold'}`}>
                {p}
              </button>
            ))}
            <button disabled={page === data.pagination.pages} onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 border border-dark-border text-xs font-sans text-cream/50 hover:border-gold/40 hover:text-gold disabled:opacity-30 transition-all">
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
