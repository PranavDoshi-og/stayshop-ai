export interface Product {
  id: string;
  name: string;
  brand: string;
  category: "Bedding" | "Lighting" | "Furniture" | "Kitchen" | "Decor" | "Rug";
  price: number;
  dimensions: string;
  hostNote: string;
  image: string;
  affiliateCommissionPct: number;
}

export interface Hotspot {
  id: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  productId: string;
}

export interface Room {
  id: string;
  name: string;
  image: string;
  hotspots: Hotspot[];
}

export interface Stay {
  id: string;
  title: string;
  location: string;
  category:
    | "Japandi Cabins"
    | "Coastal Villas"
    | "Mid-Century Lofts"
    | "Desert Retreats"
    | "Boutique Studios";
  vibeTags: string[];
  nightlyRate: number;
  rating: number;
  reviewCount: number;
  hostName: string;
  hostBadge: string;
  description: string;
  coverImage: string;
  rooms: Room[];
}

export const PRODUCTS: Record<string, Product> = {
  "prod-linen-duvet": {
    id: "prod-linen-duvet",
    name: "Washed Belgian Linen Duvet Set",
    brand: "Parachute Home",
    category: "Bedding",
    price: 289,
    dimensions: "Queen · 90\" × 92\"",
    hostNote: "Washed 120+ times between guests and only gets softer.",
    image:
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80",
    affiliateCommissionPct: 12,
  },
  "prod-akari-lamp": {
    id: "prod-akari-lamp",
    name: "Washi Paper Table Lamp",
    brand: "Noguchi Studio",
    category: "Lighting",
    price: 215,
    dimensions: "11\" Dia × 17\" H",
    hostNote: "Creates the warm sunset glow guests always ask about.",
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80",
    affiliateCommissionPct: 15,
  },
  "prod-oak-bed": {
    id: "prod-oak-bed",
    name: "Low-Profile White Oak Platform Bed",
    brand: "Floyd",
    category: "Furniture",
    price: 1195,
    dimensions: "Queen · 64\" × 84\" × 11\"",
    hostNote: "Zero squeaks, solid hardwood, assembled in 15 minutes.",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80",
    affiliateCommissionPct: 10,
  },
  "prod-boucle-sofa": {
    id: "prod-boucle-sofa",
    name: "Curved Ivory Bouclé Sofa",
    brand: "Article",
    category: "Furniture",
    price: 1699,
    dimensions: "86\" W × 37\" D × 30\" H",
    hostNote: "Stain-resistant performance bouclé—survives red wine & kids.",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80",
    affiliateCommissionPct: 10,
  },
  "prod-berber-rug": {
    id: "prod-berber-rug",
    name: "Hand-Knotted Wool Berber Rug",
    brand: "Revival Rugs",
    category: "Rug",
    price: 540,
    dimensions: "8' × 10'",
    hostNote: "Plush underfoot on cold desert mornings.",
    image:
      "https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=600&q=80",
    affiliateCommissionPct: 14,
  },
  "prod-fellow-kettle": {
    id: "prod-fellow-kettle",
    name: "Stagg EKG Electric Pour-Over Kettle",
    brand: "Fellow",
    category: "Kitchen",
    price: 195,
    dimensions: "0.9L · Matte Black",
    hostNote: "Our #1 most-purchased item by guests after checkout.",
    image:
      "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=600&q=80",
    affiliateCommissionPct: 15,
  },
  "prod-chemex": {
    id: "prod-chemex",
    name: "6-Cup Classic Glass Pour-Over",
    brand: "Chemex",
    category: "Kitchen",
    price: 49,
    dimensions: "30 oz · Wood Collar",
    hostNote: "Makes morning coffee feel like a ritual.",
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    affiliateCommissionPct: 15,
  },
  "prod-eames-lounge": {
    id: "prod-eames-lounge",
    name: "Walnut & Cognac Leather Lounge Chair",
    brand: "Herman Miller",
    category: "Furniture",
    price: 1450,
    dimensions: "33\" W × 33\" D × 32\" H",
    hostNote: "The reading corner centerpiece—guests spend hours here.",
    image:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80",
    affiliateCommissionPct: 8,
  },
  "prod-brass-pendant": {
    id: "prod-brass-pendant",
    name: "Dome Brushed Brass Pendant Light",
    brand: "Menu Space",
    category: "Lighting",
    price: 380,
    dimensions: "18\" Dia",
    hostNote: "Dimmable warm 2700K LED included.",
    image:
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80",
    affiliateCommissionPct: 12,
  },
  "prod-ceramic-vase": {
    id: "prod-ceramic-vase",
    name: "Hand-Thrown Matte Stoneware Vase",
    brand: "Heath Ceramics",
    category: "Decor",
    price: 110,
    dimensions: "9.5\" H",
    hostNote: "Locally thrown in small batches; pairs with dried eucalyptus.",
    image:
      "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=600&q=80",
    affiliateCommissionPct: 16,
  },
};

