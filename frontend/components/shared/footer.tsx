import { Globe2 } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-motor-green-dark text-white">
      <div className="motor-section grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-5">
        {/* BRAND */}
        <div className="lg:col-span-2">
          <img
            src="/motorpart-approved-logo.png"
            alt="Motorpart"
            className="h-14 w-auto object-contain object-left brightness-0 invert"
          />

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            Motorpart is a licensed product of Multisims Technologies Ltd.
            Connecting buyers and trusted auto-parts vendors across Nigeria.
          </p>

          <div className="mt-5 flex gap-3 text-sm text-white/80">
            <Globe2 className="h-5 w-5" />
            <span>Nationwide Delivery in Nigeria</span>
          </div>
        </div>

        {/* QUICK LINKS */}
        <FooterCol
          title="Quick Links"
          links={[
            { name: "Home", href: "/" },
            { name: "Products", href: "/products/all" },
            { name: "Markets", href: "/markets" },
            { name: "Vendors", href: "/vendors" },
            { name: "About Us", href: "/about" },
          ]}
        />

        {/* CUSTOMER SUPPORT */}
        <FooterCol
          title="Customer Support"
          links={[
            { name: "Contact Us", href: "/#contact" },
            { name: "Help Center", href: "/coming-soon" },
            { name: "FAQ", href: "/faq" },
            { name: "Track Order", href: "/coming-soon" },
            { name: "Return & Refund", href: "/coming-soon" },
          ]}
        />

        {/* COMPANY */}
        <FooterCol
          title="Company"
          links={[
            { name: "Terms of Service", href: "/terms" },
            { name: "Privacy Policy", href: "/coming-soon" },
            { name: "Buyer Protection", href: "/coming-soon" },
            { name: "Become a Vendor", href: "/signup" },
          ]}
        />
      </div>

      {/* COPYRIGHT */}
      <div className="border-t border-white/10">
        <div className="motor-section flex flex-col justify-between gap-3 py-5 text-xs text-white/60 md:flex-row">
          <span>
            © {new Date().getFullYear()} Motorpart. All rights reserved.
          </span>

          <span>Nigeria's Auto Parts Marketplace</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { name: string; href: string }[];
}) {
  return (
    <div>
      <h3 className="font-bold text-white">{title}</h3>

      <ul className="mt-4 space-y-2 text-sm text-white/70">
        {links.map((link) => (
          <li key={link.name}>
            <Link
              href={link.href}
              className="transition-colors hover:text-white"
            >
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}