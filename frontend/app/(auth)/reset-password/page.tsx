"use client";

import { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast, Toaster } from 'sonner';
import { Loader2, Eye, EyeOff, Check, X } from 'lucide-react';
import { apiClient } from '@/lib/auth/api-client';

interface ResetPasswordForm {
  email: string;
  password: string;
}

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordForm>();

  const [showPassword, setShowPassword] = useState(false);

  const password = watch('password', '');

  const passwordRules = [
    {
      label: 'At least 8 characters',
      valid: password.length >= 8,
    },
    {
      label: 'At least one uppercase letter',
      valid: /[A-Z]/.test(password),
    },
    {
      label: 'At least one lowercase letter',
      valid: /[a-z]/.test(password),
    },
    {
      label: 'At least one number',
      valid: /[0-9]/.test(password),
    },
    {
      label: 'At least one special character',
      valid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const onSubmit = async (data: ResetPasswordForm) => {
    if (!token) {
      toast.error("Missing Token");
      return;
    }

    try {
      const payload = {
        email: data.email,
        otpCode: token,
        newPassword: data.password,
      };

      await apiClient.post('/auth/reset-password', payload);

      toast.success("Password Updated", {
        description: "You can now log in securely.",
      });

      setTimeout(() => router.push('/signin'), 2000);
    } catch (error: any) {
      toast.error("Error", {
        description:
          error.response?.data?.message ||
          "Invalid or expired link.",
      });
    }
  };

  if (!token) {
    return (
      <div className="text-center mt-20 font-bold text-red-500">
        Invalid or missing token.
      </div>
    );
  }

  const allPasswordRulesValid =
    passwordRules.every((rule) => rule.valid);

  return (
    <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">
        Create New Password
      </h1>

      <p className="text-sm text-slate-500 mb-6">
        Create a strong password to secure your account.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <input
            {...register("email", {
              required: "Email address is required",
            })}
            type="email"
            className="w-full px-4 py-3.5 rounded-xl border border-slate-300 focus:border-black outline-none"
            placeholder="Confirm your email"
          />

          {errors.email && (
            <p className="mt-1 text-sm text-red-500">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <div className="relative w-full">
            <input
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
                validate: {
                  uppercase: (value) =>
                    /[A-Z]/.test(value) ||
                    "Password must contain at least one uppercase letter",

                  lowercase: (value) =>
                    /[a-z]/.test(value) ||
                    "Password must contain at least one lowercase letter",

                  number: (value) =>
                    /[0-9]/.test(value) ||
                    "Password must contain at least one number",

                  special: (value) =>
                    /[^A-Za-z0-9]/.test(value) ||
                    "Password must contain at least one special character",
                },
              })}
              type={showPassword ? "text" : "password"}
              className="w-full pl-4 pr-12 py-3.5 rounded-xl border border-slate-300 focus:border-black outline-none"
              placeholder="New Password"
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          </div>

          {errors.password && (
            <p className="mt-1 text-sm text-red-500">
              {errors.password.message}
            </p>
          )}

          <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200 p-3">
            <p className="text-xs font-semibold text-slate-700 mb-2">
              Password requirements
            </p>

            <div className="space-y-1.5">
              {passwordRules.map((rule) => (
                <div
                  key={rule.label}
                  className="flex items-center gap-2 text-xs"
                >
                  {rule.valid ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <X className="w-4 h-4 text-slate-400" />
                  )}

                  <span
                    className={
                      rule.valid
                        ? "text-green-700"
                        : "text-slate-500"
                    }
                  >
                    {rule.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !allPasswordRulesValid}
          className="w-full bg-black text-white font-bold py-4 rounded-xl flex justify-center items-center hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            'Confirm Password'
          )}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Toaster position="top-right" richColors />

      <Suspense
        fallback={
          <div className="flex justify-center p-10">
            <Loader2 className="animate-spin text-slate-400" />
          </div>
        }
      >
        <ResetPasswordContent />
      </Suspense>
    </div>
  );
}