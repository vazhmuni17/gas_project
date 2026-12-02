import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { websiteApi } from "@/lib/api";
import { validateContactFormData } from "@/lib/form-validation";
import { ArrowRight } from "lucide-react";
import { SafeImage } from "@/components/site/SafeImage";

export const Route = createFileRoute("/support-complaint")({
  head: () => ({
    meta: [
      { title: "Support & Complaints — Aazhyorin Cleantech" },
      {
        name: "description",
        content: "Report an issue or raise a complaint — our support team will respond within 24 hours.",
      },
    ],
  }),
  component: SupportComplaintPage,
});

function SupportComplaintPage() {
  const [fullName, setFullName] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sendCopy, setSendCopy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateContactFormData({
      fullName,
      emailAddress,
      mobileNumber,
      subject,
      message,
      agreeTerms: true,
    });

    if (validationError) {
      toast.error(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await websiteApi.submitSupportTicket({
        customerName: fullName,
        email: emailAddress,
        phone: mobileNumber,
        subject: `Complaint: ${subject || "General Complaint"}`,
        description: message,
        category: "COMPLAINT",
        priority: "HIGH",
        status: "OPEN",
      });
      toast.success("Complaint submitted. Our support team will contact you shortly.");
      setFullName("");
      setEmailAddress("");
      setMobileNumber("");
      setSubject("");
      setMessage("");

      // persist mock complaint locally so it appears in My Bookings when backend is mocked
      try {
        const stored = JSON.parse(localStorage.getItem('mockComplaints') || '[]');
        const item = {
          id: `CMP-${Date.now()}`,
          subject: subject || 'Complaint',
          message,
          email: emailAddress,
          phone: mobileNumber,
          status: 'Open',
          createdAt: new Date().toISOString(),
        };
        stored.unshift(item);
        localStorage.setItem('mockComplaints', JSON.stringify(stored.slice(0, 50)));
      } catch (e) {
        // ignore storage errors
      }

      // Also append into admin mock DB so admin console sees it
      try {
        const adminKey = 'aaz_db_support_tickets';
        const adminRaw = localStorage.getItem(adminKey);
        const adminArr = adminRaw ? JSON.parse(adminRaw) : [];
        const adminTicket = {
          id: `TKT-${Date.now()}`,
          customerId: 'MOCK-CUST',
          customerName: fullName || 'Guest',
          customerPhone: mobileNumber || emailAddress || 'N/A',
          email: emailAddress || '',
          category: 'Complaint',
          title: subject || 'Complaint',
          description: message,
          priority: 'Medium',
          status: 'Open',
          slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          createdTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          timeline: [],
        };
        adminArr.unshift(adminTicket);
        localStorage.setItem(adminKey, JSON.stringify(adminArr.slice(0, 200)));
      } catch (e) {
        // ignore
      }

      // Optionally open a mail client to notify support and cc the user
      if (sendCopy) {
        const supportTo = 'support@aazhyorin.com';
        const cc = emailAddress ? `&cc=${encodeURIComponent(emailAddress)}` : '';
        const mailto = `mailto:${supportTo}?subject=${encodeURIComponent(`Complaint: ${subject || 'Complaint'}`)}${cc}&body=${encodeURIComponent(
          `Complaint from: ${fullName || 'N/A'}%0AEmail: ${emailAddress || 'N/A'}%0APhone: ${mobileNumber || 'N/A'}%0A%0A${message}`,
        )}`;
        window.open(mailto, '_blank');
      }
    } catch (err: any) {
      // fallback: open mail client
      try {
        const mailto = `mailto:support@aazhyorin.com?subject=${encodeURIComponent(
          `Complaint: ${subject || "General Complaint"}`,
        )}&body=${encodeURIComponent(`Name: ${fullName}%0APhone: ${mobileNumber}%0A%0A${message}`)}`;
        window.location.href = mailto;
        toast.info("Unable to submit to server, opening your mail client instead.");
      } catch (e) {
        toast.error(err?.message || "Failed to submit complaint. Please try again later.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const ic =
    "w-full h-11 rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[color:var(--primary)]/30";

  return (
    <div className="container-page mt-10 mb-20">
      <div className="grid md:grid-cols-2 gap-8 items-start">
        <form onSubmit={handleSubmit} className="rounded-2xl bg-white border border-border p-7">
          <h2 className="font-display font-extrabold text-[color:var(--primary-dark)] text-xl border-b-2 border-[color:var(--primary)] inline-block pb-1">
            SUPPORT & COMPLAINTS
          </h2>

          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <label className="block text-xs font-semibold text-[color:var(--primary-dark)]">
              Full Name <span className="text-destructive">*</span>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={ic} placeholder="Your full name" />
            </label>

            <label className="block text-xs font-semibold text-[color:var(--primary-dark)]">
              Email Address
              <input type="email" value={emailAddress} onChange={(e) => setEmailAddress(e.target.value)} className={ic} placeholder="Your email (optional)" />
            </label>

            <label className="block text-xs font-semibold text-[color:var(--primary-dark)]">
              Mobile Number
              <input type="tel" inputMode="numeric" maxLength={10} value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))} className={ic} placeholder="Your phone (optional)" />
            </label>
          </div>

          <label className="block text-xs font-semibold text-[color:var(--primary-dark)] mt-4">
            Subject <span className="text-destructive">*</span>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} className={ic} placeholder="Short subject" />
          </label>

          <label className="block text-xs font-semibold text-[color:var(--primary-dark)] mt-4">
            Message <span className="text-destructive">*</span>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} className={`${ic} h-40`} placeholder="Describe the issue or complaint in detail" />
          </label>

          <label className="flex items-center gap-2 mt-4 text-sm">
            <input type="checkbox" checked={sendCopy} onChange={(e) => setSendCopy(e.target.checked)} /> Send me a copy of this complaint to my email
          </label>

          <div className="mt-4 text-xs text-muted-foreground">You can also attach screenshots via email if needed after submission.</div>

          <button type="submit" disabled={submitting} className="btn-primary btn-primary-hover mt-5 ml-auto flex items-center gap-2">
            {submitting ? "Sending..." : "Submit Complaint"} <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <aside className="rounded-2xl bg-[color:var(--cream)] border border-border p-7">
          <h3 className="font-display font-extrabold text-[color:var(--primary-dark)] text-lg border-b-2 border-[color:var(--primary)] inline-block pb-1">Need immediate help?</h3>
          <p className="mt-4 text-sm">If this is an emergency or safety issue, please call our support line:</p>
          <div className="mt-4 text-lg font-bold text-[color:var(--primary)]">+91 98765 43210</div>
          <div className="mt-3 text-sm">Email: info@aazhyorin.com</div>

          <div className="mt-6">
            <SafeImage src="/images/support/support-illustration.webp" alt="support" className="w-full h-48 object-contain" fallbackHeight="h-48" />
          </div>
        </aside>
      </div>
    </div>
  );
}
