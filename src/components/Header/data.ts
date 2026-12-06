export interface MenuNavItem {
  num: string;
  label: string;
  href: string;
  action?: "contact";
}

export interface MenuFooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export const navLinks: MenuNavItem[] = [
  { num: "01", label: "Home", href: "/" },
  { num: "02", label: "About Us", href: "/about" },
  { num: "03", label: "Contact", href: "/contact", action: "contact" },
];

export const menuContactLinks: MenuFooterLink[] = [
  {
    label: "concierge@yatrazenith.com",
    href: "mailto:concierge@yatrazenith.com",
  },
  { label: "+91 98765 43210", href: "tel:+919876543210" },
];

export const menuSocialLinks: MenuFooterLink[] = [
  { label: "Instagram ↗", href: "https://instagram.com", external: true },
  { label: "LinkedIn ↗", href: "https://linkedin.com", external: true },
];
