'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingCart, ArrowRight, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/lib/store';

export default function CartDrawer() {
  const { items, isOpen, toggleCart, updateQty, removeItem, total, clearCart } = useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleCart}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-dark-card border-l border-dark-border flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-dark-border">
              <div className="flex items-center gap-3">
                <ShoppingCart size={18} className="text-gold" />
                <h2 className="font-display text-xl font-semibold text-cream">Your Order</h2>
                {items.length > 0 && (
                  <span className="bg-gold/20 text-gold text-xs font-bold px-2 py-0.5 rounded-full">
                    {items.reduce((a, i) => a + i.quantity, 0)} items
                  </span>
                )}
              </div>
              <button onClick={toggleCart} className="p-2 text-cream/40 hover:text-gold transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <div className="w-20 h-20 border border-dark-border rounded-full flex items-center justify-center">
                    <ShoppingCart size={32} className="text-dark-border" />
                  </div>
                  <p className="font-display text-xl text-cream/50">Your cart is empty</p>
                  <p className="font-sans text-xs text-cream/30">Add some delicious items from our menu</p>
                  <Link href="/menu" onClick={toggleCart} className="btn-outline-gold text-xs mt-2">
                    Browse Menu
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex gap-4 pb-4 border-b border-dark-border"
                  >
                    {/* Image */}
                    <div className="relative w-18 h-18 shrink-0 overflow-hidden bg-dark-50">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">🍽️</div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-sans text-xs font-semibold text-cream mb-1 truncate">{item.name}</h4>
                      <p className="font-sans text-xs text-gold font-semibold">₹{item.price.toLocaleString('en-IN')}</p>

                      {/* Qty Controls */}
                      <div className="flex items-center gap-3 mt-2">
                        <button
                          onClick={() => updateQty(item.id, item.quantity - 1)}
                          className="w-6 h-6 border border-dark-border hover:border-gold/40 flex items-center justify-center text-cream/60 hover:text-gold transition-all"
                        >
                          <Minus size={10} />
                        </button>
                        <span className="font-sans text-xs font-semibold text-cream w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.id, item.quantity + 1)}
                          className="w-6 h-6 border border-dark-border hover:border-gold/40 flex items-center justify-center text-cream/60 hover:text-gold transition-all"
                        >
                          <Plus size={10} />
                        </button>
                      </div>
                    </div>

                    {/* Subtotal + Remove */}
                    <div className="flex flex-col items-end justify-between shrink-0">
                      <button onClick={() => removeItem(item.id)} className="text-cream/20 hover:text-red-400 transition-colors">
                        <Trash2 size={13} />
                      </button>
                      <p className="font-sans text-xs font-bold text-cream">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-dark-border space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-xs text-cream/50 tracking-widest uppercase">Subtotal</span>
                  <span className="font-sans text-lg font-bold text-cream">₹{total().toLocaleString('en-IN')}</span>
                </div>
                <p className="font-sans text-xs text-cream/30">Taxes and delivery fee calculated at checkout</p>
                <Link href="/order" onClick={toggleCart} className="btn-gold w-full justify-center">
                  Proceed to Order <ArrowRight size={15} />
                </Link>
                <button onClick={clearCart} className="w-full font-sans text-xs text-cream/30 hover:text-red-400 transition-colors py-1">
                  Clear Cart
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
