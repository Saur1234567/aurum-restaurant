'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Calendar, Clock, Users, User, Phone, Mail, CheckCircle } from 'lucide-react';
import { reservationAPI } from '@/lib/api';
import toast from 'react-hot-toast';

interface ReservationForm {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  occasion: string;
  special_requests: string;
}

const TIME_SLOTS = ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'];
const OCCASIONS = ['', 'Birthday', 'Anniversary', 'Business Dinner', 'Date Night', 'Family Gathering', 'Celebration', 'Other'];

export default function ReservationPage() {
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset } = useForm<ReservationForm>();

  const onSubmit = async (data: ReservationForm) => {
    setLoading(true);
    try {
      const res = await reservationAPI.create(data);
      setSubmitted(res.data.data.reservation.reservation_number);
      reset();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Reservation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center px-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-12 max-w-lg w-full text-center">
          <CheckCircle size={64} className="text-gold mx-auto mb-6" />
          <h2 className="font-display text-4xl text-cream mb-3">Reservation Confirmed!</h2>
          <div className="divider-gold mx-auto mb-6" />
          <p className="font-sans text-sm text-cream/60 mb-3">Your booking number is</p>
          <p className="font-sans text-2xl font-bold text-gold mb-6">{submitted}</p>
          <p className="font-sans text-xs text-cream/40 mb-8">We have sent a confirmation to your email. We look forward to welcoming you to Aurum.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => setSubmitted(null)} className="btn-outline-gold text-xs">Book Another</button>
            <a href="/" className="btn-gold text-xs">Back to Home</a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark">
      {/* Hero */}
      <div className="page-hero border-b border-dark-border">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1920&q=20')] bg-cover bg-center" />
        </div>
        <div className="relative text-center py-20 px-6">
          <p className="section-label mb-4">Reserve Your Table</p>
          <h1 className="section-title text-cream">BOOK YOUR EXPERIENCE</h1>
          <div className="divider-gold mx-auto mt-4" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-16 grid lg:grid-cols-5 gap-16">
        {/* Info Panel */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h3 className="font-display text-2xl text-cream mb-4">Reserve Your Table</h3>
            <p className="font-sans text-xs text-cream/50 leading-relaxed">
              Experience the pinnacle of culinary excellence. Book your table at Aurum and let us craft an unforgettable dining journey for you.
            </p>
          </div>

          {[
            { icon: Clock, title: 'Opening Hours', lines: ['Monday – Sunday', '11:00 AM – 11:00 PM'] },
            { icon: Phone, title: 'Reservations', lines: ['+91 98765 43210', 'info@aurum.com'] },
            { icon: Calendar, title: 'Advance Booking', lines: ['We recommend booking', 'at least 24 hours ahead'] },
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

          <div className="glass-card p-6">
            <p className="font-sans text-xs text-gold font-semibold tracking-widest uppercase mb-3">Private Dining</p>
            <p className="font-sans text-xs text-cream/50 leading-relaxed">
              For private events, corporate dinners or celebrations, contact us for our exclusive private dining rooms accommodating up to 30 guests.
            </p>
          </div>
        </div>

        {/* Form */}
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="lg:col-span-3">
          <div className="glass-card p-8 md:p-10">
            <h3 className="font-display text-2xl text-cream mb-8">Your Details</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Full Name *</label>
                  <div className="relative">
                    <User size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                    <input {...register('name', { required: 'Name is required' })} placeholder="John Doe" className="input-dark pl-9 w-full" />
                  </div>
                  {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Phone *</label>
                  <div className="relative">
                    <Phone size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                    <input {...register('phone', { required: 'Phone is required' })} placeholder="+91 98765 43210" className="input-dark pl-9 w-full" />
                  </div>
                  {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone.message}</p>}
                </div>
              </div>

              <div>
                <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Email *</label>
                <div className="relative">
                  <Mail size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                  <input {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' } })} placeholder="you@example.com" className="input-dark pl-9 w-full" />
                </div>
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Date *</label>
                  <div className="relative">
                    <Calendar size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                    <input type="date" {...register('date', { required: 'Date is required' })} min={new Date().toISOString().split('T')[0]} className="input-dark pl-9 w-full" />
                  </div>
                  {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date.message}</p>}
                </div>
                <div>
                  <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Time *</label>
                  <div className="relative">
                    <Clock size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                    <select {...register('time', { required: 'Time is required' })} className="input-dark pl-9 bg-dark-50 w-full">
                      <option value="">Select</option>
                      {TIME_SLOTS.map((t) => {
                        const [h, m] = t.split(':');
                        const hr = parseInt(h);
                        const label = `${hr > 12 ? hr - 12 : hr}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
                        return <option key={t} value={t}>{label}</option>;
                      })}
                    </select>
                  </div>
                  {errors.time && <p className="text-red-400 text-xs mt-1">{errors.time.message}</p>}
                </div>
                <div>
                  <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Guests *</label>
                  <div className="relative">
                    <Users size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                    <select {...register('guests', { required: true, valueAsNumber: true })} className="input-dark pl-9 bg-dark-50 w-full">
                      {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Occasion</label>
                <select {...register('occasion')} className="input-dark bg-dark-50 w-full">
                  {OCCASIONS.map((o) => <option key={o} value={o}>{o || 'Select occasion (optional)'}</option>)}
                </select>
              </div>

              <div>
                <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Special Requests</label>
                <textarea {...register('special_requests')} rows={3} placeholder="Allergies, dietary requirements, seating preferences..." className="input-dark w-full resize-none" />
              </div>

              <button type="submit" disabled={loading} className="btn-gold w-full justify-center py-4 mt-2 disabled:opacity-60">
                {loading ? 'Confirming Reservation…' : 'Confirm Reservation'}
              </button>

              <p className="font-sans text-xs text-cream/30 text-center">
                By booking, you agree to our cancellation policy. For same-day reservations call us directly.
              </p>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
