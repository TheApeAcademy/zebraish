// The founder's live sites, shown in the device carousel on the Home and World
// pages. Each gets its own device and shows its cover (never the live page, so
// the section stays light): a screenshot where we have one, otherwise the cover
// photo the old work page used. The poster in the accent colour is the
// fallback for a site with no image. Text is English; Spanish lives in es.ts.
export type DeviceKind = "imac" | "iphone" | "laptop" | "ipadL" | "tv" | "android" | "monitor" | "iphoneL" | "browser" | "ipadP" | "ultrawide" | "fold" | "s24ultra" | "ipadMini";

export type Site = {
  name: string;
  tagline: string;
  category: string;
  host: string;
  shot: string;
  cta: string;
  accent: string;
  blurb: string;
  device: DeviceKind;
  /** object-position for the cover when its top isn't the best crop. */
  pos?: string;
  /** Show the whole cover (a logo, say) on a plain screen instead of filling it. */
  fit?: "contain";
  /** Screen colour behind a contained cover. */
  screenBg?: string;
  /** Space around a contained cover. */
  pad?: string;
  /** A short muted screen recording that loops on the screen; `shot` is its poster. */
  video?: string;
  /** Still frame shown before the video plays; defaults to shot. */
  poster?: string;
};

export const SITES: Site[] = [
  { name: "CHAMPZZ", tagline: "One World for Your Kids' Team", category: "Children’s Ministry", host: "champzz.vercel.app", shot: "/zb/assets/sites/champzz.webp", video: "/zb/assets/sites/champzz.mp4", poster: "/zb/assets/sites/champzz-poster.webp", cta: "Start a club", accent: "#2f5bff", device: "laptop",
    blurb: "One world for a whole kids' team. Clubhouse, crew and safety tools for children's ministries, kids' clubs and schools." },
  { name: "MALAAK", tagline: "Modest Luxury Abayas", category: "Modest Fashion", host: "malaak-abaya.vercel.app", shot: "/zb/assets/sites/malaak.webp", video: "/zb/assets/sites/malaak.mp4", poster: "/zb/assets/sites/malaak-poster.webp", cta: "Shop now", accent: "#b08d57", device: "imac",
    blurb: "Minimal editorial fashion site with a hover-reveal product grid and WhatsApp ordering, built for Snapchat-native buyers." },
  { name: "DOBERMAN", tagline: "Bold Brand Experience", category: "Brand", host: "doberman-kappa.vercel.app", shot: "/zb/assets/b78ad4f230a4015d24a420fce2a7d53b.jpg", video: "/zb/assets/sites/doberman.mp4", poster: "/zb/assets/sites/doberman-poster.webp", cta: "Enter", accent: "#c8102e", device: "iphone",
    blurb: "High-impact brand site. Aggressive typography, a dramatic dark palette and a conversion-focused layout." },
  { name: "MALIK'S AROMA", tagline: "Crafted for Presence", category: "Fragrance", host: "malikaroma.vercel.app", shot: "/zb/assets/sites/maliks-aroma.webp", video: "/zb/assets/sites/maliks-aroma.mp4", cta: "Shop", accent: "#c9a24a", device: "ipadL",
    blurb: "A London house of 44 concentrated oud oils. Blender-rendered bottles that travel with you down the page, six scent families and a three-question scent finder." },
  { name: "HOT CHEF", tagline: "Culinary Excellence", category: "Food & Drink", host: "hot-chef.vercel.app", shot: "/zb/assets/sites/hot-chef.webp", video: "/zb/assets/sites/hot-chef.mp4", poster: "/zb/assets/sites/hot-chef-poster.webp", cta: "Menu", accent: "#e8562a", device: "laptop",
    blurb: "A Nigerian kitchen where customers browse the menu and order food online." },
  { name: "THIS OR THAT", tagline: "Decide in one tap", category: "Product", host: "this-or-that-fawn-rho.vercel.app", shot: "/zb/assets/thisorthat-icon.png", video: "/zb/assets/sites/this-or-that.mp4", poster: "/zb/assets/sites/this-or-that-poster.webp", cta: "Try it", accent: "#1f7aff", device: "s24ultra", fit: "contain", screenBg: "#07080c", pad: "18%",
    blurb: "A quick-fire decision product: two options, one tap, and you see what everyone else picked." },
  { name: "REVERIE", tagline: "Luxury Beauty Salon", category: "Beauty", host: "reverie-salon.vercel.app", shot: "/zb/assets/sites/reverie.webp", video: "/zb/assets/sites/reverie.mp4", poster: "/zb/assets/sites/reverie-poster.webp", cta: "Book", accent: "#d98fa6", device: "tv",
    blurb: "Soft marble luxury salon site. Services grid, team showcase and WhatsApp booking." },
  { name: "SHADOWZ", tagline: "Urban Art Intelligence", category: "Urban Tech", host: "shadow-rho-three.vercel.app", shot: "/zb/assets/sites/shadowz.webp", video: "/zb/assets/sites/shadowz.mp4", poster: "/zb/assets/sites/shadowz-poster.webp", cta: "Explore", accent: "#17c98d", device: "ipadP",
    blurb: "An urban art platform with a layer of intelligence on top." },
  { name: "NOIR ATELIER", tagline: "Luxury Ready-to-Wear", category: "Apparel", host: "noir-atelier-clothing.vercel.app", shot: "/zb/assets/sites/noir.webp", video: "/zb/assets/sites/noir.mp4", poster: "/zb/assets/sites/noir-poster.webp", cta: "Shop", accent: "#8a8a8f", device: "monitor",
    blurb: "A ready-to-wear label with a quiet, editorial storefront." },
  { name: "CHRTT.PRIETO", tagline: "Fashion & Lifestyle Creator", category: "Creator", host: "christain-ten.vercel.app", shot: "/zb/assets/sites/chrtt-prieto.webp", video: "/zb/assets/sites/chrtt-prieto.mp4", poster: "/zb/assets/sites/chrtt-prieto-poster.webp", cta: "Collab", accent: "#c9a27e", device: "android",
    blurb: "Creator portfolio for a Barcelona-based fashion and lifestyle creator. Stats-forward, TikTok-native, with a brand collab flow." },
  { name: "APE ACADEMY", tagline: "Academic Excellence", category: "Education", host: "deploy-1-p1ke.vercel.app", shot: "/zb/assets/sites/ape-academy.webp", cta: "Enrol", accent: "#1f7a4d", device: "ultrawide",
    blurb: "Bold educational platform with a strong identity, structured content and a no-nonsense conversion flow." },
  { name: "PADI", tagline: "Stories That Talk Back", category: "Entertainment", host: "padi-three.vercel.app", shot: "/zb/assets/sites/padi.webp", cta: "Play", accent: "#8b5cf6", device: "fold",
    blurb: "Interactive stories that talk back to the reader." },
  { name: "EMBER & SALT", tagline: "Wood-Fired Restaurant", category: "Food & Drink", host: "ember-salt-restaurant.vercel.app", shot: "/zb/assets/sites/ember.webp", video: "/zb/assets/sites/ember.mp4", poster: "/zb/assets/sites/ember-poster.webp", cta: "Reserve", accent: "#d9772b", device: "iphoneL",
    blurb: "A wood-fired restaurant with its menus, atmosphere and reservations." },
  { name: "PM PORTFOLIO", tagline: "Product & Frontend Builder", category: "Tech", host: "pm-portfolio-steel-rho.vercel.app", shot: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=1400&h=875&fit=crop&auto=format&q=75", video: "/zb/assets/sites/pm-portfolio.mp4", poster: "/zb/assets/sites/pm-portfolio-poster.webp", cta: "View", accent: "#3d7ef0", device: "browser",
    blurb: "The portfolio of a product and frontend builder." },
  { name: "MFM", tagline: "Mountain of Fire and Miracles", category: "Children’s Ministry", host: "cct-rho.vercel.app", shot: "/zb/assets/sites/mfm.webp", video: "/zb/assets/sites/mfm.mp4", poster: "/zb/assets/sites/mfm-poster.webp", cta: "View", accent: "#7b2d8e", device: "ipadMini", fit: "contain", screenBg: "#ffffff",
    blurb: "Website for the MFM children’s ministry." },
];
