"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Loader2, CheckCircle2 } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { apiClient } from '@/lib/auth/api-client';

export default function VerifyEmailPage() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const storedEmail = localStorage.getItem('registration_email');
    if (storedEmail) {
      setEmail(storedEmail);
    } else {
      toast.error("Email not found", { description: "Please sign in or register again." });
    }
  }, []);

  useEffect(() => {
    if (pin.length === 6 && !isVerifying && !isSuccess && email) {
      handleAutoVerify(pin);
    }
  }, [pin, isVerifying, isSuccess, email]);

  const handleAutoVerify = async (currentPin: string) => {
    if (!email) return;

    setIsVerifying(true);

    try {
      await apiClient.post('/auth/verify-email', {
        email: email,
        otpCode: currentPin,
      });

      setIsVerifying(false);
      setIsSuccess(true);
      localStorage.removeItem('registration_email');

      setTimeout(() => {
        router.push('/signin');
      }, 2500);

    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Invalid or expired PIN.";
      toast.error("Verification Failed", { description: errorMessage });
      setIsVerifying(false);
      setPin('');
    }
  };

  const handleResendPin = async () => {
    if (!email) {
      toast.error("Missing Email", { description: "Cannot resend PIN. Please try logging in." });
      return;
    }

    setIsResending(true);
    try {
      await apiClient.post('/auth/resend-verification', { email });
      toast.success("New PIN sent!", { description: "Please check your inbox." });
      setPin('');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to resend PIN.";
      toast.error("Error", { description: errorMessage });
    } finally {
      setIsResending(false);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain').replace(/\D/g, '').slice(0, 6);
    setPin(pastedData);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <Toaster position="top-right" richColors />

      {/* ================= SUCCESS MODAL OVERLAY ================= */}
      {isSuccess && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-10 text-center animate-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 scale-in-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Verified!</h3>
            <p className="text-sm text-slate-500 font-medium animate-pulse">
              Redirecting to sign in...
            </p>
          </div>
        </div>
      )}

      <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl shadow-sm p-10 text-center space-y-4">

        <div className="w-16 h-16 bg-amber-50 text-btnbg rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldCheck className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Verify your account
        </h1>

        <p className="text-sm text-slate-500 leading-relaxed max-w-sm mx-auto mb-8">
          We've sent a 6-digit security PIN to <span className="font-bold text-slate-700">{email || 'your inbox'}</span>. Paste or enter it below.
        </p>

        <div className="pt-2 pb-4">
          <input
            type="text"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            onPaste={handlePaste}
            disabled={isVerifying || isSuccess || !email}
            autoFocus
            placeholder="000000"
            className="w-full px-4 py-4 text-center text-4xl tracking-[0.4em] font-black text-slate-900 rounded-2xl border border-slate-300 focus:border-btnbg focus:ring-4 focus:ring-btnbg/10 outline-none transition-all placeholder:text-slate-200 disabled:bg-slate-50 disabled:opacity-60"
          />

          <div className="h-14 mt-4 flex items-center justify-center">
            {isVerifying ? (
              <div className="flex items-center gap-2 text-btnbg font-bold text-sm uppercase tracking-widest animate-pulse">
                <Loader2 className="w-5 h-5 animate-spin" /> Verifying...
              </div>
            ) : (
              <p className="text-xs text-slate-400 font-medium">
                Auto-verifies upon 6th digit
              </p>
            )}
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            disabled={isVerifying || isSuccess || isResending || !email}
            className="text-xs font-bold text-slate-400 hover:text-black uppercase tracking-widest transition-colors disabled:opacity-50 flex items-center justify-center mx-auto gap-2"
            onClick={handleResendPin}
          >
            {isResending ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
            {isResending ? 'Sending...' : 'Resend PIN'}
          </button>
        </div>

      </div>

      <style jsx global>{`
        @keyframes scale-in-center {
          0% { transform: scale(0); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .scale-in-center {
          animation: scale-in-center 0.5s cubic-bezier(0.250, 0.460, 0.450, 0.940) both;
        }
      `}</style>
    </div>
  );
}