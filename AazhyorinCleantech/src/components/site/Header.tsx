import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, ChevronDown, User as UserIcon, LogOut } from "lucide-react";
import { Logo } from "./Logo";
import { useAuth } from "@/lib/auth";

interface NavItem {
  to?: string;
  label: string;
  items?: { to: string; label: string }[];
}

const nav: NavItem[] = [
  { to: "/", label: "Home" },
  {
    label: "About Us",
    items: [
      { to: "/about", label: "About Overview" },
      { to: "/reviews", label: "Customer Reviews" },
      { to: "/referral", label: "Referral Program" },
    ],
  },
  {
    label: "EcoFuel Cylinders",
    items: [
      { to: "/ecofuel-cylinders", label: "Cylinder Booking" },
      { to: "/my-bookings", label: "My Bookings" },
      { to: "/pricing", label: "Refill Pricing" },
      { to: "/new-gas-connection", label: "New Gas Connection" },
      { to: "/payment-portal", label: "Payment Portal" },
    ],
  },
  {
    label: "Plastic Waste Collection",
    items: [
      { to: "/plastic-waste-collection", label: "Collection Overview" },
      { to: "/book-pickup", label: "Schedule a Pickup" },
      { to: "/service-areas", label: "Service Areas" },
      { to: "/faqs", label: "FAQs" },
    ],
  },
  { to: "/offers", label: "Offers" },
  { to: "/partner", label: "Partner With Us" },
  { to: "/contact", label: "Contact Us" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-border">
      <div className="w-full px-4 md:px-8 lg:px-12 mx-auto max-w-[1680px] flex items-center justify-between py-3.5 gap-4">
        <Logo />

        {/* Desktop Layout: Right side is Nav Links */}
        <div className="hidden lg:flex items-center gap-4">
          <nav className="flex items-center gap-3.5 xl:gap-5 text-xs xl:text-[13px] font-display font-bold tracking-wide uppercase text-foreground">
            {nav.map((item) => {
              if (item.items) {
                const isActive = item.items.some((sub) => pathname === sub.to);
                return (
                  <div key={item.label} className="relative group py-1.5">
                    <button
                      className={`flex items-center gap-1 hover:text-[color:var(--primary)] transition-colors pb-1.5 whitespace-nowrap cursor-pointer ${isActive
                          ? "text-[color:var(--primary)] border-b-2 border-[color:var(--primary)]"
                          : ""
                        }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                    {/* Hover Dropdown */}
                    <div className="absolute top-full left-0 mt-0.5 hidden group-hover:block bg-white border border-border rounded-xl shadow-lg p-2 min-w-[220px] z-50">
                      {item.items.map((sub) => (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          className="block px-4 py-2.5 text-xs font-display font-semibold uppercase tracking-wider text-foreground hover:bg-[color:var(--sage)]/30 hover:text-[color:var(--primary)] rounded-lg transition-colors"
                          activeProps={{
                            className: "text-[color:var(--primary)] bg-[color:var(--sage)]/20",
                          }}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.to}
                  to={item.to!}
                  className="flex items-center gap-1 hover:text-[color:var(--primary)] transition-colors pb-1.5 whitespace-nowrap"
                  activeProps={{
                    className:
                      "text-[color:var(--primary)] border-b-2 border-[color:var(--primary)]",
                  }}
                  activeOptions={{ exact: item.to === "/" }}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="h-4 w-px bg-border/60 mx-1" />

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold text-[color:var(--primary-dark)] bg-[color:var(--sage)]/25 px-2.5 py-1.5 rounded-lg border border-[color:var(--sage)]/45">
                <UserIcon className="h-3.5 w-3.5" />
                <span>{user?.name.split(" ")[0]}</span>
              </div>
              <button
                onClick={() => {
                  logout();
                  navigate({ to: "/" });
                }}
                className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex items-center justify-center bg-[color:var(--primary-dark)] text-white hover:bg-[color:var(--primary)] px-4 py-2 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
              >
                Login
              </Link>
            </div>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden p-2 text-[color:var(--primary-dark)]"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="lg:hidden border-t border-border bg-white max-h-[85vh] overflow-y-auto">
          <nav className="container-page py-4 flex flex-col gap-1">
            {nav.map((item) => {
              if (item.items) {
                return (
                  <div key={item.label} className="py-1">
                    <div className="text-[10px] font-display font-bold uppercase tracking-widest text-muted-foreground/80 px-2 pb-1 pt-2 border-b border-border/20 mb-1">
                      {item.label}
                    </div>
                    <div className="pl-3 flex flex-col gap-1 border-l-2 border-[color:var(--sage)] ml-2">
                      {item.items.map((sub) => (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between py-2 px-2 text-xs font-display font-semibold uppercase tracking-wide text-foreground hover:text-[color:var(--primary)] rounded-md"
                          activeProps={{
                            className:
                              "text-[color:var(--primary)] bg-[color:var(--sage)]/25 font-bold",
                          }}
                        >
                          <span>{sub.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={item.to}
                  to={item.to!}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between py-2.5 px-2 text-xs font-display font-bold uppercase tracking-wide text-foreground hover:text-[color:var(--primary)] rounded-md"
                  activeProps={{
                    className: "text-[color:var(--primary)] bg-[color:var(--sage)]/25",
                  }}
                  activeOptions={{ exact: item.to === "/" }}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* Mobile Auth Section */}
            <div className="border-t border-border/60 mt-4 pt-4 flex flex-col gap-2">
              {isAuthenticated ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-display font-semibold text-[color:var(--primary-dark)]">
                    <UserIcon className="h-4 w-4" />
                    <span>Hello, {user?.name}</span>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setOpen(false);
                      navigate({ to: "/" });
                    }}
                    className="w-full h-10 rounded-lg bg-slate-100 text-slate-700 text-xs font-display font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-slate-200"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 px-2">
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="h-10 rounded-lg bg-[color:var(--primary-dark)] text-white text-xs font-display font-bold uppercase tracking-wider flex items-center justify-center hover:bg-[color:var(--primary)]"
                  >
                    Login
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
