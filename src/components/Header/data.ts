export interface MenuNavItem {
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
  { label: "home", href: "/" },
  { label: "destinations", href: "/#destinations" },
  { label: "gallery", href: "/gallery" },
  { label: "about us", href: "/#about-us" },
  { label: "contact", href: "/contact", action: "contact" },
];

export const menuSocialLinks: MenuFooterLink[] = [
  { label: "instagram", href: "https://instagram.com", external: true },
  { label: "facebook", href: "https://facebook.com", external: true },
];
