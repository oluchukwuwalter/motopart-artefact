"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyRound, ShieldAlert, CheckCircle2, Loader2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/auth/api-client';

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[a-z]/, "Must contain at least one lowercase letter")
    .regex(/[0-9]/, "Must contain at least one number"),
  confirmPassword: z.string().min(1, "Please confirm your new password"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function Settings() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const { register, handleSubmit, reset, watch, setError, formState: { errors } } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    mode: "onChange"
  });

  const newPasswordValue = watch("newPassword", "");

  const onSubmit = async (data: PasswordFormValues) => {
    setIsSubmitting(true);

    try {
      await apiClient.post('/auth/update-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      setIsSuccess(true);
      reset();
      toast.success('Password updated successfully');

      setTimeout(() => setIsSuccess(false), 3000);

    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'An error occurred while updating your password';
      const statusCode = error.response?.status;

      if (statusCode === 400 || statusCode === 401) {
        setError('currentPassword', { type: 'server', message: errorMessage });
      } else {
        toast.error(errorMessage);
      }

      console.error('Password update failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6 font-sans text-slate-900 relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-size-[24px_24px] opacity-[0.5] pointer-events-none" />

      <div className="max-w-md w-full relative z-10">

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-white border border-slate-200 shadow-sm rounded-2xl flex items-center justify-center mx-auto mb-4">
            <KeyRound className="w-8 h-8 text-[#d2834b]" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Security Settings</h1>
          <p className="text-sm text-slate-500 mt-1">Update your password to keep your account secure.</p>
        </div>

        <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200 shadow-xl overflow-hidden relative">

          <div className="h-1 w-full bg-linear-to-r from-[#d2834b] to-[#f3af7e]" />

          <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrent ? "text" : "password"}
                  {...register("currentPassword")}
                  className={`w-full bg-slate-50 border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#d2834b]/20 transition-all pr-10 ${errors.currentPassword ? 'border-red-300 focus:border-red-400 focus:ring-red-400/20' : 'border-slate-200 focus:border-[#d2834b]'}`}
                  placeholder="Enter current password"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.currentPassword && <p className="text-[10px] font-bold text-red-500 mt-1 flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> {errors.currentPassword.message}</p>}
            </div>

            <div className="border-t border-slate-100 my-4" />
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">New Password</label>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  {...register("newPassword")}
                  className={`w-full bg-slate-50 border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#d2834b]/20 transition-all pr-10 ${errors.newPassword ? 'border-red-300 focus:border-red-400 focus:ring-red-400/20' : 'border-slate-200 focus:border-[#d2834b]'}`}
                  placeholder="Create new password"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.newPassword && <p className="text-[10px] font-bold text-red-500 mt-1 flex items-start gap-1"><ShieldAlert className="w-3 h-3 shrink-0 mt-0.5" /> {errors.newPassword.message}</p>}
              {newPasswordValue.length > 0 && !errors.newPassword && (
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mt-2 space-y-1.5">
                  <p className="text-[10px] font-bold uppercase text-slate-400 mb-2">Password Requirements:</p>
                  <RequirementItem met={newPasswordValue.length >= 8} text="At least 8 characters" />
                  <RequirementItem met={/[A-Z]/.test(newPasswordValue)} text="One uppercase letter" />
                  <RequirementItem met={/[a-z]/.test(newPasswordValue)} text="One lowercase letter" />
                  <RequirementItem met={/[0-9]/.test(newPasswordValue)} text="One number" />
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Confirm Password</label>
              <input
                type={showNew ? "text" : "password"}
                {...register("confirmPassword")}
                className={`w-full bg-slate-50 border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#d2834b]/20 transition-all ${errors.confirmPassword ? 'border-red-300 focus:border-red-400 focus:ring-red-400/20' : 'border-slate-200 focus:border-[#d2834b]'}`}
                placeholder="Confirm new password"
              />
              {errors.confirmPassword && <p className="text-[10px] font-bold text-red-500 mt-1 flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> {errors.confirmPassword.message}</p>}
            </div>

            <div className="pt-4 flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting || isSuccess}
                className="flex-1 bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Updating...</>
                ) : isSuccess ? (
                  <><CheckCircle2 className="w-4 h-4 text-green-400" /> Updated</>
                ) : (
                  "Update Password"
                )}
              </button>
            </div>

            {isSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-xs font-bold p-3 rounded-lg flex items-center justify-center gap-2 animate-in fade-in slide-in-from-bottom-2">
                <CheckCircle2 className="w-4 h-4" /> Password updated successfully!
              </div>
            )}

          </form>
        </div>
      </div>
    </div>
  );
}

function RequirementItem({ met, text }: { met: boolean, text: string }) {
  return (
    <div className={`flex items-center gap-2 text-xs transition-colors ${met ? 'text-green-600 font-medium' : 'text-slate-400'}`}>
      <div className={`w-3 h-3 rounded-full flex items-center justify-center shrink-0 ${met ? 'bg-green-100 text-green-600' : 'bg-slate-200 text-transparent'}`}>
        <CheckCircle2 className="w-2 h-2" />
      </div>
      {text}
    </div>
  );
}