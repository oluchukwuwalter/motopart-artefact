"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Toaster, toast } from 'sonner';
import { ArrowLeft, User, Store, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { signupSchema, type SignupSchema } from '@/lib/validation/signup-schema';
import { apiClient } from '@/lib/auth/api-client';

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<'BUYER' | 'VENDOR' | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid, isSubmitting },
  } = useForm<SignupSchema>({
    resolver: zodResolver(signupSchema),
    mode: "onChange",
  });

  // ================= STANDARD SIGNUP HANDLING =================
  const handleRoleSelection = (selectedRole: 'BUYER' | 'VENDOR') => {
    setRole(selectedRole);
    setValue('role', selectedRole, { shouldValidate: true });
  };

  const onSubmit = async (data: SignupSchema) => {
    try {
      await apiClient.post('/auth/signup', {
        email: data.email,
        password: data.password,
        role: data.role,
      });

      localStorage.setItem('registration_email', data.email);

      toast.success("Account created!", {
        description: "Please check your inbox for the 6-digit OTP verification code."
      });

      router.push('/verify-email');

    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Something went wrong. Please try again.";
      toast.error("Registration Failed", { description: errorMessage });
    }
  };

  // ================= GOOGLE AUTHENTICATION HANDLER =================
  const handleGoogleSignup = () => {
    if (!role) {
      toast.error("Role Required", { description: "Please select Buyer or Vendor before continuing with Google." });
      return;
    }
    document.cookie = `oauth_role=${role}; path=/; max-age=3600; SameSite=Lax`;
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001/api/v1';
    window.location.href = `${backendUrl}/auth/google?state=${role}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 py-12 font-sans relative">
      <Toaster position="top-right" richColors />

      <style jsx global>{`
        @keyframes focus-pulse {
          0%, 100% { border-color: rgba(226, 232, 240, 5); color: #94a3b8; }
          50% { border-color: red; color: black; }
        }
        .animate-focus {
          animation: focus-pulse 2s ease-in-out infinite;
        }
      `}</style>

      <div className="absolute top-8 left-8">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-btnbg">
          <ArrowLeft className="w-4 h-4 mr-2" /> Home
        </Link>
      </div>

      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-8 md:p-12 shadow-sm my-8 relative overflow-hidden">

        <div className="mb-8 text-center">
  <img
    src="/motorpart-approved-logo.png"
    alt="Motorpart"
    className="h-16 w-auto mx-auto mb-5 object-contain"
  />

  <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
    What do you want to use Motorpart for?
  </h1>

  <p className="mt-3 text-slate-500">
    Choose an option to get started.
  </p>
</div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">

          <div className="animate-in fade-in slide-in-from-left-4 duration-300">
            <div className="mb-4 relative">
              {!role && (
                <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest text-center mb-2">
                  Select role first
                </p>
              )}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-1 rounded-2xl border border-slate-100">
                {(['BUYER', 'VENDOR'] as const).map((r, index) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRoleSelection(r)}
                    style={{ animationDelay: !role ? (index === 1 ? '1s' : '0s') : '0s' }}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all uppercase tracking-widest border-2
                      ${role === r ? 'bg-white text-black border-black shadow-sm' : 'bg-transparent border-slate-200 text-slate-400'}
                      ${!role ? 'animate-focus' : ''}
                    `}
                  >
                    {r === 'BUYER' ? <User className="w-3 h-3" /> : <Store className="w-3 h-3" />}
                    {r === 'BUYER' ? 'Buyer' : 'Vendor'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                <input
                  {...register("email")}
                  type="email"
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-300 focus:border-btnbg outline-none text-slate-900"
                  placeholder="name@company.com"
                />
                {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Password</label>
                <div className="relative">
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-300 focus:border-btnbg outline-none text-slate-900"
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-4 text-slate-400">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Confirm Password</label>
                <input
                  {...register("confirmPassword")}
                  type="password"
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-300 focus:border-btnbg outline-none text-slate-900"
                  placeholder="••••••••"
                />
                {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="group relative w-full mt-4 bg-black text-white font-bold py-4 rounded-xl overflow-hidden transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <span className="absolute inset-0 bg-black transform translate-y-full transition-transform duration-500 group-hover:translate-y-0" />
            <span className="relative z-10">{isSubmitting ? 'Processing...' : 'Create Account'}</span>
          </button>
        </form>

        {/* ================= GOOGLE AUTHENTICATION ================= */}
        <div className="mt-6 flex items-center justify-between">
          <span className="border-b border-slate-200 w-1/5"></span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Or sign up with</span>
          <span className="border-b border-slate-200 w-1/5"></span>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={!role}
          className={`w-full mt-6 border font-bold py-3.5 rounded-xl flex justify-center items-center gap-3 transition-colors ${!role
              ? 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
        >
          <svg className={`w-5 h-5 ${!role ? 'grayscale opacity-50' : ''}`} viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Google
        </button>

        <p className="text-center text-xs text-slate-500 mt-6">
          Already have an account?{' '}
          <Link href="/signin" className="text-black font-bold hover:underline">Log in</Link>
        </p>

      </div>
    </div>
  );
}