'use client';
import Link from 'next/link';
import { Instagram, Facebook, MapPin, Phone, Mail, Clock, ArrowUp } from 'lucide-react';

export default function Footer() {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="bg-dark-100 border-t border-dark-border">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <Link href="/" className="flex flex-col mb-6">
              <span className="font-display text-3xl font-bold tracking-wider text-cream">AURUM</span>
              <span className="font-sans text-[9px] tracking-[0.5em] uppercase text-gold">RESTAURANT</span>
            </Link>
            <p className="font-sans text-xs text-cream/50 leading-relaxed mb-6">
              A culinary journey of taste, passion & elegance. Experience the art of fine dining like never before.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" aria-label="Instagram" className="w-9 h-9 border border-dark-border flex items-center justify-center text-cream/40 hover:text-gold hover:border-gold/40 transition-all">
                <Instagram size={16} />
              </a>
              <a href="#" aria-label="Facebook" className="w-9 h-9 border border-dark-border flex items-center justify-center text-cream/40 hover:text-gold hover:border-gold/40 transition-all">
                <Facebook size={16} />
              </a>
              <a href="#" aria-label="WhatsApp" className="w-9 h-9 border border-dark-border flex items-center justify-center text-cream/40 hover:text-gold hover:border-gold/40 transition-all">
                <Phone size={16} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="section-label mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {[['Home', '/'], ['About Us', '/about'], ['Our Menu', '/menu'], ['Gallery', '/gallery'], ['Reservation', '/reservation'], ['Contact', '/contact']].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="font-sans text-xs text-cream/50 hover:text-gold transition-colors flex items-center gap-2">
                    <span className="w-3 h-px bg-gold/40" />{label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="section-label mb-6">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={14} className="text-gold mt-0.5 shrink-0" />
                <span className="font-sans text-xs text-cream/50 leading-relaxed">123 Gourmet Street,<br />Foodie City, India</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={14} className="text-gold shrink-0" />
                <a href="tel:+919876543210" className="font-sans text-xs text-cream/50 hover:text-gold transition-colors">+91 98765 43210</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={14} className="text-gold shrink-0" />
                <a href="mailto:info@aurum.com" className="font-sans text-xs text-cream/50 hover:text-gold transition-colors">info@aurum.com</a>
              </li>
              <li className="flex items-start gap-3">
                <Clock size={14} className="text-gold mt-0.5 shrink-0" />
                <span className="font-sans text-xs text-cream/50 leading-relaxed">Mon – Sun<br />11:00 AM – 11:00 PM</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="section-label mb-6">Newsletter</h4>
            <p className="font-sans text-xs text-cream/50 leading-relaxed mb-4">
              Subscribe for exclusive offers, new menu launches and dining events.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-3">
              <input
                type="email"
                placeholder="Your email address"
                className="input-dark text-xs py-3"
              />
              <button type="submit" className="btn-gold text-xs py-3 justify-center">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-dark-border mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-sans text-xs text-cream/30">
            © {new Date().getFullYear()} Aurum Restaurant. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="font-sans text-xs text-cream/30 hover:text-gold transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="font-sans text-xs text-cream/30 hover:text-gold transition-colors">Terms & Conditions</Link>
          </div>
          <button
            onClick={scrollTop}
            className="w-9 h-9 border border-dark-border hover:border-gold/40 flex items-center justify-center text-cream/40 hover:text-gold transition-all"
            aria-label="Back to top"
          >
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
