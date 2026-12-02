import { Facebook, Instagram, Linkedin, Youtube, Mail, Phone, Leaf } from "lucide-react";

export function TopBar() {
  return (
    <div className="bg-[color:var(--topbar)] text-white text-xs">
      <div className="w-full px-4 md:px-8 lg:px-12 mx-auto max-w-[1680px] flex flex-wrap items-center justify-between gap-2 py-2.5">
        <div className="flex items-center gap-2 opacity-90">
          <Leaf className="h-3.5 w-3.5" />
          <span>Collect Plastic Today, Power a Cleaner Tomorrow</span>
        </div>
        <div className="flex items-center gap-5">
          <a
            href="tel:+919876543210"
            className="flex items-center gap-1.5 hover:text-[color:var(--accent)]"
          >
            <Phone className="h-3.5 w-3.5" /> +91 98765 43210
          </a>
          <a
            href="mailto:info@aazhyorin.com"
            className="hidden sm:flex items-center gap-1.5 hover:text-[color:var(--accent)]"
          >
            <Mail className="h-3.5 w-3.5" /> info@aazhyorin.com
          </a>
          <div className="hidden md:flex items-center gap-3">
            <span className="opacity-80">Follow Us:</span>
            <a href="#" aria-label="Facebook">
              <Facebook className="h-3.5 w-3.5 hover:text-[color:var(--accent)]" />
            </a>
            <a href="#" aria-label="Instagram">
              <Instagram className="h-3.5 w-3.5 hover:text-[color:var(--accent)]" />
            </a>
            <a href="#" aria-label="LinkedIn">
              <Linkedin className="h-3.5 w-3.5 hover:text-[color:var(--accent)]" />
            </a>
            <a href="#" aria-label="YouTube">
              <Youtube className="h-3.5 w-3.5 hover:text-[color:var(--accent)]" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
