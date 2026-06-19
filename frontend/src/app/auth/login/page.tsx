'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false);
  const { login, isLoading } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string; password: string }>();

  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      await login(data.email, data.password);
      toast.success('Welcome back!');
      const redirect = searchParams.get('redirect') || '/dashboard';
      router.push(redirect);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-6">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&q=10')] bg-cover bg-center" />
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex flex-col items-center">
            <span className="font-display text-4xl font-bold text-cream">AURUM</span>
            <span className="font-sans text-[9px] tracking-[0.5em] uppercase text-gold">RESTAURANT</span>
          </Link>
        </div>

        <div className="glass-card p-8 md:p-10">
          {searchParams.get('session') === 'expired' && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs font-sans px-4 py-3 mb-6">
              Your session expired. Please sign in again.
            </div>
          )}

          <h2 className="font-display text-3xl text-cream mb-1">Welcome Back</h2>
          <p className="font-sans text-xs text-cream/40 mb-8">Sign in to your Aurum account</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Email Address</label>
              <div className="relative">
                <Mail size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                <input {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' } })}
                  type="email" placeholder="you@example.com" className="input-dark pl-9 w-full" />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block font-sans text-xs text-cream/40 tracking-wider uppercase mb-2">Password</label>
              <div className="relative">
                <Lock size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/30" />
                <input {...register('password', { required: 'Password is required' })}
                  type={showPass ? 'text' : 'password'} placeholder="••••••••" className="input-dark pl-9 pr-10 w-full" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cream/30 hover:text-gold transition-colors">
                  {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div className="flex justify-end">
              <Link href="/auth/forgot-password" className="font-sans text-xs text-gold hover:underline">Forgot password?</Link>
            </div>

            <button type="submit" disabled={isLoading} className="btn-gold w-full justify-center py-3.5 disabled:opacity-60">
              {isLoading ? 'Signing In…' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-dark-border text-center">
            <p className="font-sans text-xs text-cream/40">
              Don't have an account?{' '}
              <Link href="/auth/register" className="text-gold hover:underline font-semibold">Create one</Link>
            </p>
          </div>

          {/* Demo Credentials */}
          <div className="mt-4 p-4 bg-gold/5 border border-gold/20">
            <p className="font-sans text-xs text-gold font-semibold mb-1">Demo Admin</p>
            <p className="font-sans text-xs text-cream/40">admin@aurum.com / Admin@123456</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
