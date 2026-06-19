'use client';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { contactAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await contactAPI.send(data);
      toast.success('Message sent! We will get back to you shortly.');
      reset();
    } catch {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-hero border-b border-dark-border">
        <div className="relative text-center py-20 px-6">
          <p className="section-label mb-4">Get In Touch</p>
          <h1 className="section-title text-cream">CONTACT US</h1>
          <div className="divider-gold mx-auto mt-4" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-16 grid lg:grid-cols-5 gap-16">
        {/* Info */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h3 className="font-display text-2xl text-cream mb-4">Visit Us</h3>
            <p className="font-sans text-xs text-cream/50 leading-relaxed">
              We'd love to hear from you. Reach out for reservations, private events, or any inquiries about Aurum Restaurant.
            </p>
          </div>
          {[
            { icon: MapPin, title: 'Address', lines: ['123 Gourmet Street', 'Foodie City, India 110001'] },
            { icon: Phone, title: 'Phone', lines: ['+91 98765 43210'] },
            { icon: Mail, title: 'Email', lines: ['info@aurum.com', 'reservations@aurum.com'] },
            { icon: Clock, title: 'Hours', lines: ['Monday – Sunday', '11:00 AM – 11:00 PM'] },
          ].map(({ icon: Icon, title, lines }) => (
            <div key={title} className="flex gap-4">
              <div className="w-10 h-10 border border-gold/30 flex items-center justify-center shrink-0">
                <Icon size={16} className="text-gold" />
              </div>
              <div>
                <p className="font-sans text-xs font-semibold tracking-widest uppercase text-gold mb-1">{title}</p>
                {lines.map((l) => <p key={l} className="font-sans text-xs text-cream/50">{l}</p>)}
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-3">
          <div className="glass-card p-8">
            <h3 className="font-display text-2xl text-cream mb-8">Send a Message</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Name *</label>
                  <input {...register('name', { required: true })} placeholder="Your name" className="input-dark w-full" />
                </div>
                <div>
                  <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Email *</label>
                  <input {...register('email', { required: true, pattern: /^\S+@\S+$/i })} placeholder="you@example.com" className="input-dark w-full" />
                </div>
              </div>
              <div>
                <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Phone</label>
                <input {...register('phone')} placeholder="+91 98765 43210" className="input-dark w-full" />
              </div>
              <div>
                <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Subject</label>
                <input {...register('subject')} placeholder="How can we help?" className="input-dark w-full" />
              </div>
              <div>
                <label className="block font-sans text-xs text-cream/40 uppercase tracking-wider mb-2">Message *</label>
                <textarea {...register('message', { required: true })} rows={5} placeholder="Your message..." className="input-dark w-full resize-none" />
              </div>
              <button type="submit" disabled={loading} className="btn-gold w-full justify-center py-3.5 gap-2 disabled:opacity-60">
                <Send size={14} /> {loading ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
