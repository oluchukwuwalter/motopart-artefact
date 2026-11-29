"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Toaster, toast } from "sonner";
import {
  ArrowLeft,
  ShieldCheck,
  X,
  Mail,
  Loader2,
  EyeOff,
  Eye,
} from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/context/auth-context";
import { apiClient } from "@/lib/auth/api-client";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginInputs = z.infer<typeof loginSchema>;

  function LoginPageContent() {
  const { login } = useAuth();
  const searchParams = useSearchParams();

  /*
   * Determine where the customer should go after login.
   *
   * Example:
   * /signin
   *              → /
   *
   * /signin?returnTo=/special-order
   *              → /special-order
   *
   * Only internal paths are accepted.
   */
  const requestedReturnTo = searchParams.get("returnTo");

  const returnTo =
    requestedReturnTo &&
    requestedReturnTo.startsWith("/") &&
    !requestedReturnTo.startsWith("//")
      ? requestedReturnTo
      : "/";

  // ==========================================
  // LOGIN FORM
  // ==========================================

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isValid,
      isSubmitting,
    },
  } = useForm<LoginInputs>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  // ==========================================
  // FORGOT PASSWORD STATE
  // ==========================================

  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // ==========================================
  // HANDLE URL ERROR
  // ==========================================

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(
        window.location.search,
      );

      if (params.get("error") === "not_found") {
        toast.error("No record found", {
          description:
            "Please proceed to register first.",
        });

        /*
         * Remove only the error parameter.
         *
         * Preserve returnTo so a future authentication
         * flow is not accidentally lost.
         */
        const cleanUrl =
          returnTo !== "/"
            ? `/signin?returnTo=${encodeURIComponent(
                returnTo,
              )}`
            : "/signin";

        window.history.replaceState(
          {},
          document.title,
          cleanUrl,
        );
      }
    }
  }, [returnTo]);

  // ==========================================
  // STANDARD LOGIN
  // ==========================================

  const handleSignIn = async (
    data: LoginInputs,
  ) => {
    try {
      /*
       * AuthContext will:
       *
       * 1. Authenticate with NestJS
       * 2. Refresh the authenticated user
       * 3. Redirect to returnTo
       *
       * For a normal login returnTo = "/".
       *
       * For Special Order:
       * /signin?returnTo=/special-order
       *
       * the customer returns to:
       * /special-order
       */
      await login(data, returnTo);

      toast.success("Welcome back!", {
        description:
          "You have logged in successfully.",
      });
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        "Invalid credentials. Please try again.";

      toast.error("Sign In Failed", {
        description: errorMessage,
      });
    }
  };

  // ==========================================
  // FORGOT PASSWORD
  // ==========================================

  const handleSendMagicLink = async () => {
    if (
      !forgotEmail ||
      !forgotEmail.includes("@")
    ) {
      toast.error("Invalid Email", {
        description:
          "Please enter a valid email address.",
      });

      return;
    }

    setIsSending(true);

    try {
      await apiClient.post(
        "/auth/forgot-password",
        {
          email: forgotEmail,
        },
        {
          timeout: 8000,
        },
      );

      setIsEmailSent(true);
    } catch (error: any) {
      const fallbackMsg =
        error.code === "ECONNABORTED"
          ? "Server took too long to respond. Please check your network or try again."
          : "Unable to send magic link. Please try again.";

      toast.error("Request Failed", {
        description:
          error.response?.data?.message ||
          fallbackMsg,
      });
    } finally {
      setIsSending(false);
    }
  };

  // ==========================================
  // GOOGLE AUTHENTICATION
  // ==========================================

  const handleGoogleAuth = () => {
    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      "http://localhost:3001/api/v1";

    /*
     * Preserve the intended destination through
     * the Google authentication flow as well.
     */
    const googleUrl =
      `${backendUrl}/auth/google` +
      `?state=login` +
      `&returnTo=${encodeURIComponent(returnTo)}`;

    window.location.href = googleUrl;
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen flex font-sans bg-white text-slate-900">
      <Toaster position="top-right" richColors />

      {/* ================= FORGOT PASSWORD MODAL ================= */}

      {isForgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-sm w-full shadow-2xl relative animate-in zoom-in-95 duration-200">

            <button
              type="button"
              onClick={() => {
                setIsForgotOpen(false);
                setIsEmailSent(false);
                setForgotEmail("");
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-black transition-colors bg-slate-50 p-2 rounded-full z-10"
            >
              <X className="w-4 h-4" />
            </button>

            {!isEmailSent ? (
              <>
                <h3 className="text-xl font-bold mb-2 text-slate-900 mt-2">
                  Reset Password
                </h3>

                <p className="text-sm text-slate-500 mb-6">
                  Enter your email and we'll send you
                  a magic link to reset your password.
                </p>

                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) =>
                    setForgotEmail(e.target.value)
                  }
                  placeholder="name@company.com"
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-300 mb-4 focus:border-[#ae5e25] outline-none text-sm transition-colors"
                  autoFocus
                />

                <button
                  type="button"
                  onClick={handleSendMagicLink}
                  disabled={
                    isSending || !forgotEmail
                  }
                  className="w-full bg-black hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Magic Link"
                  )}
                </button>
              </>
            ) : (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-5 border border-green-100">
                  <Mail className="w-8 h-8" />
                </div>

                <h3 className="text-xl font-bold mb-2">
                  Check your email
                </h3>

                <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                  We've sent a magic link to{" "}
                  <span className="font-bold text-slate-800">
                    {forgotEmail}
                  </span>
                  . Click the link inside to reset
                  your password.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setIsForgotOpen(false);
                    setIsEmailSent(false);
                    setForgotEmail("");
                  }}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold py-3 rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= LOGIN LAYOUT ================= */}

      <div className="w-full lg:w-1/2 flex flex-col relative">
        <div className="absolute top-8 left-8">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-btnbg"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Home
          </Link>
        </div>

        <div className="flex-1 flex flex-col justify-center px-8 md:px-24 py-12 mt-5">
          <img
  src="/motorpart-approved-logo.png"
  alt="Motorpart"
  className="h-16 w-auto mx-auto mb-6 object-contain"