export const STAYS: Stay[] = [
  {
    id: "joshua-tree-casa",
    title: "Casa Solis · Minimalist Desert Sanctuary",
    location: "Joshua Tree, California",
    category: "Desert Retreats",
    vibeTags: ["warm minimalist", "desert", "linen", "sunset", "earthy"],
    nightlyRate: 340,
    rating: 4.96,
    reviewCount: 184,
    hostName: "Maya Lin",
    hostBadge: "Superhost · Top Curated Stay",
    description:
      "An architectural adobe retreat designed around natural textures, Belgian linen bedding, and slow morning pour-over coffee.",
    coverImage:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    rooms: [
      {
        id: "bedroom",
        name: "Primary Bedroom",
        image:
          "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80",
        hotspots: [
          { id: "hs-1", x: 52, y: 62, productId: "prod-linen-duvet" },
          { id: "hs-2", x: 24, y: 50, productId: "prod-akari-lamp" },
          { id: "hs-3", x: 48, y: 78, productId: "prod-oak-bed" },
        ],
      },
      {
        id: "living",
        name: "Living Room",
        image:
          "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
        hotspots: [
          { id: "hs-4", x: 44, y: 60, productId: "prod-boucle-sofa" },
          { id: "hs-5", x: 50, y: 82, productId: "prod-berber-rug" },
          { id: "hs-6", x: 72, y: 56, productId: "prod-ceramic-vase" },
        ],
      },
      {
        id: "kitchen",
        name: "Coffee & Kitchen Bar",
        image:
          "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80",
        hotspots: [
          { id: "hs-7", x: 35, y: 58, productId: "prod-fellow-kettle" },
          { id: "hs-8", x: 48, y: 56, productId: "prod-chemex" },
          { id: "hs-9", x: 54, y: 24, productId: "prod-brass-pendant" },
        ],
      },
    ],
  },
  {
    id: "kyoto-hinoki-cabin",
    title: "Hinoki Woods · Japandi A-Frame",
    location: "Hood River, Oregon",
    category: "Japandi Cabins",
    vibeTags: ["japandi", "cabin", "rainy day", "reading nook", "cozy", "wood"],
    nightlyRate: 285,
    rating: 4.94,
    reviewCount: 142,
    hostName: "Kenji Sato",
    hostBadge: "Design Host",
    description:
      "Cedar-clad forest cabin blending Japanese craft with Pacific Northwest warmth. Every lamp, chair, and kettle is shoppable.",
    coverImage:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
    rooms: [
      {
        id: "reading",
        name: "Forest Reading Nook",
        image:
          "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
        hotspots: [
          { id: "hs-10", x: 48, y: 60, productId: "prod-eames-lounge" },
          { id: "hs-11", x: 26, y: 45, productId: "prod-akari-lamp" },
          { id: "hs-12", x: 55, y: 84, productId: "prod-berber-rug" },
        ],
      },
      {
        id: "bedroom-k",
        name: "Cedar Loft Bedroom",
        image:
          "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80",
        hotspots: [
          { id: "hs-13", x: 50, y: 60, productId: "prod-linen-duvet" },
          { id: "hs-14", x: 46, y: 74, productId: "prod-oak-bed" },
        ],
      },
    ],
  },
  {
    id: "amalfi-coastal-villa",
    title: "Villa Mare · Sunlit Limestone Loft",
    location: "Santa Barbara, California",
    category: "Coastal Villas",
    vibeTags: ["coastal", "airy", "bright", "linen", "mediterranean"],
    nightlyRate: 460,
    rating: 4.98,
    reviewCount: 97,
    hostName: "Elena Rossi",
    hostBadge: "Superhost",
    description:
      "Ocean-breeze villa curated with tactile ceramics, performance bouclé seating, and artisanal coffee hardware.",
    coverImage:
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
    rooms: [
      {
        id: "living-v",
        name: "Sunlit Salon",
        image:
          "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80",
        hotspots: [
          { id: "hs-15", x: 42, y: 62, productId: "prod-boucle-sofa" },
          { id: "hs-16", x: 64, y: 55, productId: "prod-ceramic-vase" },
          { id: "hs-17", x: 52, y: 26, productId: "prod-brass-pendant" },
        ],
      },
    ],
  },
  {
    id: "soho-midcentury-loft",
    title: "Mercer Street · Mid-Century Gallery Loft",
    location: "New York, New York",
    category: "Mid-Century Lofts",
    vibeTags: ["mid-century", "urban", "leather", "walnut", "editorial"],
    nightlyRate: 410,
    rating: 4.91,
    reviewCount: 215,
    hostName: "Julian Vance",
    hostBadge: "Design Host",
    description:
      "Cast-iron loft filled with iconic walnut pieces, warm brass lighting, and a barista-grade morning bar.",
    coverImage:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
    rooms: [
      {
        id: "loft-main",
        name: "Main Loft",
        image:
          "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
        hotspots: [
          { id: "hs-18", x: 38, y: 65, productId: "prod-eames-lounge" },
          { id: "hs-19", x: 60, y: 62, productId: "prod-boucle-sofa" },
          { id: "hs-20", x: 50, y: 84, productId: "prod-berber-rug" },
        ],
      },
    ],
  },
];

export const CATEGORIES = [
  "All Stays",
  "Desert Retreats",
  "Japandi Cabins",
  "Coastal Villas",
  "Mid-Century Lofts",
  "Boutique Studios",
] as const;

export function getStayProductCount(stay: Stay): number {
  const uniqueIds = new Set<string>();
  stay.rooms.forEach((r) => r.hotspots.forEach((h) => uniqueIds.add(h.productId)));
  return uniqueIds.size;
}
