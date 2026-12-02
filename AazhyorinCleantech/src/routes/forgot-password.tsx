import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { isValidEmail } from "@/lib/form-validation";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Forgot Password — Aazhyorin Cleantech" },
      { name: "description", content: "Reset your Aazhyorin Cleantech portal account password." },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg("Please enter your registered email address.");
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    // Simulate sending recovery email
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      toast.success("Password reset link sent to your email!");
    }, 1500);
  };

  const inputClasses =
    "w-full h-11 rounded-lg border border-[#D8E2DA] bg-white pl-10 text-xs text-[#222222] placeholder-[#222222]/40 outline-none transition focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15";

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Hero Banner */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[color:var(--sage)] to-background py-10 md:py-12 border-b border-border/40">
        <div className="container-page">
          <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#0B6B37]/80 mb-2">
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link to="/login" className="hover:underline">
              Login
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#084E2A]">Forgot Password</span>
          </div>
          <h1 className="font-display font-extrabold text-[color:var(--primary-dark)] leading-tight text-3xl uppercase">
            Recover Password
          </h1>
        </div>
      </section>

      {/* Main Panel Content Card */}
      <div className="container-page mt-12 max-w-md mx-auto">
        <div className="rounded-[20px] bg-[#EEF8EE]/60 border border-[#D8E2DA] p-7 md:p-8 shadow-sm flex flex-col hover:shadow-md transition-shadow duration-300">
          {!submitted ? (
            <>
              <div className="text-center mb-6">
                <h2 className="font-display font-extrabold text-xl text-[#084E2A] uppercase">
                  Reset Password
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Enter your registered email below, and we'll mail you a link to reset your
                  password.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-start gap-2 text-xs">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email input */}
                <div>
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. tharun@example.com"
                      disabled={loading}
                      className={inputClasses}
                    />
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                {/* Submit Reset Link Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-lg bg-[color:var(--primary-dark)] text-white font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[color:var(--primary)] active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-2"
                >
                  {loading ? (
                    <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <span>Send Reset Link</span>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto h-12 w-12 rounded-full bg-green-50 border border-green-200 grid place-items-center text-[color:var(--primary)] mb-2 shadow-sm">
                <CheckCircle2 className="h-6 w-6" strokeWidth={2.2} />
              </div>
              <h2 className="font-display font-extrabold text-xl text-[#084E2A] uppercase">
                Reset Link Sent
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mx-auto">
                We've sent a password recovery link to <strong>{email}</strong>. Please check your
                inbox and spam folders.
              </p>
            </div>
          )}

          {/* Return Links */}
          <div className="mt-6 pt-4 border-t border-border/40 text-center">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[color:var(--primary)] hover:underline uppercase tracking-wide"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
