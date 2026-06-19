'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Mail, Lock, User, Phone, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

interface RegisterForm { name: string; email: string; phone: string; password: string; confirmPassword: string; }

export default function RegisterPage() {
  const [showPass, setShowPass] = useState(false);
  const { register: authRegister, isLoading } = useAuthStore();
  const router = useRouter();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>();

  const onSubmit = async (data: RegisterForm) => {
    try {
      await authRegister({ name: data.name, email: data.email, phone: data.phone, password: data.password });
      toast.success('Welcome to Aurum!');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-6 py-12">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex flex-col items-center">
            <span className="font-display text-4xl font-bold text-cream">AURUM</span>
            <span className="font-sans text-[9px] tracking-[0.5em] uppercase text-gold">RESTAURANT</span>
          </Link>
        </div>

        <div className="glass-card p-8 md:p-10">
          <h2 className="font-display text-3xl text-cream mb-1">Join Aurum</h2>
          <p className="font-sans text-xs text-cream/40 mb-8">Create your account for a personalized experience</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {[
              { name: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'John Doe', rules: { required: 'Name is required', minLength: { value: 2, message: 'Min 2 characters' } } },
              { name: 'email', label: 'Email Address', icon: Mail, type: 'email', placeholder: 'you@example.com', rules: { required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' } } },
              { name: 'phone', label: 'Phone Number', icon: Phone, type: 'tel', placeholder: '+91 98765 43210', rules: { required: 'Phone is required' } },
            ].map(({ name, label, icon: Icon, type, placeholder, rules }) => (
              <div key={name}>
                <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">{label}</label>
                <div className="relative">
                  <Icon size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                  <input {...register(name as any, rules)} type={type} placeholder={placeholder} className="input-dark pl-9 w-full" />
                </div>
                {errors[name as keyof RegisterForm] && <p className="text-red-400 text-xs mt-1">{errors[name as keyof RegisterForm]?.message}</p>}
              </div>
            ))}

            <div>
              <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Password</label>
              <div className="relative">
                <Lock size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                <input {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Min 8 characters' }, pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: 'Must include upper, lower & number' } })}
                  type={showPass ? 'text' : 'password'} placeholder="Minimum 8 characters" className="input-dark pl-9 pr-10 w-full" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cream/30 hover:text-gold">
                  {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Confirm Password</label>
              <div className="relative">
                <Lock size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                <input {...register('confirmPassword', { required: 'Please confirm password', validate: (v) => v === watch('password') || 'Passwords do not match' })}
                  type={showPass ? 'text' : 'password'} placeholder="Repeat password" className="input-dark pl-9 w-full" />
              </div>
              {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="btn-gold w-full justify-center py-3.5 disabled:opacity-60">
              {isLoading ? 'Creating Account…' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-dark-border text-center">
            <p className="font-sans text-xs text-cream/40">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-gold hover:underline font-semibold">Sign In</Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
