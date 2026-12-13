import { Wrench, Phone, Mail, MapPin, Facebook, Twitter, Instagram } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-foreground text-primary-foreground mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                <Wrench className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl">
                Vehi<span className="text-primary">Serve</span>
              </span>
            </div>
            <p className="text-sm text-primary-foreground/60 leading-relaxed">
              Your trusted vehicle service partner. We pick up, service, and deliver your vehicle right at your doorstep.
            </p>
            <div className="flex gap-3 mt-4">
              {[Facebook, Twitter, Instagram].map((Icon, i) => (
                <button key={i} className="w-9 h-9 rounded-full bg-foreground/10 hover:bg-primary/20 flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-wider text-primary-foreground/40 mb-4">Services</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              {["Car Service", "Bike Service", "Oil Change", "Tyre Replacement", "Brake Service", "AC Service"].map((s) => (
                <li key={s} className="hover:text-primary cursor-pointer transition-colors">{s}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-wider text-primary-foreground/40 mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              {[
                { label: "Home", href: "/home" },
                { label: "Book Service", href: "/book-slot" },
                { label: "My Bookings", href: "/my-bookings" },
                { label: "About Us", href: "/about" },
                { label: "Contact", href: "/contact" },
              ].map((l) => (
                <li key={l.href}>
                  <Link to={l.href} className="hover:text-primary transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-wider text-primary-foreground/40 mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm text-primary-foreground/70">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                89 Auto Nagar Road, Pimpri, Pune – 411018
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                +91 8446168162
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                sahiljadhav9304@gmail.com
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-primary-foreground/40">
          <span>© 2026 VehiServe. All rights reserved.</span>
          <div className="flex gap-4">
            <span className="hover:text-primary-foreground/70 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-primary-foreground/70 cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
