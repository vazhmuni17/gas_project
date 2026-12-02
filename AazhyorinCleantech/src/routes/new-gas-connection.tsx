import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Upload,
  Flame,
  Home,
  Building2,
  Factory,
  FileText,
  Camera,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  Clock,
  Headphones,
  IndianRupee,
  Wrench,
  ClipboardList,
  Search,
  CalendarCheck,
  Zap,
  XCircle,
  AlertCircle,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { SafeImage } from "@/components/site/SafeImage";
import { websiteApi } from "@/lib/api";
import { validateNewGasConnectionFormData } from "@/lib/form-validation";
import { generateReferenceId } from "@/lib/reference";

export const Route = createFileRoute("/new-gas-connection")({
  head: () => ({
    meta: [
      { title: "New Gas Connection — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Apply online for a new EcoFuel gas connection. Quick approval, secure document upload, professional installation and transparent pricing for residential, commercial and industrial customers.",
      },
      { property: "og:title", content: "Apply for a New Gas Connection" },
      {
        property: "og:description",
        content:
          "Get a new EcoFuel gas connection from Aazhyorin Cleantech. Fast, safe, and affordable clean cooking energy for your home or business.",
      },
    ],
  }),
  component: NewGasConnectionPage,
});

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const eligibility = [
  {
    icon: Home,
    title: "Residential Customers",
    points: [
      "Indian citizen with valid government ID",
      "Permanent or rented residence with address proof",
      "No existing active gas connection at the same address",
      "Applicant must be 18 years or older",
    ],
  },
  {
    icon: Building2,
    title: "Commercial Customers",
    points: [
      "Valid business registration / GST certificate",
      "Commercial premises with NOC from building owner",
      "Fire safety compliance certificate (if applicable)",
      "Authorised signatory with valid government ID",
    ],
  },
  {
    icon: Factory,
    title: "Industrial Customers",
    points: [
      "Valid factory / industrial license",
      "Pollution Control Board clearance certificate",
      "Fire safety and hazard compliance documents",
      "Authorised signatory with valid government ID",
    ],
  },
];

const requiredDocs = [
  { icon: FileText, label: "Aadhaar Card / Government ID" },
  { icon: MapPin, label: "Address Proof (Utility Bill / Rent Agreement)" },
  { icon: Camera, label: "Passport Size Photograph" },
  { icon: Home, label: "Ownership or Rental Proof" },
  { icon: Phone, label: "Active Mobile Number" },
  { icon: Mail, label: "Email Address" },
];

const howItWorks = [
  {
    n: 1,
    icon: ClipboardList,
    t: "Fill Application",
    d: "Complete the online form with your details and address",
  },
  {
    n: 2,
    icon: Upload,
    t: "Upload Documents",
    d: "Upload your ID proof, address proof and photograph",
  },
  {
    n: 3,
    icon: Search,
    t: "Verification",
    d: "Our team verifies your documents and eligibility",
  },
  {
    n: 4,
    icon: CalendarCheck,
    t: "Schedule Install",
    d: "Select a convenient date for professional installation",
  },
  {
    n: 5,
    icon: Zap,
    t: "Connection Active",
    d: "Your new gas connection is activated and ready to use",
  },
];

const whyChooseUs = [
  {
    icon: Clock,
    t: "Quick Application",
    s: "Apply in under 5 minutes with our streamlined online form",
  },
  {
    icon: ShieldCheck,
    t: "Secure Documents",
    s: "Your documents are encrypted and handled with strict confidentiality",
  },
  {
    icon: Wrench,
    t: "Professional Install",
    s: "Certified technicians ensure safe, standard-compliant installation",
  },
  {
    icon: IndianRupee,
    t: "Transparent Pricing",
    s: "No hidden charges — clear pricing with complete cost breakdown",
  },
  {
    icon: Headphones,
    t: "Customer Support",
    s: "Dedicated support team available via phone, email, and WhatsApp",
  },
];

const faqs = [
  {
    q: "How long does approval take?",
    a: "Once all required documents are submitted and verified, the approval process typically takes 3–5 business days. You will receive an SMS and email notification as soon as your application is approved.",
  },
  {
    q: "Which documents are required?",
    a: "You need a valid government ID (Aadhaar / PAN / Voter ID), address proof (utility bill or rent agreement), a passport-size photograph, and ownership or rental proof of the premises.",
  },
  {
    q: "What are the installation charges?",
    a: "Installation charges vary based on connection type (residential, commercial, or industrial) and location. A detailed cost estimate will be shared after application approval. There are no hidden fees.",
  },
  {
    q: "Can I track my application?",
    a: "Yes! After submitting your application, you will receive a unique tracking ID. You can check your application status anytime by logging into your account or contacting our support team.",
  },
  {
    q: "How do I contact support?",
    a: "You can reach our support team via phone at 1800-XXX-XXXX (toll-free), email at support@aazhyorin.com, or WhatsApp. Our team is available Monday to Saturday, 9 AM – 6 PM.",
  },
];

const distributorsByCity: Record<string, string[]> = {
  Coimbatore: [
    "Coimbatore Central EcoFuel Agency",
    "Peelamedu EcoFuel Distributor",
    "RS Puram EcoFuel Agency",
  ],
  Chennai: ["Chennai North EcoFuel Agency", "Adyar EcoFuel Agency", "OMR EcoFuel Distributor"],
  Bangalore: [
    "Bangalore East EcoFuel Agency",
    "Indiranagar EcoFuel Center",
    "Whitefield EcoFuel Agency",
  ],
  Kochi: ["Kochi Harbour EcoFuel", "Ernakulam EcoFuel Agency"],
  Hyderabad: ["Secunderabad EcoFuel Center", "Gachibowli EcoFuel Agency"],
  Mumbai: ["Mumbai South EcoFuel Agency", "Andheri EcoFuel Distributor"],
};

interface UploadedFile {
  file: File;
  preview: string;
  progress: number;
  error: string | null;
}

/* ------------------------------------------------------------------ */
/*  Helper Sub-components                                              */
/* ------------------------------------------------------------------ */

