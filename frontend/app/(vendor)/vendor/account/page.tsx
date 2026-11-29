'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';

import { apiClient } from '@/lib/auth/api-client';
import { useAuth } from '@/context/auth-context';

type EmailChangeStep = 'idle' | 'verification';

export default function AccountSettingsPage() {
  const router = useRouter();
  const { user, logout } = useAuth();

  /*
   * ============================================================
   * EMAIL CHANGE
   * ============================================================
   */

  const [newEmail, setNewEmail] = useState('');
  const [otp, setOtp] = useState('');

  const [emailStep, setEmailStep] =
    useState<EmailChangeStep>('idle');

  const [emailSubmitting, setEmailSubmitting] =
    useState(false);

  /*
   * ============================================================
   * PASSWORD CHANGE
   * ============================================================
   */

  const [currentPassword, setCurrentPassword] =
    useState('');

  const [newPassword, setNewPassword] =
    useState('');

  const [confirmPassword, setConfirmPassword] =
    useState('');

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [passwordSubmitting, setPasswordSubmitting] =
    useState(false);

  /*
   * ============================================================
   * REQUEST EMAIL CHANGE
   * ============================================================
   */

  const handleRequestEmailChange = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const email = newEmail.trim().toLowerCase();

    if (!email) {
      toast.error('Email address required', {
        description:
          'Please enter the new email address.',
      });
      return;
    }

    if (email === user?.email?.trim().toLowerCase()) {
      toast.error('Email address unchanged', {
        description:
          'The new email address is the same as your current email address.',
      });
      return;
    }

    try {
      setEmailSubmitting(true);

      const response = await apiClient.post(
        '/auth/request-email-change',
        {
          newEmail: email,
        },
      );

      toast.success('Verification code sent', {
        description:
          response.data?.message ||
          'Check your new email address for the verification code.',
      });

      setNewEmail(email);
      setOtp('');
      setEmailStep('verification');
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        'Unable to request the email change. Please try again.';

      toast.error('Email change request failed', {
        description: Array.isArray(message)
          ? message.join(', ')
          : message,
      });
    } finally {
      setEmailSubmitting(false);
    }
  };

  /*
   * ============================================================
   * CONFIRM EMAIL CHANGE
   * ============================================================
   */

  const handleConfirmEmailChange = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const email = newEmail.trim().toLowerCase();
    const verificationCode = otp.trim();

    if (!email) {
      toast.error('Email address required');
      return;
    }

    if (!/^\d{6}$/.test(verificationCode)) {
      toast.error('Invalid verification code', {
        description:
          'Enter the 6-digit verification code sent to your new email address.',
      });
      return;
    }

    try {
      setEmailSubmitting(true);

      const response = await apiClient.post(
        '/auth/confirm-email-change',
        {
          newEmail: email,
          otp: verificationCode,
        },
      );

      toast.success('Email address changed', {
        description:
          response.data?.message ||
          'Your email address has been changed successfully.',
      });

      /*
       * The backend intentionally requires a fresh login
       * after an email change because the current JWT contains
       * the previous email address.
       */
      await logout();
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        'Unable to confirm the email change. Please try again.';

      toast.error('Email verification failed', {
        description: Array.isArray(message)
          ? message.join(', ')
          : message,
      });
    } finally {
      setEmailSubmitting(false);
    }
  };

  /*
   * ============================================================
   * PASSWORD CHANGE
   * ============================================================
   */

  const handlePasswordChange = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!currentPassword) {
      toast.error('Current password required');
      return;
    }

    if (!newPassword) {
      toast.error('New password required');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Password too short', {
        description:
          'Your new password must contain at least 8 characters.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match', {
        description:
          'The new password and confirmation password must match.',
      });
      return;
    }

    try {
      setPasswordSubmitting(true);

      const response = await apiClient.post(
        '/auth/update-password',
        {
          currentPassword,
          newPassword,
        },
      );

      toast.success('Password updated', {
        description:
          response.data?.message ||
          'Your password has been updated successfully.',
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        'Unable to update your password. Please try again.';

      toast.error('Password update failed', {
        description: Array.isArray(message)
          ? message.join(', ')
          : message,
      });
    } finally {
      setPasswordSubmitting(false);
    }
  };

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <div className="space-y-6">
      {/* ========================================================
          PAGE HEADER
      ========================================================= */}

      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#172033] text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Account Settings
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your login credentials and account
              security.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================
          EMAIL SETTINGS
      ========================================================= */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Mail className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Email Address
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Change the email address you use to sign in
                to MotoPartNG.
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 py-6 sm:px-6">
          {/* Current email */}

          <div className="mb-6">
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Current Email
            </label>

            <div className="flex min-h-11 items-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-600">
              {user?.email || 'Not available'}
            </div>
          </div>

          {emailStep === 'idle' ? (
            <form
              onSubmit={handleRequestEmailChange}
              className="space-y-5"
            >
              <div>
                <label
                  htmlFor="new-email"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  New Email Address
                </label>

                <input
                  id="new-email"
                  type="email"
                  value={newEmail}
                  onChange={(event) =>
                    setNewEmail(event.target.value)
                  }
                  placeholder="Enter your new email address"
                  autoComplete="email"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                  required
                />
              </div>

              <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3">
                <p className="text-xs leading-relaxed text-amber-800">
                  A 6-digit verification code will be sent
                  to your new email address before the change
                  is completed.
                </p>
              </div>

              <button
                type="submit"
                disabled={emailSubmitting}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#172033] px-5 text-sm font-bold text-white transition hover:bg-[#24304a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {emailSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Code...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4" />
                    Send Verification Code
                  </>
                )}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleConfirmEmailChange}
              className="space-y-5"
            >
              <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-4">
                <div className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

                  <div>
                    <p className="text-sm font-bold text-emerald-900">
                      Verification code sent
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                      Enter the 6-digit code sent to{' '}
                      <strong>{newEmail}</strong>.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="email-otp"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Verification Code
                </label>

                <input
                  id="email-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(event) =>
                    setOtp(
                      event.target.value
                        .replace(/\D/g, '')
                        .slice(0, 6),
                    )
                  }
                  placeholder="000000"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-center text-lg font-extrabold tracking-[0.35em] text-slate-900 outline-none transition focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                  required
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={
                    emailSubmitting ||
                    otp.length !== 6
                  }
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#172033] px-5 text-sm font-bold text-white transition hover:bg-[#24304a] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {emailSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Confirm Email Change
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={emailSubmitting}
                  onClick={() => {
                    setOtp('');
                    setEmailStep('idle');
                  }}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Change Email
                </button>
              </div>

              <p className="text-xs leading-relaxed text-slate-400">
                The verification code expires after 10
                minutes.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* ========================================================
          PASSWORD SETTINGS
      ========================================================= */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <KeyRound className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Password
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Update your account password.
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 py-6 sm:px-6">
          <form
            onSubmit={handlePasswordChange}
            className="max-w-2xl space-y-5"
          >
            {/* Current password */}

            <div>
              <label
                htmlFor="current-password"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                Current Password
              </label>

              <div className="relative">
                <input
                  id="current-password"
                  type={
                    showCurrentPassword
                      ? 'text'
                      : 'password'
                  }
                  value={currentPassword}
                  onChange={(event) =>
                    setCurrentPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 text-sm text-slate-900 outline-none transition focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowCurrentPassword(
                      (value) => !value,
                    )
                  }
                  className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-slate-400 hover:text-slate-600"
                  aria-label={
                    showCurrentPassword
                      ? 'Hide current password'
                      : 'Show current password'
                  }
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* New password */}

            <div>
              <label
                htmlFor="new-password"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                New Password
              </label>

              <div className="relative">
                <input
                  id="new-password"
                  type={
                    showNewPassword
                      ? 'text'
                      : 'password'
                  }
                  value={newPassword}
                  onChange={(event) =>
                    setNewPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 text-sm text-slate-900 outline-none transition focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowNewPassword(
                      (value) => !value,
                    )
                  }
                  className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-slate-400 hover:text-slate-600"
                  aria-label={
                    showNewPassword
                      ? 'Hide new password'
                      : 'Show new password'
                  }
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm password */}

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                Confirm New Password
              </label>

              <div className="relative">
                <input
                  id="confirm-password"
                  type={
                    showConfirmPassword
                      ? 'text'
                      : 'password'
                  }
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 text-sm text-slate-900 outline-none transition focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (value) => !value,
                    )
                  }
                  className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-slate-400 hover:text-slate-600"
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirmation password'
                      : 'Show confirmation password'
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex gap-3">
                <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />

                <p className="text-xs leading-relaxed text-slate-500">
                  Use at least 8 characters. Avoid using
                  passwords that you use for other services.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={passwordSubmitting}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#172033] px-5 text-sm font-bold text-white transition hover:bg-[#24304a] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {passwordSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating Password...
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  Update Password
                </>
              )}
            </button>
          </form>
        </div>
      </section>

      {/* ========================================================
          SECURITY INFORMATION
      ========================================================= */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="px-5 py-5 sm:px-6">
          <div className="flex gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Account Security
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Email changes require verification. After
                successfully changing your email address,
                you will be signed out and must sign in again
                using the new email address.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}