import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  ShieldCheck,
  Leaf,
  IndianRupee,
  Truck,
  CheckCircle2,
  ArrowRight,
  ShoppingCart,
  Calendar,
  AlertTriangle,
  Flame,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { useGasConnection, generateBookingId, generateEstimatedDelivery, getGasConnection, addBooking } from "@/lib/gas-connection";
import { isValidEmail, isValidMobileNumber, isValidPinCode } from "@/lib/form-validation";
import { websiteApi } from "@/lib/api";
import { SafeImage } from "@/components/site/SafeImage";

export const Route = createFileRoute("/ecofuel-cylinders")({
  head: () => ({
    meta: [
      { title: "Book EcoFuel Cylinders — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Book safe, affordable EcoFuel cooking cylinders online. Domestic 5kg/14.2kg and commercial 19kg options with fast doorstep delivery.",
      },
      { property: "og:title", content: "Book Your EcoFuel Cylinder" },
      { property: "og:description", content: "Clean cooking energy for your home and business." },
    ],
  }),
  component: CylindersPage,
});

const perks = [
  { icon: ShieldCheck, t: "Safe & Certified", s: "Tested for your safety" },
  { icon: Leaf, t: "Clean Energy", s: "Lower emissions, better health" },
  { icon: IndianRupee, t: "Cost Effective", s: "Affordable fuel for every home" },
  { icon: Truck, t: "On-Time Delivery", s: "Quick & reliable doorstep delivery" },
];

const DEFAULT_CYLINDERS = [
  {
    id: "cyl-5kg",
    size: "5 KG DOMESTIC CYLINDER",
    rawSize: "5kg",
    price: "599",
    numPrice: 599,
    desc: "Perfect for small families",
    features: ["5 Kg Capacity", "Ideal for 2-3 members", "Compact & Easy to use"],
  },
  {
    id: "cyl-14.2kg",
    size: "14.2 KG DOMESTIC CYLINDER",
    rawSize: "14.2kg",
    price: "1,499",
    numPrice: 1499,
    desc: "Ideal for medium families",
    features: ["14.2 Kg Capacity", "Ideal for 4-6 members", "Longer cooking hours"],
  },
  {
    id: "cyl-19kg",
    size: "19 KG COMMERCIAL CYLINDER",
    rawSize: "19kg",
    price: "1,899",
    numPrice: 1899,
    desc: "Best for businesses & kitchens",
    features: [
      "19 Kg Capacity",
      "Ideal for restaurants, hotels & canteens",
      "High energy efficiency",
    ],
  },
];

const steps = [
  { n: 1, t: "Fill Details", d: "Enter your details and address" },
  { n: 2, t: "Choose Date & Time", d: "Select your preferred delivery slot" },
  { n: 3, t: "Confirm & Pay", d: "Make a secure payment" },
  { n: 4, t: "We Deliver", d: "We deliver to your doorstep" },
];

const getCylinderUnitPrice = (typeVal: string, list: any[]) => {
  if (!typeVal) return 0;
  const matched = list.find((c) => {
    if (c.size === typeVal || c.rawSize === typeVal) return true;
    const valLow = typeVal.toLowerCase();
    const sizeLow = (c.size || '').toLowerCase();
    const rawLow = (c.rawSize || '').toLowerCase();
    return (rawLow && valLow.includes(rawLow)) || (sizeLow && valLow.includes(sizeLow)) || (sizeLow && sizeLow.includes(valLow));
  });
  if (matched && matched.numPrice) {
    return matched.numPrice;
  }
  const valLow = typeVal.toLowerCase();
  if (valLow.includes('19')) return 1899;
  if (valLow.includes('14.2') || valLow.includes('14')) return 1499;
  if (valLow.includes('5')) return 599;

  return 599;
};

function CylindersPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { hasActiveConnection } = useGasConnection();
  const conn = getGasConnection();
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [cityVal, setCityVal] = useState("");
  const [stateVal, setStateVal] = useState("");
  const [pincode, setPincode] = useState("");
  const [cylinderTypeVal, setCylinderTypeVal] = useState("");
  const [quantityVal, setQuantityVal] = useState(1);
  const [preferredDateVal, setPreferredDateVal] = useState("");
  const [preferredSlotVal, setPreferredSlotVal] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [mounted, setMounted] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  const [cylinderList, setCylinderList] = useState<any[]>(DEFAULT_CYLINDERS);

  useEffect(() => {
    websiteApi.getCylinders().then(data => {
      if (Array.isArray(data) && data.length > 0) {
        const mapped = data.map((item: any) => {
          let featList: string[] = [];
          if (Array.isArray(item.features)) {
            featList = item.features;
          } else if (typeof item.features === 'string' && item.features.trim()) {
            featList = item.features.split(',').map((s: string) => s.trim());
          } else {
            featList = ['High energy efficiency', 'Clean eco-friendly fuel'];
          }
          const sizeName = item.name ? item.name.toUpperCase() : `${item.size || '14.2kg'} ECOFUEL CYLINDER`.toUpperCase();
          return {
            id: item.id || `cyl-${item.size}`,
            size: sizeName,
            rawSize: item.size || '14.2kg',
            price: Number(item.price || 599).toLocaleString('en-IN'),
            numPrice: Number(item.price || 599),
            desc: item.description || 'Clean cooking energy cylinder',
            features: featList,
            imageUrl: item.imageUrl || item.image || item.imagePath || '',
          };
        });
        setCylinderList(mapped);
      }
    }).catch(() => {});
  }, []);

  const handleProceedToCheckout = async () => {
    if (!fullName || !mobile || !address || !cityVal || !stateVal || !pincode || !cylinderTypeVal || !preferredDateVal || !preferredSlotVal) {
      toast.error('Please fill all required fields before proceeding.');
      return;
    }
    if (!isValidMobileNumber(mobile)) {
      toast.error('Mobile Number must be exactly 10 digits.');
      return;
    }
    if (!isValidPinCode(pincode)) {
      toast.error('Pincode must be exactly 6 digits.');
      return;
    }
    if (email && !isValidEmail(email)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    if (!agreeTerms) {
      toast.error('Please accept Terms & Conditions to proceed.');
      return;
    }

    const connInfo = conn || getGasConnection();
    const unitPrice = getCylinderUnitPrice(cylinderTypeVal, cylinderList);

    const totalAmount = unitPrice * (Number(quantityVal) || 1);

    const payload = {
      bookingNumber: generateBookingId(),
      customerId: user?.customerId || connInfo?.customerId || 'CUST-1001',
      customerName: fullName || user?.name || 'Customer',
      mobileNumber: mobile || user?.mobile || connInfo?.consumerNumber || '',
      cylinderSize: cylinderTypeVal,
      quantity: Number(quantityVal) || 1,
      deliveryAddress: `${address}, ${cityVal}, ${stateVal} - ${pincode}`,
      bookingDate: new Date().toISOString().split('T')[0],
      deliveryDate: preferredDateVal,
      deliveryTimeSlot: preferredSlotVal,
      amount: totalAmount,
      refillPrice: totalAmount,
      bookingChannel: 'Web',
      paymentMode: 'Cash on Delivery',
    };

    setSubmitting(true);
    try {
      await websiteApi.bookCylinderRefill(payload);

      addBooking({
        bookingId: payload.bookingNumber,
        customerId: payload.customerId,
        consumerNumber: payload.mobileNumber,
        cylinderType: payload.cylinderSize,
        quantity: payload.quantity,
        deliveryAddress: payload.deliveryAddress,
        preferredDate: payload.deliveryDate,
        specialInstructions: "",
        status: "Confirmed",
        paymentStatus: "Pending",
        createdAt: new Date().toISOString(),
        estimatedDelivery: generateEstimatedDelivery(),
      });

      const invoiceNumber = `INV-${payload.bookingNumber.replace("BK-", "")}`;
      toast.success("Your cylinder booking request has been received successfully! We'll confirm your delivery details soon.");
      navigate({
        to: "/payment-portal",
        search: {
          invoice: invoiceNumber,
          redirect: "/my-bookings",
        },
      });
    } catch (error: any) {
      if (error?.message === 'SESSION_EXPIRED' || error?.status === 401) {
        toast.error('Your session has expired. Please login again to continue.');
        navigate({ to: '/login', search: { redirect: '/ecofuel-cylinders' } });
      } else {
        toast.error(error?.message || 'Unable to create booking. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    const storedUser = localStorage.getItem("aazhyorin_auth_user");
    if (!storedUser) {
      toast.info("Please login to book a cylinder.");
      navigate({
        to: "/login",
        search: { redirect: "/ecofuel-cylinders" },
      });
    }
  }, [navigate]);

  // Loading state
  if (!mounted || (typeof window !== "undefined" && !localStorage.getItem("aazhyorin_auth_user"))) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-4 border-[color:var(--primary)] border-t-transparent animate-spin" />
          <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
            Verifying session...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/50 min-h-screen pb-16">
      {/* HERO BANNER SECTION - FULL-BLEED ARCHITECTURE MATCHING PHOTO 2 */}
      {/* Hero Banner — Partner Model Layout */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
          <SafeImage
            src="/images/hero/gas-connection-banner.png"
            alt="EcoFuel Cylinder Booking"
            className="w-full h-full object-cover object-left"
          />
          {/* Smooth white-to-transparent overlay */}
          <div className="absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-white via-white/80 to-transparent pointer-events-none" />
        </div>

        <div className="w-full px-4 md:px-8 lg:px-12 mx-auto max-w-[1680px] relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[47%_53%] gap-0 items-stretch min-h-[520px] lg:min-h-[580px]">
            {/* Left Content Area */}
            <div className="flex flex-col justify-center py-10 lg:py-14 pr-0 lg:pr-8 xl:pr-14">
              {/* Eyebrow Label */}
              <div className="flex items-center gap-2 text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider mb-3">
                <span className="text-[#198A32]">🔥</span>
                <span>SUSTAINABLE COOKING ENERGY • ZERO EMISSIONS</span>
              </div>

              {/* Headline */}
              <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[72px] mb-5">
                <span className="text-[#198A32] block">ECOFUEL</span>
                <span className="text-[#0B4F2E] block">CYLINDERS</span>
              </h1>

              {/* Description */}
              <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-8">
                Order clean, safe, and high-efficiency EcoFuel gas cylinders made from recycled plastic waste. Doorstep delivery across major service areas.
              </p>

              {/* Four Feature Items */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-8 border-b border-transparent">
                {[
                  { icon: <ShieldCheck className="w-8 h-8 text-[#198A32]" />, title: "BIS & ISO", desc: "Certified Safety" },
                  { icon: <Flame className="w-8 h-8 text-[#198A32]" />, title: "High Efficiency", desc: "Eco Cooking Fuel" },
                  { icon: <Truck className="w-8 h-8 text-[#198A32]" />, title: "Fast Delivery", desc: "Doorstep Dispatch" },
                  { icon: <CheckCircle2 className="w-8 h-8 text-[#198A32]" />, title: "Best Value", desc: "Affordable Refills" },
                ].map((feat, idx) => {
                  let borderClasses = "";
                  if (idx === 0) borderClasses = "border-r border-b lg:border-b-0 border-[#D7E1D8] pb-4 lg:pb-0";
                  else if (idx === 1) borderClasses = "border-b lg:border-b-0 lg:border-r border-[#D7E1D8] pb-4 lg:pb-0";
                  else if (idx === 2) borderClasses = "border-r border-[#D7E1D8] pt-4 lg:pt-0";
                  else borderClasses = "border-none pt-4 lg:pt-0";

                  return (
                    <div key={idx} className={`flex flex-col items-center text-center px-2 py-2 ${borderClasses} w-full`}>
                      <div className="h-10 flex items-center justify-center mb-2 text-[#198A32]">{feat.icon}</div>
                      <h3 className="font-condensed font-bold text-xs tracking-wide text-[#07552F] uppercase leading-tight">{feat.title}</h3>
                      <p className="text-[11px] text-[#202020]/75 leading-relaxed mt-1 whitespace-pre-line max-w-[120px]">{feat.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* CTA Button */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full">
                <a
                  href="#booking-form"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px] shadow-sm"
                >
                  <Flame className="w-4 h-4 flex-shrink-0 fill-[#07552F]" />
                  <span>BOOK CYLINDER NOW</span>
                </a>
              </div>
            </div>

            {/* Mobile/Tablet Image Layout */}
            <div className="lg:hidden w-full min-h-[280px] relative mt-2 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden mb-6">
              <SafeImage
                src="/images/hero/gas-connection-banner.png"
                alt="EcoFuel Cylinder"
                className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
                fallbackHeight="min-h-[280px]"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION: CHOOSE YOUR CYLINDER - MATCHING MODEL IMAGE 2 */}
      <section className="container-page max-w-[1400px] mx-auto px-4 md:px-8 mt-14">
        <div className="flex items-center justify-center gap-4 mb-10">
          <div className="h-0.5 w-10 sm:w-16 bg-[#07552f] rounded-full" />
          <h2 className="font-display font-extrabold text-[#07552f] text-2xl sm:text-3xl tracking-wide uppercase text-center">
            CHOOSE YOUR CYLINDER
          </h2>
          <div className="h-0.5 w-10 sm:w-16 bg-[#07552f] rounded-full" />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {cylinderList.map((c) => {
            const rawImg = (c.imageUrl || "").trim();
            let imgSrc = "";
            if (rawImg.startsWith("data:image") || rawImg.startsWith("http") || rawImg.startsWith("blob:") || rawImg.startsWith("/images/")) {
              imgSrc = rawImg;
            } else if ((c.rawSize || c.size || "").includes("5")) {
              imgSrc = "/images/ecofuel/c.png";
            } else if ((c.rawSize || c.size || "").includes("19")) {
              imgSrc = "/images/ecofuel/e.png";
            } else {
              imgSrc = "/images/ecofuel/d.png";
            }

            return (
              <div
                key={c.id || c.size}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-center hover:shadow-xl transition-all duration-300 hover:border-emerald-300 group"
              >
                <div className="shrink-0 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50 flex items-center justify-center">
                  <SafeImage
                    src={imgSrc}
                    alt={c.size}
                    loading="lazy"
                    className="h-40 sm:h-44 w-28 object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                    fallbackHeight="h-40 w-28"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between h-full w-full">
                  <div>
                    <h3 className="font-display font-extrabold text-[#07552f] text-sm sm:text-base uppercase tracking-tight">
                      {c.size}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{c.desc}</p>
                    
                    <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                      {(c.features || []).map((f: string, i: number) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
                    <div>
                      <div className="font-display font-extrabold text-[#07552f] text-xl sm:text-2xl">
                        ₹ {c.price}
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">/ Cylinder</div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => {
                        setCylinderTypeVal(c.size);
                        const formElem = document.getElementById("booking-form");
                        if (formElem) {
                          formElem.scrollIntoView({ behavior: "smooth" });
                        }
                      }}
                      className="bg-[#ffc400] hover:bg-[#eab308] text-slate-950 font-display font-extrabold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer"
                    >
                      SELECT
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION: OUR EASY BOOKING PROCESS - MATCHING MODEL IMAGE 2 */}
      <section className="container-page max-w-[1400px] mx-auto px-4 md:px-8 mt-16">
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="h-0.5 w-10 sm:w-16 bg-[#07552f] rounded-full" />
          <h2 className="font-display font-extrabold text-[#07552f] text-2xl sm:text-3xl tracking-wide uppercase text-center">
            OUR EASY BOOKING PROCESS
          </h2>
          <div className="h-0.5 w-10 sm:w-16 bg-[#07552f] rounded-full" />
        </div>

        <div className="rounded-2xl bg-[#edf6f0] border border-emerald-200/70 p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {steps.map((s, idx) => (
              <div key={s.n} className="flex flex-col items-center text-center relative z-10 group">
                <div className="h-16 w-16 rounded-full bg-white border-2 border-[#07552f] grid place-items-center shadow-md group-hover:scale-105 transition-transform">
                  {s.n === 1 ? (
                    <div className="h-8 w-8 text-[#07552f] grid place-items-center font-bold">
                      📝
                    </div>
                  ) : s.n === 2 ? (
                    <Calendar className="h-7 w-7 text-[#07552f]" />
                  ) : s.n === 3 ? (
                    <div className="h-8 w-8 text-[#07552f] grid place-items-center font-bold">
                      💳
                    </div>
                  ) : (
                    <Truck className="h-7 w-7 text-[#07552f]" />
                  )}
                </div>

                <div className="mt-3 flex items-center gap-1.5 font-display font-extrabold text-xs sm:text-sm text-[#07552f] uppercase tracking-wide">
                  <span className="h-5 w-5 rounded-full bg-[#07552f] text-white text-[11px] grid place-items-center">
                    {s.n}
                  </span>
                  <span>{s.t}</span>
                </div>

                <p className="text-xs text-slate-600 font-medium mt-1 max-w-[200px] leading-relaxed">
                  {s.d}
                </p>

                {/* Arrow connector on desktop */}
                {idx < 3 && (
                  <div className="hidden lg:block absolute top-8 left-[calc(100%_-_16px)] text-emerald-400 font-bold text-lg pointer-events-none">
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BOOKING FORM & CHECKOUT SECTION */}
      <section id="booking-form" className="container-page max-w-[1400px] mx-auto px-4 md:px-8 mt-16 scroll-mt-24">
        {!hasActiveConnection ? (
          <div className="rounded-[20px] bg-red-50/70 border border-red-200/80 p-8 md:p-10 text-center shadow-sm max-w-4xl mx-auto flex flex-col items-center justify-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-red-100 grid place-items-center mb-5">
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="font-display font-extrabold text-red-950 text-xl uppercase tracking-wide">
              Booking Access Restricted
            </h2>
            <p className="text-sm text-red-700/90 mt-4 max-w-2xl font-medium leading-relaxed">
              Only existing customers with an active gas connection can book a gas cylinder. Please
              log in with your registered account. If you are not an existing customer, apply for a
              new gas connection first.
            </p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_360px] gap-6">
            <form
              onSubmit={(e) => e.preventDefault()}
              className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm"
            >
              <h2 className="font-display font-extrabold text-[#07552f] text-xl sm:text-2xl border-b-2 border-[#07552f] inline-block pb-1">
                BOOK YOUR CYLINDER
              </h2>
              <div className="grid md:grid-cols-3 gap-4 mt-6">
                <Field label="Full Name" required>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} placeholder="Enter your full name" />
                </Field>
                <Field label="Mobile Number" required>
                  <input
                    type="tel"
                    value={mobile}
                    maxLength={10}
                    onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ""))}
                    className={inputCls}
                    placeholder="Enter mobile number"
                  />
                </Field>
                <Field label="Email Address">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputCls}
                    placeholder="Enter email address"
                  />
                </Field>
              </div>
              <Field label="Address" required className="mt-4">
                <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} placeholder="House / Street / Area" />
              </Field>
              <div className="grid md:grid-cols-4 gap-4 mt-4">
                <Field label="City" required>
                  <select value={cityVal} onChange={(e) => setCityVal(e.target.value)} className={inputCls}>
                    <option value="">Select City</option>
                    <option>Coimbatore</option>
                    <option>Chennai</option>
                    <option>Bangalore</option>
                  </select>
                </Field>
                <Field label="State" required>
                  <select value={stateVal} onChange={(e) => setStateVal(e.target.value)} className={inputCls}>
                    <option value="">Select State</option>
                    <option>Tamil Nadu</option>
                    <option>Karnataka</option>
                    <option>Kerala</option>
                  </select>
                </Field>
                <Field label="Pincode" required>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    className={inputCls}
                    placeholder="Enter Pincode"
                  />
                </Field>
                <Field label="Cylinder Type" required>
                  <select value={cylinderTypeVal} onChange={(e) => setCylinderTypeVal(e.target.value)} className={inputCls}>
                    <option value="">Select Cylinder Type</option>
                    {cylinderList.map((c) => (
                      <option key={c.id || c.size} value={c.size}>
                        {c.size} (₹{c.price})
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="grid md:grid-cols-3 gap-4 mt-4">
                <Field label="Quantity" required>
                  <select value={String(quantityVal)} onChange={(e) => setQuantityVal(Number(e.target.value))} className={inputCls}>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </Field>
                <Field label="Preferred Delivery Date" required>
                  <input type="date" min={today} value={preferredDateVal} onChange={(e) => setPreferredDateVal(e.target.value)} className={inputCls} />
                </Field>
                <Field label="Preferred Time Slot" required>
                  <select value={preferredSlotVal} onChange={(e) => setPreferredSlotVal(e.target.value)} className={inputCls}>
                    <option value="">Select Time Slot</option>
                    <option>9AM - 12PM</option>
                    <option>12PM - 3PM</option>
                    <option>3PM - 6PM</option>
                  </select>
                </Field>
              </div>
              <label className="flex items-center gap-2 mt-5 text-xs text-slate-600 font-medium cursor-pointer">
                <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="rounded border-slate-300 text-[#07552f] focus:ring-[#07552f]" /> I agree to the{" "}
                <a className="text-[#07552f] underline font-semibold">Terms & Conditions</a> and{" "}
                <a className="text-[#07552f] underline font-semibold">Privacy Policy</a>
              </label>
            </form>

            <aside className="rounded-2xl bg-[#edf6f0] border border-emerald-200/80 p-6 sm:p-7 flex flex-col justify-between shadow-sm">
              <div>
                <h3 className="font-display font-extrabold text-[#07552f] text-lg tracking-wider border-b border-emerald-200 pb-3">
                  YOUR ORDER SUMMARY
                </h3>

                {cylinderTypeVal ? (
                  <div className="py-6 space-y-4">
                    <div className="flex justify-between items-center text-sm font-bold text-[#07552f]">
                      <span>{cylinderTypeVal}</span>
                      <span>× {quantityVal}</span>
                    </div>

                    <div className="space-y-2 border-t border-b border-emerald-200/80 py-3 text-xs text-slate-600">
                      {fullName && (
                        <div className="flex justify-between">
                          <span>Customer:</span>
                          <span className="font-medium text-slate-900">{fullName}</span>
                        </div>
                      )}
                      {preferredDateVal && (
                        <div className="flex justify-between">
                          <span>Delivery Date:</span>
                          <span className="font-medium text-slate-900">{preferredDateVal}</span>
                        </div>
                      )}
                      {preferredSlotVal && (
                        <div className="flex justify-between">
                          <span>Time Slot:</span>
                          <span className="font-medium text-slate-900">{preferredSlotVal}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-2 font-display font-extrabold text-[#07552f] text-lg">
                      <span>Total Amount:</span>
                      <span className="text-[#07552f] text-2xl">
                        ₹ {(getCylinderUnitPrice(cylinderTypeVal, cylinderList) * (Number(quantityVal) || 1)).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
                    <ShoppingCart className="h-14 w-14 text-[#07552f]/30" />
                    <p className="text-xs text-slate-500 font-medium mt-4">
                      Select a cylinder type and fill in your details to view your order summary.
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="bg-[#07552f] hover:bg-[#054023] text-white font-display font-extrabold text-xs uppercase tracking-wider w-full py-3.5 rounded-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer mt-6"
                disabled={submitting}
              >
                {submitting ? 'Booking...' : 'Proceed To Checkout'} <ArrowRight className="h-4 w-4" />
              </button>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}


const inputCls =
  "w-full h-11 rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[color:var(--primary)]/30";

function Field({
  label,
  required,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-xs font-semibold text-[color:var(--primary-dark)] ${className}`}>
      {label} {required && <span className="text-destructive">*</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function Select({ opts }: { opts: string[] }) {
  return (
    <select className={inputCls}>
      {opts.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