function FloatingInput({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  error = "",
  placeholder = " ",
  ...props
}: {
  label: string;
  name: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  type?: string;
  required?: boolean;
  error?: string;
  placeholder?: string;
  [key: string]: any;
}) {
  const [focused, setFocused] = useState(false);
  const isFilled = value !== "";

  return (
    <div className="relative w-full">
      <div className="relative">
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
          placeholder={placeholder}
          className={`peer w-full h-[52px] rounded-xl border bg-white px-4 pt-4 pb-1 text-xs text-[#222222] placeholder-transparent outline-none transition duration-200
            ${
              error
                ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
                : "border-[#D8E2DA] focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15"
            }
          `}
          {...props}
        />
        <label
          className={`absolute left-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#222222]/40 transition-all duration-200 pointer-events-none select-none
            peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-xs
            peer-focus:top-3.5 peer-focus:-translate-y-3.5 peer-focus:text-[10px] peer-focus:text-[#084E2A]
            ${focused || isFilled || type === "date" ? "top-3.5 -translate-y-3.5 text-[10px] text-[#084E2A]" : ""}
          `}
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      </div>
      {error && (
        <span className="block mt-1 text-[10px] font-bold text-red-500 pl-1 animate-pulse">
          {error}
        </span>
      )}
    </div>
  );
}

