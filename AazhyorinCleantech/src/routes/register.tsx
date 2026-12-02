import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Mail, User, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { loginSession } from "@/lib/auth";
import { websiteApi } from "@/lib/api";
import { validateRegisterFormData } from "@/lib/form-validation";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register — Aazhyorin Cleantech" },
      { name: "description", content: "Create an account to schedule plastic waste pickups and manage your Aazhyorin Cleantech services." },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const validationError = validateRegisterFormData({
      name,
      email,
      mobile,
      password,
      confirmPassword,
      pincode,
    });

    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setLoading(true);

    try {
      await websiteApi.register({
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        password,
        city: city.trim(),
        pincode: pincode.trim(),
      });
      setLoading(false);
      setSuccess(true);
      toast.success("Registration successful. Please log in to continue.");

      // Prepare Welcome email and open user's mail client (mailto) so user receives a copy
      try {
        const registrationDate = new Date().toISOString();
        const subject = encodeURIComponent('Welcome to Aazhyorin Cleantech 🌱');
        const body = encodeURIComponent(
          `Dear ${name || 'Customer'},\n\nWelcome to Aazhyorin Cleantech!\n\nWe are happy to have you with us. Your account has been successfully created, and you can now access your Aazhyorin account.\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\nACCOUNT DETAILS\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nName          : ${name}\nEmail         : ${email}\nMobile Number : ${mobile}\nRegistration  : ${registrationDate}\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nYou can now use your account to:\n\n✓ Book your gas cylinder\n✓ Schedule plastic waste pickups\n✓ Request a new gas connection\n✓ Submit and track complaints\n✓ View your bookings and requests\n✓ Manage your profile\n\nYour account is ready to use.\n\nThank you for choosing Aazhyorin Cleantech and joining us in our mission of turning waste into sustainable energy.\n\nRegards,\nAazhyorin Cleantech\nTurning Waste Into Sustainable Energy\n\nEmail: info@aazhyorin.com\nPhone: +91 98765 43210`
        );
        const mailto = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
        window.open(mailto, '_blank');
      } catch (e) {
        // ignore mailto failures
      }

      // Persist a mock notification for admin/user visibility
      try {
        const key = 'aaz_db_notifications';
        const raw = localStorage.getItem(key);
        const arr = raw ? JSON.parse(raw) : [];
        arr.unshift({
          id: `NOTIF-${Date.now()}`,
          type: 'WELCOME_EMAIL',
          to: email,
          name,
          mobile,
          sentAt: new Date().toISOString(),
          message: `Welcome email sent to ${email}`,
        });
        localStorage.setItem(key, JSON.stringify(arr.slice(0, 200)));
      } catch (e) {
        // ignore
      }

      const user = {
        name: name.trim() || email.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
      };

      loginSession(user);
      setLoading(false);
      setSuccess(true);
      toast.success("Registration successful. You are now logged in.");

      setTimeout(() => navigate({ to: "/" }), 1200);
    } catch (error: any) {
      setLoading(false);
      setErrorMsg(error?.message || "Unable to complete registration. Please try again.");
    }
  };

  const handleGoogleSignUp = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const googleUser = {
        name: "Google Customer",
        email: "customer@gmail.com",
        mobile: "9876543210",
      };
      loginSession(googleUser, "mock-google-token-" + Date.now());
      toast.success("Account created with Google successfully.");
      navigate({ to: "/" });
    }, 800);
  };

  const inputClasses =
    "w-full h-11 rounded-lg border border-[#D8E2DA] bg-white pl-10 pr-4 text-xs text-[#222222] placeholder-[#222222]/40 outline-none transition focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15";

  return (
    <div className="bg-white min-h-screen pb-16">
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[color:var(--sage)] to-background py-10 md:py-12 border-b border-border/40">
        <div className="container-page">
          <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#0B6B37]/80 mb-2">
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#084E2A]">Register</span>
          </div>
          <h1 className="font-display font-extrabold text-[color:var(--primary-dark)] leading-tight text-3xl uppercase">
            Create Your Account
          </h1>
        </div>
      </section>

      <div className="container-page mt-12 max-w-md mx-auto">
        <div className="rounded-[20px] bg-[#EEF8EE]/60 border border-[#D8E2DA] p-7 md:p-8 shadow-sm flex flex-col hover:shadow-md transition-shadow duration-300">
          {!success ? (
            <>
              <div className="text-center mb-6">
                <h2 className="font-display font-extrabold text-xl text-[#084E2A] uppercase">
                  Register for Aazhyorin Cleantech
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Sign up to schedule pickups, book cylinders, and manage your account.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-start gap-2 text-xs">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      disabled={loading}
                      className={inputClasses}
                    />
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                <div className="relative">
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      disabled={loading}
                      className={inputClasses}
                    />
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                <div className="relative">
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter your mobile number"
                    disabled={loading}
                    className={inputClasses}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="relative">
                    <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={"password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create password"
                        disabled={loading}
                        className={inputClasses}
                      />
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>

                  <div className="relative">
                    <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                      Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={"password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm password"
                        disabled={loading}
                        className={inputClasses}
                      />
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="relative">
                    <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      disabled={loading}
                      className={inputClasses}
                    />
                  </div>

                  <div className="relative">
                    <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                      Pincode
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                      placeholder="Pincode"
                      disabled={loading}
                      className={inputClasses}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-lg bg-[color:var(--primary-dark)] text-white font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[color:var(--primary)] active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-2"
                >
                  {loading ? (
                    <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <>
                      <span>Create Account</span>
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

                {/* Google Sign Up */}
                <button
                  type="button"
                  onClick={handleGoogleSignUp}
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
                  <span>Sign Up with Google</span>
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto h-12 w-12 rounded-full bg-green-50 border border-green-200 grid place-items-center text-[color:var(--primary)] mb-2 shadow-sm">
                <CheckCircle2 className="h-6 w-6" strokeWidth={2.2} />
              </div>
              <h2 className="font-display font-extrabold text-xl text-[#084E2A] uppercase">
                Account Created
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mx-auto">
                Your account was created successfully. Redirecting to login now.
              </p>
            </div>
          )}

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
