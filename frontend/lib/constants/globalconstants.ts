import {
  CheckSquare,
  BarChart3,
  LogOut,
  Menu,
  X,
  ShieldAlert,
  Building2,
  MessageSquare,
  PersonStanding,
  Settings,
  Settings2Icon,
  Package,
  Store,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';

export const slides = [
  {
    image: "/bgimage.jpg",
    title: "Genuine & Used Spare Parts",
    desc: "Coal Camp, Japanese Lane, Mercedes — Thousands of quality auto parts from trusted vendors.",
    buttonText: "Start Searching",
    route: "/products/all"
  },
  {
    image: "/electrical.jpg",
    title: "Shop by Lane & Market",
    desc: "Explore organized lanes: Japanese, Mercedes, Peugeot, Truck & more. Real market structure, digital ease.",
    buttonText: "Find Items",
    route: "/products/all"
  },
  {
    image: "/brakes.jpg",
    title: "Become a Vendor Today",
    desc: "Register your shop, list products in minutes. Join Nigeria's fastest growing virtual parts market.",
    buttonText: "Create Free Account",
    route: "/signup"
  }
];


// ==========================================
// TESTIMONY CONSTANTS
// ==========================================

export const DUMMY_TESTIMONIALS = [
  {
    id: 1,
    name: "Samuel Obinna.",
    role: "Auto Shop Owner",
    image: "https://i.pravatar.cc/150?img=11",
    text: "Moving my parts inventory here completely transformed my business. The vendor dashboard is intuitive and I've doubled my monthly sales by reaching buyers across the state.",
    rating: 5,
  },
  {
    id: 2,
    name: "Engr Ibrahim M.",
    role: "Independent Mechanic",
    image: "https://i.pravatar.cc/150?img=53",
    text: "Finding specific European parts used to take me days of calling around different lanes. Now I just search the market, compare prices, and go pick it up. Incredible time saver.",
    rating: 5,
  },
  {
    id: 3,
    name: "Grace Ada",
    role: "Fleet Manager",
    image: "https://i.pravatar.cc/150?img=49",
    text: "The platform's verification system gives me peace of mind. I know exactly which shop I'm dealing with, and the direct WhatsApp contact feature makes bulk negotiations so easy.",
    rating: 4,
  },
];


// ==========================================
// ADMIN SIDEBAR CONSTANTS
// ==========================================

export const navItems = [
  {
    title: "Overview",
    href: "/admin",
    icon: BarChart3,
  },

  {
  title: 'Products',
  href: '/admin/products',
  icon: Package,
},
  {
  title: "Vendors",
  href: "/admin/vendors",
  icon: CheckSquare,
},
{
  title: "Users",
  href: "/admin/users",
  icon: Users,
},
{
  title: 'Markets',
  href: '/admin/markets',
  icon: Building2,
},
  {
    title: "Featured Vendors",
    href: "/admin/featured",
    icon: ShieldCheck,
  },
  {
    title: "Market Admin",
    href: "/admin/market_admin",
    icon: PersonStanding,
  },
  {
    title: "Feedbacks",
    href: "/admin/feedbacks",
    icon: MessageSquare,
  },
  {
    title: "Settings",
    href: "/admin/setting",
    icon: Settings2Icon,
  },
];


// ==========================================
// VENDOR SIDEBAR CONSTANTS
// ==========================================

export const navItem = [
  {
    title: 'Profile',
    href: '/vendor',
    icon: Package,
  },
  {
    title: 'Market & Shop',
    href: '/vendor/shop',
    icon: Store,
  },
  {
    title: 'Inventory',
    href: '/vendor/inventory',
    icon: Package,
  },
  {
    title: 'Account Settings',
    href: '/vendor/account',
    icon: Settings2Icon,
  },
];


// ==========================================
// FOOTER CONSTANTS
// ==========================================

export const FOOTER_SECTIONS = [
  {
    title: 'Operations',
    links: [
      {
        name: 'Markets',
        href: '/market'
      },
    ]
  },
  {
    title: 'Support',
    links: [
      {
        name: 'Contact Us',
        href: '/#contact'
      },
      {
        name: 'FAQ',
        href: '/faq'
      }
    ]
  },
  {
    title: 'Compliance',
    links: [
      {
        name: 'Terms of Service',
        href: '/terms'
      }
    ]
  },
];


// ==========================================
// VENDOR INVENTORY ITEM CONSTANTS
// ==========================================

export const CAR_MAKES = [
  "Acura",
  "Audi",
  "BMW",
  "Chevrolet",
  "Ford",
  "Honda",
  "Hyundai",
  "Kia",
  "Lexus",
  "Mazda",
  "Mercedes-Benz",
  "Nissan",
  "Porsche",
  "Toyota",
  "Volkswagen",
  "Volvo",
  "Other"
];


// ==========================================
// FAQ PAGE CONSTANTS
// ==========================================

export const faqData = [
  {
    question: "How do I verify the parts I am buying?",
    answer: "Our platform only hosts verified vendors. Look for the Green Shield icon on their shop page, which indicates they have passed our physical location and identity verification process."
  },
  {
    question: "Is there a buyer protection policy?",
    answer: "We act as a connection platform. While we verify our vendors, we recommend inspecting all parts upon delivery and testing them before finalizing payment. We do not hold funds in escrow."
  },
  {
    question: "How do I create a vendor account?",
    answer: "Simply sign up as a user and select 'Vendor' during registration. Once your account is created, you can access the vendor dashboard to set up your shop, upload your inventory, and start selling."
  },
  {
    question: "Can I negotiate prices with vendors?",
    answer: "Yes! Since all transactions happen directly between you and the vendor, you are free to discuss pricing and payment terms directly via WhatsApp or phone call."
  },
  {
    question: "How do I update my shop details?",
    answer: "As a logged-in vendor, go to your 'Profile' section. You can edit your business name, phone number, and shop location details inline by clicking the edit icon on each field."
  },
  {
    question: "Is my personal data safe?",
    answer: "Absolutely. We mask contact details until a buyer is logged in, ensuring your information is only shared with interested, authenticated users."
  },
  {
    question: "What if I cannot find a specific part?",
    answer: "Use our search bar to find the part by name or vehicle model. If it's not currently in our global catalog, feel free to contact our support team, and we will help you locate a vendor that stocks it."
  }
];


// ==========================================
// ABOUT PAGE CONSTANTS
// ==========================================

export const aboutValue = [
  {
    icon: ShieldCheck,
    title: "Trust & Verification",
    text: "Every vendor undergoes a strict verification process. We ensure that you are buying from registered businesses with genuine inventory.",
    color: "text-[#4c2882]",
    bg: "bg-purple-50"
  },
  {
    icon: Zap,
    title: "Frictionless Search",
    text: "Our global search architecture allows you to pinpoint exact parts by make, model, or specific market lane in milliseconds.",
    color: "text-[#d2834b]",
    bg: "bg-orange-50"
  },
  {
    icon: Users,
    title: "Vendor Empowerment",
    text: "We equip local sellers with enterprise-grade digital tools to manage inventory, track analytics, and scale their businesses globally.",
    color: "text-blue-600",
    bg: "bg-blue-50"
  }
];

export const aboutstart = [
  {
    label: 'Verified Vendors',
    value: '500+'
  },
  {
    label: 'Active Markets',
    value: '12'
  },
  {
    label: 'Parts Catalogued',
    value: '50k+'
  },
  {
    label: 'Happy Buyers',
    value: '10k+'
  },
];