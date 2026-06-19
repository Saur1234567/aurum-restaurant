'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { menuAPI, categoryAPI } from '@/lib/api';
import { Plus, Edit, Trash2, Search, Star, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export default function AdminMenuPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);

  const { data } = useQuery({
    queryKey: ['admin-menu', { search, category, page }],
    queryFn: () => menuAPI.getAll({ search: search || undefined, category: category || undefined, page, limit: 15 }).then((r) => r.data.data),
  });

  const { data: cats } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryAPI.getAll().then((r) => r.data.data.categories),
  });

  const deleteMutation = useMutation({
    mutationFn: menuAPI.delete,
    onSuccess: () => { toast.success('Item removed'); qc.invalidateQueries({ queryKey: ['admin-menu'] }); },
  });

  const handleEdit = (item: any) => { setEditItem(item); setShowForm(true); };
  const handleClose = () => { setEditItem(null); setShowForm(false); };

  return (
    <div className="min-h-screen bg-dark">
      <div className="bg-dark-card border-b border-dark-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="font-display text-2xl text-cream">Menu Management</h1>
          <button onClick={() => setShowForm(true)} className="btn-gold text-xs py-2.5 gap-2">
            <Plus size={14} /> Add Item
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search menu items..." className="input-dark pl-9 w-full" />
          </div>
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="input-dark bg-dark-50 min-w-40">
            <option value="">All Categories</option>
            {cats?.map((c: any) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-border">
                  {['Item', 'Category', 'Price', 'Status', 'Rating', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-4 text-left font-sans text-[10px] font-semibold tracking-widest uppercase text-cream/30">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border">
                {data?.items.map((item: any) => (
                  <tr key={item.id} className="hover:bg-white/2 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 shrink-0 bg-dark-50 overflow-hidden">
                          {item.image && <Image src={item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`} alt={item.name} fill className="object-cover" />}
                        </div>
                        <div>
                          <p className="font-sans text-xs font-semibold text-cream">{item.name}</p>
                          <div className="flex gap-1.5 mt-1">
                            {item.is_best_seller && <span className="text-[9px] bg-gold/20 text-gold px-1.5 py-0.5">Best Seller</span>}
                            {item.is_chef_special && <span className="text-[9px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5">Chef's</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-sans text-xs text-cream/50">{item.category_name}</td>
                    <td className="px-5 py-4">
                      <p className="font-sans text-xs font-bold text-cream">₹{parseFloat(item.price).toLocaleString('en-IN')}</p>
                      {item.original_price && <p className="font-sans text-xs text-cream/30 line-through">₹{parseFloat(item.original_price).toLocaleString('en-IN')}</p>}
                    </td>
                    <td className="px-5 py-4">
                      <span className={cn('font-sans text-xs px-2 py-1 rounded-full', item.is_available ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400')}>
                        {item.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <Star size={11} className="text-gold fill-gold" />
                        <span className="font-sans text-xs text-cream/60">{item.rating_avg} ({item.rating_count})</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(item)} className="p-2 border border-dark-border hover:border-gold/40 text-cream/40 hover:text-gold transition-all">
                          <Edit size={12} />
                        </button>
                        <button onClick={() => { if (confirm('Remove this item?')) deleteMutation.mutate(item.id); }}
                          className="p-2 border border-dark-border hover:border-red-500/40 text-cream/40 hover:text-red-400 transition-all">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data && data.pagination.pages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-dark-border">
              <p className="font-sans text-xs text-cream/30">Total: {data.pagination.total} items</p>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 border border-dark-border text-xs text-cream/50 hover:border-gold/40 hover:text-gold disabled:opacity-30 transition-all">←</button>
                <span className="px-3 py-1.5 bg-gold text-dark text-xs font-bold">{page}</span>
                <button disabled={page === data.pagination.pages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 border border-dark-border text-xs text-cream/50 hover:border-gold/40 hover:text-gold disabled:opacity-30 transition-all">→</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={handleClose} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-6">
              <div className="bg-dark-card border border-dark-border w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
                  <h3 className="font-display text-xl text-cream">{editItem ? 'Edit Item' : 'Add Menu Item'}</h3>
                  <button onClick={handleClose} className="text-cream/40 hover:text-gold transition-colors"><X size={18} /></button>
                </div>
                <MenuItemForm categories={cats || []} item={editItem} onSuccess={() => { handleClose(); qc.invalidateQueries({ queryKey: ['admin-menu'] }); }} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuItemForm({ categories, item, onSuccess }: { categories: any[]; item?: any; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setLoading(true);
    try {
      if (item) {
        await menuAPI.update(item.id, formData);
        toast.success('Item updated');
      } else {
        await menuAPI.create(formData);
        toast.success('Item created');
      }
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Name *</label>
          <input name="name" defaultValue={item?.name} required className="input-dark w-full" placeholder="Dish name" />
        </div>
        <div>
          <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Slug *</label>
          <input name="slug" defaultValue={item?.slug} required className="input-dark w-full" placeholder="dish-slug" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Category *</label>
          <select name="category_id" defaultValue={item?.category_id} required className="input-dark bg-dark-50 w-full">
            <option value="">Select category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Price (₹) *</label>
          <input name="price" type="number" step="0.01" defaultValue={item?.price} required className="input-dark w-full" />
        </div>
      </div>

      <div>
        <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Short Description</label>
        <input name="short_description" defaultValue={item?.short_description} className="input-dark w-full" placeholder="Brief description for cards" />
      </div>

      <div>
        <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Full Description</label>
        <textarea name="description" defaultValue={item?.description} rows={3} className="input-dark w-full resize-none" />
      </div>

      <div>
        <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Image</label>
        <input name="image" type="file" accept="image/*" className="input-dark w-full text-xs" />
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { name: 'is_featured', label: 'Featured', default: item?.is_featured },
          { name: 'is_best_seller', label: 'Best Seller', default: item?.is_best_seller },
          { name: 'is_chef_special', label: "Chef's Special", default: item?.is_chef_special },
        ].map(({ name, label, default: def }) => (
          <label key={name} className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" name={name} value="true" defaultChecked={!!def} className="accent-gold" />
            <span className="font-sans text-xs text-cream/60">{label}</span>
          </label>
        ))}
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-gold flex-1 justify-center py-3 text-xs disabled:opacity-60">
          {loading ? 'Saving…' : item ? 'Update Item' : 'Create Item'}
        </button>
      </div>
    </form>
  );
}