function FloatingSelect({
  label,
  name,
  value,
  onChange,
  opts,
  required = false,
  error = "",
  disabled = false,
  ...props
}: {
  label: string;
  name: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLSelectElement>;
  opts: { value: string; label: string }[];
  required?: boolean;
  error?: string;
  disabled?: boolean;
  [key: string]: any;
}) {
  const [focused, setFocused] = useState(false);
  const isFilled = value !== "";

  return (
    <div className="relative w-full">
      <div className="relative">
        <select
          name={name}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
          disabled={disabled}
          className={`peer w-full h-[52px] rounded-xl border bg-white px-4 pt-4 pb-1 text-xs text-[#222222] outline-none transition duration-200 appearance-none disabled:bg-slate-50 disabled:text-slate-400
            ${
              error
                ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
                : "border-[#D8E2DA] focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15"
            }
          `}
          {...props}
        >
          <option value="" disabled hidden></option>
          {opts.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <label
          className={`absolute left-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#222222]/40 transition-all duration-200 pointer-events-none select-none
            ${focused || isFilled ? "top-3.5 -translate-y-3.5 text-[10px] text-[#084E2A]" : ""}
          `}
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>
      {error && (
        <span className="block mt-1 text-[10px] font-bold text-red-500 pl-1 animate-pulse">
          {error}
        </span>
      )}
    </div>
  );
}

function DragAndDropZone({
  label,
  fileState,
  setFileState,
  onClear,
  required = false,
}: {
  label: string;
  fileState: UploadedFile | null;
  setFileState: (file: File) => void;
  onClear: () => void;
  required?: boolean;
}) {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFileState(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileState(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col gap-1.5 w-full text-left">
      <span className="text-[10px] font-bold text-[#084E2A] uppercase">
        {label} {required && <span className="text-red-500">*</span>}
      </span>

      {!fileState ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`relative h-28 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center p-4 cursor-pointer transition-all duration-200 bg-white
            ${
              dragActive
                ? "border-[#0B6B37] bg-[#EEF8EE]/40 scale-[1.01]"
                : "border-[#D8E2DA] hover:border-[#0B6B37]/60 hover:bg-slate-50/50"
            }
          `}
        >
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            aria-label={`Upload ${label}`}
          />
          <Upload className="w-5 h-5 text-muted-foreground mb-1 animate-pulse" />
          <span className="text-[10px] text-muted-foreground font-semibold">
            Drag & drop or{" "}
            <span className="text-[color:var(--primary)] underline font-bold">browse</span>
          </span>
          <span className="text-[8px] text-muted-foreground/60 mt-0.5">
            Supports PDF, JPG, PNG (Max 5MB)
          </span>
        </div>
      ) : (
        <div className="relative h-28 border border-[#D8E2DA] bg-white rounded-xl p-3 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3 overflow-hidden">
            {fileState.preview ? (
              <img
                src={fileState.preview}
                alt="preview"
                className="w-14 h-14 object-cover rounded-lg border border-[#D8E2DA] shrink-0"
              />
            ) : (
              <div className="w-14 h-14 bg-[color:var(--sage)]/40 rounded-lg flex items-center justify-center border border-[#D8E2DA] shrink-0">
                <FileText className="w-6 h-6 text-[color:var(--primary)]" />
              </div>
            )}

            <div className="overflow-hidden flex flex-col">
              <span className="text-xs font-bold text-[color:var(--primary-dark)] truncate max-w-[180px]">
                {fileState.file.name}
              </span>
              <span className="text-[9px] text-muted-foreground">
                {(fileState.file.size / (1024 * 1024)).toFixed(2)} MB
              </span>
              {fileState.error ? (
                <span className="text-[9px] text-red-500 font-bold mt-1 leading-tight">
                  {fileState.error}
                </span>
              ) : fileState.progress < 100 ? (
                <div className="flex items-center gap-2 mt-1.5 w-32">
                  <div className="flex-1 bg-slate-100 rounded-full h-1 overflow-hidden">
                    <div
                      className="bg-[color:var(--primary)] h-full rounded-full transition-all duration-300"
                      style={{ width: `${fileState.progress}%` }}
                    />
                  </div>
                  <span className="text-[8px] font-bold text-[color:var(--primary)] shrink-0">
                    {fileState.progress}%
                  </span>
                </div>
              ) : (
                <span className="text-[9px] text-[#0B6B37] font-bold mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Uploaded
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClear}
            className="p-1.5 hover:bg-red-50 text-muted-foreground hover:text-red-500 rounded-lg transition-colors cursor-pointer shrink-0"
            aria-label="Remove file"
          >
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

function SuccessScreen({
  refNo,
  formData,
  onReset,
}: {
  refNo: string;
  formData: any;
  onReset: () => void;
}) {
  return (
    <div className="bg-white border border-[#D8E2DA] rounded-[24px] p-8 md:p-10 shadow-sm text-center max-w-2xl mx-auto flex flex-col items-center justify-center animate-fade-in">
      <div className="h-16 w-16 rounded-full bg-[#EEF8EE] border border-[#0B6B37]/15 flex items-center justify-center mb-6">
        <CheckCircle2 className="w-10 h-10 text-[#0B6B37]" />
      </div>

      <h3 className="font-display font-extrabold text-xl md:text-2xl text-[color:var(--primary-dark)] uppercase tracking-wide">
        Application Submitted!
      </h3>
      <p className="text-xs text-muted-foreground mt-2 max-w-md mx-auto">
        Your application for a new EcoFuel gas connection has been securely received and is
        undergoing verification.
      </p>

      {/* Reference number card */}
      <div className="bg-[color:var(--cream)] border border-[#D8E2DA] rounded-xl px-5 py-4 mt-6 w-full max-w-sm flex flex-col items-center gap-1.5 shadow-inner">
        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
          Application Reference Number
        </span>
        <span className="font-display font-extrabold text-[#084E2A] text-lg select-all tracking-widest bg-white border border-[#D8E2DA]/70 px-4 py-1.5 rounded-lg font-mono">
          {refNo}
        </span>
      </div>

      <div className="border-t border-[#D8E2DA] mt-8 pt-6 w-full text-left space-y-4 max-w-md">
        <h4 className="font-display font-extrabold text-xs uppercase tracking-wider text-[color:var(--primary-dark)]">
          What Happens Next?
        </h4>
        <ul className="space-y-3">
          {[
            {
              t: "Document Verification",
              d: "Our team will review your ID, address, and residency documents within 2-3 business days.",
            },
            {
              t: "Technician Call",
              d: "A certified technician will call you to schedule a site safety inspection and cylinder installation date.",
            },
            {
              t: "Doorstep Delivery",
              d: "EcoFuel cylinders will be delivered, pressure-tested, and activated at your premises.",
            },
          ].map((item, i) => (
            <li key={i} className="flex gap-3 text-xs leading-relaxed text-muted-foreground">
              <span className="font-display font-extrabold text-[#0B6B37] bg-[#EEF8EE] w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px]">
                {i + 1}
              </span>
              <div>
                <strong className="text-[color:var(--primary-dark)] block">{item.t}</strong>
                {item.d}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-4 w-full max-w-md mt-8">
        <button
          onClick={onReset}
          className="flex-1 h-11 border border-dashed border-[#D8E2DA] hover:border-[color:var(--primary)] text-muted-foreground hover:text-foreground text-xs font-bold uppercase tracking-wider rounded-xl transition duration-200 cursor-pointer"
        >
          Apply Again
        </button>
        <Link
          to="/"
          className="flex-1 h-11 bg-[color:var(--primary-dark)] hover:bg-[color:var(--primary)] text-white text-xs font-bold uppercase tracking-wider rounded-xl flex items-center justify-center transition duration-200"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

function NewGasConnectionPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Redesigned form state
  const [formData, setFormData] = useState({
    fullName: "",
    mobileNumber: "",
    emailAddress: "",
    dob: "",
    gender: "",
    houseNumber: "",
    streetAddress: "",
    areaLocality: "",
    landmark: "",
    city: "",
    state: "",
    pinCode: "",
    connectionType: "",
    cylindersCount: "1",
    distributor: "",
    declarationConsent: false,
    declarationTerms: false,
    declarationPrivacy: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRefNo, setSubmittedRefNo] = useState<string | null>(null);

  // Uploaded files state
  const [idProof, setIdProof] = useState<UploadedFile | null>(null);
  const [addressProof, setAddressProof] = useState<UploadedFile | null>(null);
  const [photo, setPhoto] = useState<UploadedFile | null>(null);
  const [additionalDoc, setAdditionalDoc] = useState<UploadedFile | null>(null);

  const validateFile = (file: File): string | null => {
    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      return "Only PDF, JPG, and PNG files are allowed.";
    }
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return "File size must be under 5MB.";
    }
    return null;
  };

  const handleFileUpload = (
    file: File,
    setFileState: React.Dispatch<React.SetStateAction<UploadedFile | null>>,
    fieldKey: string,
  ) => {
    const error = validateFile(file);
    if (error) {
      setFileState({ file, preview: "", progress: 0, error });
      setErrors((prev) => ({ ...prev, [fieldKey]: error }));
      toast.error(error);
      return;
    }

    const preview = file.type.startsWith("image/") ? URL.createObjectURL(file) : "";
    setFileState({ file, preview, progress: 0, error: null });
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[fieldKey];
      return copy;
    });

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      setFileState((prev) => {
        if (!prev || prev.file !== file) {
          clearInterval(interval);
          return prev;
        }
        if (progress >= 100) {
          clearInterval(interval);
          return { ...prev, progress: 100 };
        }
        return { ...prev, progress };
      });
    }, 100);
  };

  const validateField = (name: string, value: string | boolean) => {
    let errorMsg = "";
    if (typeof value === "string") {
      const trimmed = value.trim();
      switch (name) {
        case "fullName":
          if (!trimmed) errorMsg = "Full Name is required.";
          else if (trimmed.length < 3) errorMsg = "Full Name must be at least 3 characters.";
          break;
        case "mobileNumber":
          if (!trimmed) errorMsg = "Mobile Number is required.";
          else if (!/^\d{10}$/.test(trimmed)) errorMsg = "Mobile Number must be exactly 10 digits.";
          break;
        case "dob":
          if (!trimmed) errorMsg = "Date of Birth is required.";
          break;
        case "gender":
          if (!trimmed) errorMsg = "Gender is required.";
          break;
        case "houseNumber":
          if (!trimmed) errorMsg = "House/Flat Number is required.";
          break;
        case "streetAddress":
          if (!trimmed) errorMsg = "Street Address is required.";
          break;
        case "areaLocality":
          if (!trimmed) errorMsg = "Area/Locality is required.";
          break;
        case "city":
          if (!trimmed) errorMsg = "City is required.";
          break;
        case "state":
          if (!trimmed) errorMsg = "State is required.";
          break;
        case "pinCode":
          if (!trimmed) errorMsg = "PIN Code is required.";
          else if (!/^\d{6}$/.test(trimmed)) errorMsg = "PIN Code must be exactly 6 digits.";
          break;
        case "connectionType":
          if (!trimmed) errorMsg = "Connection Type is required.";
          break;
        case "cylindersCount":
          if (!trimmed) errorMsg = "Number of cylinders is required.";
          break;
        case "distributor":
          if (!trimmed) errorMsg = "Preferred distributor is required.";
          break;
        case "emailAddress":
          if (trimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            errorMsg = "Please enter a valid email address.";
          }
          break;
        default:
          break;
      }
    } else {
      if (name.startsWith("declaration") && !value) {
        errorMsg = "This confirmation checkbox is required.";
      }
    }

    setErrors((prev) => {
      if (errorMsg) {
        return { ...prev, [name]: errorMsg };
      } else {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      }
    });

    return errorMsg;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type } = e.target;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

    if (name === "city") {
      setFormData((prev) => ({ ...prev, city: val as string, distributor: "" }));
      validateField("city", val);
      validateField("distributor", "");
    } else {
      setFormData((prev) => ({ ...prev, [name]: val }));
      validateField(name, val);
    }
  };

  const getCompletionPercentage = () => {
    let completed = 0;
    if (formData.fullName.trim().length >= 3) completed++;
    if (/^\d{10}$/.test(formData.mobileNumber)) completed++;
    if (formData.dob) completed++;
    if (formData.gender) completed++;
    if (formData.houseNumber.trim()) completed++;
    if (formData.streetAddress.trim()) completed++;
    if (formData.areaLocality.trim()) completed++;
    if (formData.city) completed++;
    if (formData.state) completed++;
    if (/^\d{6}$/.test(formData.pinCode)) completed++;
    if (formData.connectionType) completed++;
    if (formData.cylindersCount) completed++;
    if (formData.distributor) completed++;
    if (idProof && idProof.progress === 100 && !idProof.error) completed++;
    if (addressProof && addressProof.progress === 100 && !addressProof.error) completed++;
    if (photo && photo.progress === 100 && !photo.error) completed++;
    if (formData.declarationConsent) completed++;
    if (formData.declarationTerms) completed++;
    if (formData.declarationPrivacy) completed++;

    return Math.round((completed / 19) * 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateNewGasConnectionFormData(formData, {
      idProof,
      addressProof,
      photo,
    });

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please resolve validation errors in the form.");

      const firstErrorKey = Object.keys(validationErrors)[0];
      if (firstErrorKey) {
        const el = document.getElementsByName(firstErrorKey)[0];
        if (el) {
          el.focus();
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    const payload = {
      applicantName: formData.fullName.trim(),
      email: formData.emailAddress.trim(),
      phone: formData.mobileNumber.trim(),
      address: [formData.houseNumber, formData.streetAddress, formData.areaLocality, formData.landmark]
        .filter(Boolean)
        .join(", "),
      city: formData.city,
      state: formData.state,
      pincode: formData.pinCode,
      area: formData.areaLocality,
      customerType: formData.connectionType === "Residential" ? "DOMESTIC" : "COMMERCIAL",
      cylinderQuantity: formData.cylindersCount ? parseInt(formData.cylindersCount, 10) : 1,
      assignedSalesExecutive: formData.distributor || undefined,
      dob: formData.dob,
      gender: formData.gender,
    };

    try {
      const response = await websiteApi.submitConnection(payload);
      const appRef = response?.applicationNumber || generateReferenceId("NC", formData.city);
      setSubmittedRefNo(appRef);
      toast.success("Application submitted successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to submit application. Please try again later.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* =========================================================      {/* 1. HERO SECTION — Partner Model Layout */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
          <SafeImage
            src="/images/hero/gas.png"
            alt="New EcoFuel Gas Connection"
            className="w-full h-full object-cover object-center"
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
                <span>CLEAN ENERGY DELIVERED TO YOUR DOORSTEP</span>
              </div>

              {/* Headline */}
              <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[72px] mb-5">
                <span className="text-[#198A32] block">NEW GAS</span>
                <span className="text-[#0B4F2E] block">CONNECTION</span>
              </h1>

              {/* Description */}
              <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-8">
                Get a brand-new EcoFuel gas connection delivered and installed at your doorstep. Apply online with just a few clicks — no paperwork hassles, no long queues.
              </p>

              {/* Four Feature Items */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-8 border-b border-transparent">
                {[
                  { icon: <CheckCircle2 className="w-8 h-8 text-[#198A32]" />, title: "Quick Approval", desc: "Digital Verification" },
                  { icon: <ShieldCheck className="w-8 h-8 text-[#198A32]" />, title: "BIS & ISO", desc: "100% Certified Safety" },
                  { icon: <Truck className="w-8 h-8 text-[#198A32]" />, title: "Fast Setup", desc: "Doorstep Delivery" },
                  { icon: <Flame className="w-8 h-8 text-[#198A32]" />, title: "Clean Energy", desc: "Zero Smoke EcoFuel" },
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

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full">
                <a
                  href="#application-form"
                  className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px] shadow-sm"
                >
                  <Flame className="w-4 h-4 flex-shrink-0 fill-[#07552F]" />
                  <span>APPLY ONLINE NOW</span>
                </a>
              </div>
            </div>

            {/* Mobile/Tablet Image Layout */}
            <div className="lg:hidden w-full min-h-[280px] relative mt-2 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden mb-6">
              <SafeImage
                src="/images/hero/home-banner.webp"
                alt="New Gas Connection"
                className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
                fallbackHeight="min-h-[280px]"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      <div className="container-page mt-14">
        {/* ============================================================ */}
        {/* 2. INTRODUCTION                                              */}
        {/* ============================================================ */}
        <section className="grid md:grid-cols-2 gap-10 items-start">
          <div>
            <span className="eyebrow">About This Service</span>
            <h2 className="section-title mt-2">YOUR CLEAN ENERGY CONNECTION</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mt-4">
              Aazhyorin Cleantech makes it simple to get a new gas connection for your home,
              business, or industrial facility. Our EcoFuel is derived from recycled plastic waste —
              providing a clean, safe, and cost-effective alternative to traditional LPG.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mt-3">
              By applying online, you skip the paperwork queues and long waiting times. Submit your
              application digitally, upload your documents securely, and our team handles the rest —
              from verification to doorstep installation.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Clock, t: "Fast Processing", s: "3–5 day approval" },
              {
                icon: ShieldCheck,
                t: "100% Safe",
                s: "Certified installations",
              },
              {
                icon: IndianRupee,
                t: "Affordable",
                s: "Competitive pricing",
              },
              {
                icon: Headphones,
                t: "24/7 Support",
                s: "Always here to help",
              },
            ].map((b) => (
              <div
                key={b.t}
                className="rounded-xl border border-border bg-white p-5 text-center hover:shadow-md transition-shadow duration-300"
              >
                <div className="mx-auto h-10 w-10 rounded-full bg-[color:var(--sage)] grid place-items-center mb-3">
                  <b.icon className="h-5 w-5 text-[color:var(--primary)]" />
                </div>
                <h3 className="font-display font-bold text-xs uppercase tracking-wide text-[color:var(--primary-dark)]">
                  {b.t}
                </h3>
                <p className="text-[10px] text-muted-foreground mt-1">{b.s}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. ELIGIBILITY                                               */}
        {/* ============================================================ */}
        <section className="mt-20">
          <div className="text-center">
            <span className="eyebrow">Who Can Apply</span>
            <h2 className="section-title mt-2">ELIGIBILITY CRITERIA</h2>
          </div>
          <div className="mt-10 grid md:grid-cols-3 gap-6">
            {eligibility.map((e) => (
              <div
                key={e.title}
                className="rounded-2xl border border-border bg-white p-7 hover:shadow-lg transition-shadow duration-300"
              >
                <div className="h-12 w-12 rounded-full bg-[color:var(--sage)] grid place-items-center mb-4">
                  <e.icon className="h-6 w-6 text-[color:var(--primary)]" />
                </div>
                <h3 className="font-display font-extrabold text-sm uppercase tracking-wide text-[color:var(--primary-dark)]">
                  {e.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {e.points.map((p) => (
                    <li
                      key={p}
                      className="flex gap-2 text-xs text-muted-foreground leading-relaxed"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[color:var(--primary)] shrink-0 mt-0.5" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. REQUIRED DOCUMENTS                                        */}
        {/* ============================================================ */}
        <section className="mt-20">
          <div className="text-center">
            <span className="eyebrow">Be Prepared</span>
            <h2 className="section-title mt-2">REQUIRED DOCUMENTS</h2>
            <p className="text-sm text-muted-foreground mt-3 max-w-xl mx-auto">
              Keep the following documents ready before starting your application. All uploads are
              encrypted and handled securely.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-4">
            {requiredDocs.map((doc) => (
              <div
                key={doc.label}
                className="rounded-xl border border-border bg-[color:var(--sage)]/30 p-5 flex items-start gap-3 hover:shadow-md transition-shadow duration-300"
              >
                <div className="h-9 w-9 rounded-lg bg-white border border-border grid place-items-center shrink-0">
                  <doc.icon className="h-4.5 w-4.5 text-[color:var(--primary)]" />
                </div>
                <span className="text-xs font-semibold text-[color:var(--primary-dark)] leading-snug">
                  {doc.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 5. APPLICATION FORM                                          */}
        {/* ============================================================ */}
        <section id="application-form" className="mt-20 scroll-mt-28">
          <div className="text-center mb-10">
            <span className="eyebrow">Get Started</span>
            <h2 className="section-title mt-2">APPLICATION FORM</h2>
          </div>

          <div className="mt-10 grid lg:grid-cols-[1fr_300px] gap-8 items-start">
            {/* Left Column: Form Cards or Success screen */}
            <div className="space-y-6">
              {submittedRefNo ? (
                <SuccessScreen
                  refNo={submittedRefNo}
                  formData={formData}
                  onReset={() => {
                    setSubmittedRefNo(null);
                    setFormData({
                      fullName: "",
                      mobileNumber: "",
                      emailAddress: "",
                      dob: "",
                      gender: "",
                      houseNumber: "",
                      streetAddress: "",
                      areaLocality: "",
                      landmark: "",
                      city: "",
                      state: "",
                      pinCode: "",
                      connectionType: "",
                      cylindersCount: "1",
                      distributor: "",
                      declarationConsent: false,
                      declarationTerms: false,
                      declarationPrivacy: false,
                    });
                    setIdProof(null);
                    setAddressProof(null);
                    setPhoto(null);
                    setAdditionalDoc(null);
                    setErrors({});
                  }}
                />
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  {/* SECTION 1: PERSONAL INFORMATION */}
                  <div className="bg-white border border-[#D8E2DA] rounded-2xl p-6 md:p-8 shadow-sm transition-all duration-300 hover:shadow-md text-left">
                    <div className="flex items-center gap-3 border-b border-[#D8E2DA]/65 pb-4 mb-6">
                      <div className="h-8 w-8 rounded-full bg-[color:var(--sage)]/50 border border-[color:var(--primary)]/20 grid place-items-center font-display font-extrabold text-[color:var(--primary)] text-xs">
                        1
                      </div>
                      <h3 className="font-display font-extrabold text-sm uppercase tracking-wide text-[color:var(--primary-dark)]">
                        Personal Information
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FloatingInput
                        label="Full Name"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        error={errors.fullName}
                        required
                      />
                      <FloatingInput
                        label="Mobile Number"
                        name="mobileNumber"
                        value={formData.mobileNumber}
                        onChange={handleInputChange}
                        error={errors.mobileNumber}
                        type="tel"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <FloatingInput
                        label="Email Address"
                        name="emailAddress"
                        value={formData.emailAddress}
                        onChange={handleInputChange}
                        error={errors.emailAddress}
                        type="email"
                      />
                      <FloatingInput
                        label="Date of Birth"
                        name="dob"
                        value={formData.dob}
                        onChange={handleInputChange}
                        error={errors.dob}
                        type="date"
                        required
                      />
                      <FloatingSelect
                        label="Gender"
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        error={errors.gender}
                        opts={[
                          { value: "Male", label: "Male" },
                          { value: "Female", label: "Female" },
                          { value: "Other", label: "Other" },
                        ]}
                        required
                      />
                    </div>
                  </div>

                  {/* SECTION 2: ADDRESS DETAILS */}
                  <div className="bg-white border border-[#D8E2DA] rounded-2xl p-6 md:p-8 shadow-sm transition-all duration-300 hover:shadow-md text-left">
                    <div className="flex items-center gap-3 border-b border-[#D8E2DA]/65 pb-4 mb-6">
                      <div className="h-8 w-8 rounded-full bg-[color:var(--sage)]/50 border border-[color:var(--primary)]/20 grid place-items-center font-display font-extrabold text-[color:var(--primary)] text-xs">
                        2
                      </div>
                      <h3 className="font-display font-extrabold text-sm uppercase tracking-wide text-[color:var(--primary-dark)]">
                        Address Details
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FloatingInput
                        label="House/Flat Number"
                        name="houseNumber"
                        value={formData.houseNumber}
                        onChange={handleInputChange}
                        error={errors.houseNumber}
                        required
                      />
                      <FloatingInput
                        label="Street Address"
                        name="streetAddress"
                        value={formData.streetAddress}
                        onChange={handleInputChange}
                        error={errors.streetAddress}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <FloatingInput
                        label="Area/Locality"
                        name="areaLocality"
                        value={formData.areaLocality}
                        onChange={handleInputChange}
                        error={errors.areaLocality}
                        required
                      />
                      <FloatingInput
                        label="Landmark (Optional)"
                        name="landmark"
                        value={formData.landmark}
                        onChange={handleInputChange}
                        error={errors.landmark}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <FloatingSelect
                        label="City"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        error={errors.city}
                        opts={[
                          { value: "Coimbatore", label: "Coimbatore" },
                          { value: "Chennai", label: "Chennai" },
                          { value: "Bangalore", label: "Bangalore" },
                          { value: "Kochi", label: "Kochi" },
                          { value: "Hyderabad", label: "Hyderabad" },
                          { value: "Mumbai", label: "Mumbai" },
                        ]}
                        required
                      />
                      <FloatingSelect
                        label="State"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        error={errors.state}
                        opts={[
                          { value: "Tamil Nadu", label: "Tamil Nadu" },
                          { value: "Karnataka", label: "Karnataka" },
                          { value: "Kerala", label: "Kerala" },
                          { value: "Telangana", label: "Telangana" },
                          { value: "Maharashtra", label: "Maharashtra" },
                        ]}
                        required
                      />
                      <FloatingInput
                        label="PIN Code"
                        name="pinCode"
                        value={formData.pinCode}
                        onChange={handleInputChange}
                        error={errors.pinCode}
                        type="text"
                        maxLength={6}
                        required
                      />
                    </div>
                  </div>

                  {/* SECTION 3: CONNECTION DETAILS */}
                  <div className="bg-white border border-[#D8E2DA] rounded-2xl p-6 md:p-8 shadow-sm transition-all duration-300 hover:shadow-md text-left">
                    <div className="flex items-center gap-3 border-b border-[#D8E2DA]/65 pb-4 mb-6">
                      <div className="h-8 w-8 rounded-full bg-[color:var(--sage)]/50 border border-[color:var(--primary)]/20 grid place-items-center font-display font-extrabold text-[color:var(--primary)] text-xs">
                        3
                      </div>
                      <h3 className="font-display font-extrabold text-sm uppercase tracking-wide text-[color:var(--primary-dark)]">
                        Connection Details
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FloatingSelect
                        label="Connection Type"
                        name="connectionType"
                        value={formData.connectionType}
                        onChange={handleInputChange}
                        error={errors.connectionType}
                        opts={[
                          { value: "Residential", label: "Residential" },
                          { value: "Commercial", label: "Commercial" },
                        ]}
                        required
                      />
                      <FloatingSelect
                        label="Number of Cylinders"
                        name="cylindersCount"
                        value={formData.cylindersCount}
                        onChange={handleInputChange}
                        error={errors.cylindersCount}
                        opts={[
                          { value: "1", label: "1 Cylinder" },
                          { value: "2", label: "2 Cylinders" },
                        ]}
                        required
                      />
                      <FloatingSelect
                        label="Preferred Distributor"
                        name="distributor"
                        value={formData.distributor}
                        onChange={handleInputChange}
                        error={errors.distributor}
                        disabled={!formData.city}
                        opts={
                          formData.city
                            ? (distributorsByCity[formData.city] || []).map((d) => ({
                                value: d,
                                label: d,
                              }))
                            : []
                        }
                        required
                      />
                    </div>
                  </div>

                  {/* SECTION 4: DOCUMENT UPLOAD */}
                  <div className="bg-white border border-[#D8E2DA] rounded-2xl p-6 md:p-8 shadow-sm transition-all duration-300 hover:shadow-md text-left">
                    <div className="flex items-center gap-3 border-b border-[#D8E2DA]/65 pb-4 mb-6">
                      <div className="h-8 w-8 rounded-full bg-[color:var(--sage)]/50 border border-[color:var(--primary)]/20 grid place-items-center font-display font-extrabold text-[color:var(--primary)] text-xs">
                        4
                      </div>
                      <h3 className="font-display font-extrabold text-sm uppercase tracking-wide text-[color:var(--primary-dark)]">
                        Document Upload
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <DragAndDropZone
                        label="Identity Proof"
                        fileState={idProof}
                        setFileState={(file) => handleFileUpload(file, setIdProof, "idProof")}
                        onClear={() => {
                          setIdProof(null);
                          setErrors((prev) => ({
                            ...prev,
                            idProof: "Identity Proof document is required.",
                          }));
                        }}
                        required
                      />
                      <DragAndDropZone
                        label="Address Proof"
                        fileState={addressProof}
                        setFileState={(file) =>
                          handleFileUpload(file, setAddressProof, "addressProof")
                        }
                        onClear={() => {
                          setAddressProof(null);
                          setErrors((prev) => ({
                            ...prev,
                            addressProof: "Address Proof document is required.",
                          }));
                        }}
                        required
                      />
                      <DragAndDropZone
                        label="Passport Size Photograph"
                        fileState={photo}
                        setFileState={(file) => handleFileUpload(file, setPhoto, "photo")}
                        onClear={() => {
                          setPhoto(null);
                          setErrors((prev) => ({
                            ...prev,
                            photo: "Passport Size Photograph is required.",
                          }));
                        }}
                        required
                      />
                      <DragAndDropZone
                        label="Additional Documents (Optional)"
                        fileState={additionalDoc}
                        setFileState={(file) =>
                          handleFileUpload(file, setAdditionalDoc, "additionalDoc")
                        }
                        onClear={() => setAdditionalDoc(null)}
                      />
                    </div>
                    {(errors.idProof || errors.addressProof || errors.photo) && (
                      <div className="mt-4 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <span className="block font-bold">
                            Please upload all required documents:
                          </span>
                          <ul className="list-disc pl-4 mt-1 space-y-0.5 font-medium">
                            {errors.idProof && <li>{errors.idProof}</li>}
                            {errors.addressProof && <li>{errors.addressProof}</li>}
                            {errors.photo && <li>{errors.photo}</li>}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SECTION 5: DECLARATION */}
                  <div className="bg-white border border-[#D8E2DA] rounded-2xl p-6 md:p-8 shadow-sm transition-all duration-300 hover:shadow-md text-left">
                    <div className="flex items-center gap-3 border-b border-[#D8E2DA]/65 pb-4 mb-6">
                      <div className="h-8 w-8 rounded-full bg-[color:var(--sage)]/50 border border-[color:var(--primary)]/20 grid place-items-center font-display font-extrabold text-[color:var(--primary)] text-xs">
                        5
                      </div>
                      <h3 className="font-display font-extrabold text-sm uppercase tracking-wide text-[color:var(--primary-dark)]">
                        Declaration & Consent
                      </h3>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-[color:var(--sage)]/15 border border-[#D8E2DA] rounded-xl text-xs text-[#222222]/80 leading-relaxed font-medium">
                        <p className="font-bold text-[color:var(--primary-dark)] mb-1">
                          Declaration Statement:
                        </p>
                        I hereby declare that the information provided in this application form is
                        true, correct, and complete to the best of my knowledge. I understand that
                        any false statements or misrepresentations may lead to the rejection of my
                        application or cancellation of the gas connection.
                      </div>

                      <div className="space-y-3.5 pt-2">
                        <label className="flex items-start gap-2.5 text-xs text-muted-foreground select-none cursor-pointer">
                          <input
                            type="checkbox"
                            name="declarationConsent"
                            checked={formData.declarationConsent}
                            onChange={handleInputChange}
                            className="mt-0.5 h-4.5 w-4.5 rounded border-gray-300 text-[color:var(--primary)] focus:ring-[color:var(--primary)] shrink-0 cursor-pointer"
                          />
                          <span className="font-semibold text-foreground">
                            I confirm and accept the declaration statement above.{" "}
                            <span className="text-red-500">*</span>
                          </span>
                        </label>
                        {errors.declarationConsent && (
                          <span className="block text-[10px] font-bold text-red-500 -mt-2.5 pl-7">
                            {errors.declarationConsent}
                          </span>
                        )}

                        <label className="flex items-start gap-2.5 text-xs text-muted-foreground select-none cursor-pointer">
                          <input
                            type="checkbox"
                            name="declarationTerms"
                            checked={formData.declarationTerms}
                            onChange={handleInputChange}
                            className="mt-0.5 h-4.5 w-4.5 rounded border-gray-300 text-[color:var(--primary)] focus:ring-[color:var(--primary)] shrink-0 cursor-pointer"
                          />
                          <span className="font-semibold text-muted-foreground">
                            I agree to the{" "}
                            <Link
                              to="/terms-and-conditions"
                              className="text-[color:var(--primary)] underline font-bold"
                            >
                              Terms & Conditions
                            </Link>{" "}
                            governing this service. <span className="text-red-500">*</span>
                          </span>
                        </label>
                        {errors.declarationTerms && (
                          <span className="block text-[10px] font-bold text-red-500 -mt-2.5 pl-7">
                            {errors.declarationTerms}
                          </span>
                        )}

                        <label className="flex items-start gap-2.5 text-xs text-muted-foreground select-none cursor-pointer">
                          <input
                            type="checkbox"
                            name="declarationPrivacy"
                            checked={formData.declarationPrivacy}
                            onChange={handleInputChange}
                            className="mt-0.5 h-4.5 w-4.5 rounded border-gray-300 text-[color:var(--primary)] focus:ring-[color:var(--primary)] shrink-0 cursor-pointer"
                          />
                          <span className="font-semibold text-muted-foreground">
                            I agree to the{" "}
                            <Link
                              to="/privacy-policy"
                              className="text-[color:var(--primary)] underline font-bold"
                            >
                              Privacy Policy
                            </Link>{" "}
                            regarding my personal data. <span className="text-red-500">*</span>
                          </span>
                        </label>
                        {errors.declarationPrivacy && (
                          <span className="block text-[10px] font-bold text-red-500 -mt-2.5 pl-7">
                            {errors.declarationPrivacy}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-14 rounded-2xl bg-[#FFC629] text-[#123D27] font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#ffd14d] active:scale-[0.98] transition-all shadow-md hover:shadow-lg duration-200 mt-6 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                  >
                    {isSubmitting ? (
                      <div className="h-5 w-5 rounded-full border-2 border-[#123D27] border-t-transparent animate-spin" />
                    ) : (
                      <>
                        <Flame className="w-5 h-5 flex-shrink-0" />
                        <span>Apply for New Connection</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Right Column: Sticky Progress Panel (only visible if not submitted) */}
            {!submittedRefNo && (
              <aside className="lg:sticky lg:top-28 space-y-6 order-first lg:order-last">
                <div className="bg-white border border-[#D8E2DA] rounded-2xl p-6 shadow-sm text-left">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-display font-extrabold text-xs uppercase tracking-wider text-[color:var(--primary-dark)]">
                      Application Progress
                    </h4>
                    <span className="text-xs font-bold text-[color:var(--primary)]">
                      {getCompletionPercentage()}% Completed
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mb-6">
                    <div
                      className="bg-[color:var(--primary)] h-full rounded-full transition-all duration-500"
                      style={{ width: `${getCompletionPercentage()}%` }}
                    />
                  </div>

                  <div className="space-y-4">
                    {[
                      {
                        label: "Personal Information",
                        num: 1,
                        completed:
                          formData.fullName.trim().length >= 3 &&
                          /^\d{10}$/.test(formData.mobileNumber) &&
                          !!formData.dob &&
                          !!formData.gender,
                      },
                      {
                        label: "Address Details",
                        num: 2,
                        completed:
                          !!formData.houseNumber &&
                          !!formData.streetAddress &&
                          !!formData.areaLocality &&
                          !!formData.city &&
                          !!formData.state &&
                          /^\d{6}$/.test(formData.pinCode),
                      },
                      {
                        label: "Connection Details",
                        num: 3,
                        completed:
                          !!formData.connectionType &&
                          !!formData.cylindersCount &&
                          !!formData.distributor,
                      },
                      {
                        label: "Document Upload",
                        num: 4,
                        completed:
                          !!idProof &&
                          idProof.progress === 100 &&
                          !idProof.error &&
                          !!addressProof &&
                          addressProof.progress === 100 &&
                          !addressProof.error &&
                          !!photo &&
                          photo.progress === 100 &&
                          !photo.error,
                      },
                      {
                        label: "Declaration",
                        num: 5,
                        completed:
                          formData.declarationConsent &&
                          formData.declarationTerms &&
                          formData.declarationPrivacy,
                      },
                    ].map((step) => (
                      <div key={step.num} className="flex items-center gap-3.5">
                        <div
                          className={`h-6 w-6 rounded-full border grid place-items-center text-[10px] font-bold shrink-0 transition-all duration-300
                            ${
                              step.completed
                                ? "bg-[#0B6B37] border-[#0B6B37] text-white"
                                : "bg-white border-muted-foreground/30 text-muted-foreground"
                            }
                          `}
                        >
                          {step.completed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                          ) : (
                            step.num
                          )}
                        </div>
                        <span
                          className={`text-xs font-semibold uppercase tracking-wider transition-colors duration-300
                            ${step.completed ? "text-[color:var(--primary-dark)] font-extrabold" : "text-muted-foreground/80"}
                          `}
                        >
                          {step.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-[#D8E2DA] mt-6 pt-5 space-y-3">
                    <div className="flex gap-2.5 items-start text-[10px] text-muted-foreground leading-relaxed">
                      <ShieldCheck className="w-4.5 h-4.5 text-[color:var(--primary)] shrink-0" />
                      <span>Secure 256-bit SSL encrypted transfers.</span>
                    </div>
                    <div className="flex gap-2.5 items-start text-[10px] text-muted-foreground leading-relaxed">
                      <Clock className="w-4.5 h-4.5 text-[color:var(--primary)] shrink-0" />
                      <span>Verified in 3–5 business days.</span>
                    </div>
                  </div>
                </div>
              </aside>
            )}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 6. HOW IT WORKS                                              */}
        {/* ============================================================ */}
        <section className="mt-20">
          <div className="text-center">
            <span className="eyebrow">Process</span>
            <h2 className="section-title mt-2">HOW IT WORKS</h2>
          </div>
          <div className="mt-10 rounded-2xl bg-[color:var(--sage)] p-8 grid grid-cols-2 md:grid-cols-5 gap-6">
            {howItWorks.map((s) => (
              <div key={s.n} className="text-center relative">
                <div className="mx-auto h-14 w-14 rounded-full bg-white border-2 border-[color:var(--primary)] grid place-items-center">
                  <s.icon className="h-6 w-6 text-[color:var(--primary)]" />
                </div>
                <div className="mt-3 font-display font-bold text-sm text-[color:var(--primary-dark)]">
                  Step {s.n}
                </div>
                <div className="font-display font-extrabold text-xs uppercase tracking-wide text-[#084E2A] mt-1">
                  {s.t}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 7. WHY CHOOSE US                                             */}
        {/* ============================================================ */}
        <section className="mt-20">
          <div className="text-center">
            <span className="eyebrow">Our Promise</span>
            <h2 className="section-title mt-2">WHY CHOOSE US</h2>
          </div>
          <div className="mt-10 grid grid-cols-2 md:grid-cols-5 gap-5">
            {whyChooseUs.map((w) => (
              <div
                key={w.t}
                className="rounded-2xl border border-border bg-white p-6 text-center hover:shadow-lg transition-shadow duration-300"
              >
                <div className="mx-auto h-12 w-12 rounded-full bg-[color:var(--sage)] grid place-items-center mb-3">
                  <w.icon className="h-5.5 w-5.5 text-[color:var(--primary)]" />
                </div>
                <h3 className="font-display font-extrabold text-xs uppercase tracking-wide text-[color:var(--primary-dark)]">
                  {w.t}
                </h3>
                <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">{w.s}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 8. FAQs                                                      */}
        {/* ============================================================ */}
        <section className="mt-20 max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="eyebrow">Answers</span>
            <h2 className="section-title mt-2">FREQUENTLY ASKED QUESTIONS</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="border border-border bg-white rounded-xl overflow-hidden transition-all shadow-sm"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full py-4 px-6 flex items-center justify-between text-left font-display font-bold text-xs md:text-sm uppercase tracking-wide text-[#084E2A] hover:bg-slate-50 transition-colors"
                >
                  <span>{faq.q}</span>
                  {activeFaq === idx ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 pt-1 text-xs md:text-sm text-muted-foreground leading-relaxed font-sans border-t border-border/40">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 9. CTA BANNER                                                */}
        {/* ============================================================ */}
        <section className="mt-20 rounded-2xl bg-[color:var(--primary-dark)] text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-5 mix-blend-overlay"
            style={{
              backgroundImage: `url(/images/hero/home-banner.webp)`,
            }}
          />
          <div className="z-10 text-left">
            <h3 className="font-display font-extrabold text-white text-lg md:text-2xl uppercase tracking-wide">
              Apply for Your New Gas Connection Today
            </h3>
            <p className="text-white/70 text-xs md:text-sm mt-2 max-w-xl">
              Join thousands of households already using clean, affordable EcoFuel energy. Get
              started in under 5 minutes.
            </p>
          </div>
          <div className="z-10 shrink-0 flex flex-wrap gap-3">
            <a
              href="#application-form"
              className="btn-primary btn-primary-hover bg-[#FFC629] text-[#123D27] flex items-center gap-2"
            >
              <Flame className="h-4.5 w-4.5" />
              Apply Now
            </a>
            <Link
              to="/contact"
              className="btn-outline btn-outline-hover border-white/40 text-white hover:bg-white hover:text-[color:var(--primary-dark)] flex items-center gap-2"
            >
              <Headphones className="h-4 w-4" />
              Contact Us
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