/>
          <div className="w-full max-w-sm mx-auto space-y-8">

            <div>
             <h1 className="text-3xl font-bold text-slate-900">
  Welcome back 
</h1>
<p className="mt-2 text-slate-500">
  Sign in to continue to Nigeria's Auto Parts Marketplace.
</p>
            </div>

            <form
              onSubmit={handleSubmit(handleSignIn)}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Email
                </label>

                <input
                  {...register("email")}
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-300 focus:border-btnbg outline-none"
                  placeholder="name@company.com"
                />

                {errors.email && (
                  <p className="text-xs text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Password
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setIsForgotOpen(true)
                    }
                    className="text-xs font-bold text-btnbg hover:text-black transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative">
                  <input
                    {...register("password")}
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-300 focus:border-btnbg outline-none"
                    placeholder="••••••••"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        !showPassword,
                      )
                    }
                    className="absolute right-4 top-4 text-slate-400"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p className="text-xs text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                disabled={
                  !isValid || isSubmitting
                }
                className="group relative w-full mt-1 bg-black text-white font-bold py-4 rounded-xl overflow-hidden transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <span className="absolute inset-0 bg-brand transform translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.2,1,0.3,1)] group-hover:translate-y-0" />

                <span className="relative z-10">
                  {isSubmitting
                    ? "Signing in..."
                    : "Sign In"}
                </span>
              </button>
            </form>

            <div className="mt-2 flex items-center justify-between">
              <span className="border-b border-slate-200 w-1/5"></span>

              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                Or You can  
              </span>

              <span className="border-b border-slate-200 w-1/5"></span>
            </div>

            <button
              type="button"
              onClick={handleGoogleAuth}
              className="w-full bg-white border -mt-3 border-slate-300 text-slate-700 font-bold py-3.5 rounded-xl flex justify-center items-center gap-3 hover:bg-slate-50 transition-colors"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
              >
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>

              Continue with Google
            </button>

            <div className="-mt-5 text-center text-sm text-slate-500 border-t border-slate-100">
              Don't have an account yet?{" "}
              <Link
                href="/signup"
                className="font-bold text-black hover:text-brand transition-colors"
              >
                Sign Up
              </Link>
            </div>

          </div>
        </div>
      </div>

      {/* ================= IMAGE LAYOUT ================= */}

      <div className="hidden lg:flex w-1/2 relative overflow-hidden">
        <Image
          src="/engine.jpg"
          alt="Automotive Parts"
          fill
          className="object-cover object-center"
          priority
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/80 to-orange-900/40"></div>

        <div className="relative w-full h-full flex flex-col justify-end p-16 pb-24 text-white">

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 w-fit mb-6">
            <ShieldCheck className="w-4 h-4 text-btnbg" />

            <span className="text-[10px] font-bold tracking-widest uppercase text-white">
              Verified System Access
            </span>
          </div>

          <h2 className="text-4xl font-bold mb-4 leading-tight">
           The smarter way to source

            <br />
            genuine auto parts.
          </h2>

          <p className="text-lg text-slate-200 max-w-lg mb-10">
            Connect with trusted vendors and find the
auto parts you need across Nigeria.
          </p>

        </div>
      </div>
    </div>
   );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  );
}