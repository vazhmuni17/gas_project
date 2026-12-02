import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff, Lock, Mail, ArrowRight, Chrome, User, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { loginSession } from "@/lib/auth";
import { websiteApi } from "@/lib/api";
import { isValidEmailOrMobile } from "@/lib/form-validation";

type LoginSearch = {
  redirect?: string;
};

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Access your Aazhyorin Cleantech portal to schedule plastic waste pickups, order EcoFuel cylinder refills, or check rewards.",
      },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): LoginSearch => {
    return {
      redirect: search.redirect ? (search.redirect as string) : undefined,
    };
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/login" });

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const deriveFallbackName = (value: string) => {
    if (value.includes("@")) {
      const localPart = value.split("@")[0];
      return localPart
        .split(/[-_. ]+/)
        .filter(Boolean)
        .map((part) => part[0].toUpperCase() + part.slice(1).toLowerCase())
        .join(" ") || "User";
    }

    if (/^\d+$/.test(value)) {
      const lastDigits = value.slice(-4);
      return `User ${lastDigits}`;
    }

    return value
      .split(/[-_. ]+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1).toLowerCase())
      .join(" ") || "User";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier) {
      setErrorMsg("Please enter your registered Email or Mobile Number.");
      return;
    }

    if (!isValidEmailOrMobile(trimmedIdentifier)) {
      setErrorMsg("Please enter a valid email address or a 10-digit mobile number.");
      return;
    }

    if (!password) {
      setErrorMsg("Please enter your account password.");
      return;
    }

    setLoading(true);

    try {
      const res = await websiteApi.login(identifier, password);
      setLoading(false);

      const isMobileIdentifier = /^\+?[\d\s-]{7,15}$/.test(identifier);
      const user = {
        name: res.name || res.username || deriveFallbackName(identifier),
        email: res.email || (isMobileIdentifier ? "" : identifier),
        mobile: res.mobile || res.phone || res.mobileNumber || res.phoneNumber || (isMobileIdentifier ? identifier : ""),
        customerId: res.userId || res.username,
      };

      loginSession(user, res.accessToken);
      toast.success("Welcome back! Login successful.");
      // Send welcome email on first login (if not already sent for this email)
      try {
        const userKey = user.email || user.mobile;
        if (userKey && user.email) {
          const sentFlag = `welcome_sent_${userKey}`;
          if (!localStorage.getItem(sentFlag)) {
            const registrationDate = new Date().toISOString();
            const subject = encodeURIComponent('Welcome to Aazhyorin Cleantech 🌱');
            const body = encodeURIComponent(
              `Dear ${user.name || 'Customer'},\n\nWelcome to Aazhyorin Cleantech!\n\nWe are happy to have you with us. Your account is active and you can now access your Aazhyorin account.\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\nACCOUNT DETAILS\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nName          : ${user.name}\nEmail         : ${user.email}\nMobile Number : ${user.mobile}\nRegistration  : ${registrationDate}\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nThank you for choosing Aazhyorin Cleantech.`
            );
            const mailto = `mailto:${encodeURIComponent(user.email)}?subject=${subject}&body=${body}`;
            window.open(mailto, '_blank');
            localStorage.setItem(sentFlag, '1');

            // Persist a mock notification for admin visibility
            try {
              const key = 'aaz_db_notifications';
              const raw = localStorage.getItem(key);
              const arr = raw ? JSON.parse(raw) : [];
              arr.unshift({
                id: `NOTIF-${Date.now()}`,
                type: 'WELCOME_EMAIL',
                to: user.email,
                name: user.name,
                mobile: user.mobile,
                sentAt: new Date().toISOString(),
                message: `Welcome email sent to ${user.email} on login`,
              });
              localStorage.setItem(key, JSON.stringify(arr.slice(0, 200)));
            } catch (e) {
              // ignore
            }
          }
        }
      } catch (e) {
        // ignore
      }

      navigate({ to: redirect || "/" });
    } catch (err: any) {
      setLoading(false);
      setErrorMsg(
        err?.message || "Invalid email/mobile or password. Please check your credentials and try again."
      );
    }
  };

  const handleGoogleSignIn = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const googleUser = {
        name: "Google Customer",
        email: "customer@gmail.com",
        mobile: "9876543210",
      };
      loginSession(googleUser, "mock-google-token-" + Date.now());
      toast.success("Logged in with Google successfully.");
      navigate({ to: redirect || "/" });
    }, 800);
  };


  const inputClasses =
    "w-full h-11 rounded-lg border border-[#D8E2DA] bg-white pl-10 pr-10 text-xs text-[#222222] placeholder-[#222222]/40 outline-none transition focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15";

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
            <span className="text-[#084E2A]">Login</span>
          </div>
          <h1 className="font-display font-extrabold text-[color:var(--primary-dark)] leading-tight text-3xl uppercase">
            Account Login
          </h1>
        </div>
      </section>

      {/* Login Card Form Section */}
      <div className="container-page mt-12 max-w-md mx-auto">
        <div className="rounded-[20px] bg-[#EEF8EE]/60 border border-[#D8E2DA] p-7 md:p-8 shadow-sm flex flex-col hover:shadow-md transition-shadow duration-300">
          <div className="text-center mb-6">
            <h2 className="font-display font-extrabold text-xl text-[#084E2A] uppercase">
              Welcome Back
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Enter your credentials to manage pickups and refills.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-start gap-2 text-xs">
              <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email/Mobile field */}
            <div className="relative">
              <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                Email Address or Mobile <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter email or mobile number"
                  disabled={loading}
                  className={inputClasses}
                />
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            {/* Password field */}
            <div className="relative">
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-[10px] font-bold text-[#084E2A] uppercase">
                  Password <span className="text-red-500">*</span>
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[10px] font-bold text-[color:var(--primary)] hover:underline uppercase tracking-wide"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter account password"
                  disabled={loading}
                  className={inputClasses}
                />
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-[color:var(--primary)] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center">
              <input
                id="remember_me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={loading}
                className="h-4 w-4 rounded border-gray-300 text-[color:var(--primary)] focus:ring-[color:var(--primary)] mr-2 cursor-pointer"
              />
              <label
                htmlFor="remember_me"
                className="text-xs text-[#222222]/80 select-none cursor-pointer"
              >
                Remember my session details
              </label>
            </div>

            {/* Login Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg bg-[color:var(--primary-dark)] text-white font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[color:var(--primary)] active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-2"
            >
              {loading ? (
                <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#D8E2DA]" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-[#EEF8EE] px-2 text-[#222222]/60 font-semibold tracking-wider">
                  or
                </span>
              </div>
            </div>

            {/* Google Sign In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full h-11 rounded-lg border border-[#D8E2DA] bg-white text-[#222222] font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 hover:bg-gray-50 active:scale-[0.98] transition-all shadow-sm cursor-pointer disabled:opacity-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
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
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </form>

          {/* New here */}
          <div className="mt-6 text-center text-[11px] text-[#084E2A]/90">
            New here?{' '}
            <Link to="/register" className="font-bold text-[color:var(--primary)] hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
