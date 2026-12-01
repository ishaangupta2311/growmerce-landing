/**
 * The demo store behind both redesign prototypes' live search.
 *
 * A small, deliberately varied catalogue: enough overlap (five linen shirts in
 * five colours, three things a coffee lover would want, two warm-for-the-rain
 * pieces) that natural-language queries have something to narrow, and enough
 * gaps (no kava, no sandals) that the never-a-dead-end recovery has something
 * to recover from. Every product has its own photo at
 * /proto/catalog/<id>.webp — a transparent cut-out, so each prototype can sit
 * it on its own card colour.
 */

export type Category =
  | "shirts"
  | "outerwear"
  | "knitwear"
  | "coffee"
  | "skincare"
  | "drinks"
  | "footwear"
  | "audio"
  | "home"
  | "bags"
  | "accessories";

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  colour: string;
  /** Words a shopper might use that the title does not carry. */
  tags: string[];
  /** One line of merchandising copy, shown in the result card. */
  blurb: string;
  inStock?: boolean;
  bestseller?: boolean;
};

export const CATEGORY_LABEL: Record<Category, string> = {
  shirts: "Shirts",
  outerwear: "Outerwear",
  knitwear: "Knitwear",
  coffee: "Coffee gear",
  skincare: "Skincare",
  drinks: "Drinks",
  footwear: "Footwear",
  audio: "Audio",
  home: "Home",
  bags: "Bags",
  accessories: "Accessories",
};

export const PRODUCTS: Product[] = [
  // Shirts: one cut, five colours, so "not white" has something to remove.
  { id: "linen-shirt-white", name: "Linen Shirt", category: "shirts", price: 34, colour: "white", tags: ["linen", "summer", "breathable", "button", "relaxed"], blurb: "Washed European linen, relaxed fit.", bestseller: true },
  { id: "linen-shirt-sage", name: "Linen Shirt", category: "shirts", price: 34, colour: "sage", tags: ["linen", "summer", "breathable", "green", "button", "relaxed"], blurb: "Washed European linen, relaxed fit." },
  { id: "linen-shirt-sky", name: "Linen Shirt", category: "shirts", price: 34, colour: "sky blue", tags: ["linen", "summer", "breathable", "blue", "button", "relaxed"], blurb: "Washed European linen, relaxed fit." },
  { id: "linen-shirt-sand", name: "Linen Shirt", category: "shirts", price: 32, colour: "sand", tags: ["linen", "summer", "breathable", "beige", "neutral", "button"], blurb: "Washed European linen, relaxed fit." },
  { id: "linen-shirt-black", name: "Linen Shirt", category: "shirts", price: 36, colour: "black", tags: ["linen", "summer", "breathable", "dark", "button"], blurb: "Washed European linen, relaxed fit." },
  { id: "oxford-shirt-blue", name: "Oxford Shirt", category: "shirts", price: 48, colour: "blue", tags: ["cotton", "office", "work", "smart", "button"], blurb: "Heavy cotton oxford, button-down collar." },

  // Outerwear and knitwear: the "warm for a rainy commute" shelf.
  { id: "rain-jacket-yellow", name: "Waterproof Rain Jacket", category: "outerwear", price: 89, colour: "yellow", tags: ["rain", "waterproof", "commute", "hooded", "jacket", "wet"], blurb: "Taped seams, packs into its own pocket." },
  { id: "shell-jacket-navy", name: "Insulated Shell Jacket", category: "outerwear", price: 129, colour: "navy", tags: ["rain", "waterproof", "warm", "insulated", "winter", "commute", "jacket", "cold", "bulky"], blurb: "Light insulation under a waterproof shell.", bestseller: true },
  { id: "wool-coat-camel", name: "Wool Overcoat", category: "outerwear", price: 189, colour: "camel", tags: ["warm", "winter", "smart", "wool", "coat", "cold", "bulky", "heavy"], blurb: "Italian wool blend, knee length." },
  { id: "merino-beanie-rust", name: "Merino Beanie", category: "knitwear", price: 24, colour: "rust", tags: ["warm", "winter", "hat", "wool", "cold", "commute"], blurb: "Fine merino, doesn't itch." },
  { id: "merino-scarf-grey", name: "Merino Scarf", category: "knitwear", price: 38, colour: "grey", tags: ["warm", "winter", "wool", "cold", "gift"], blurb: "Soft merino, generous length." },
  { id: "chunky-sweater-cream", name: "Chunky Knit Sweater", category: "knitwear", price: 74, colour: "cream", tags: ["warm", "winter", "cosy", "cozy", "wool", "jumper", "pullover", "bulky", "chunky"], blurb: "Hand-feel cable knit, oversized." },

  // Coffee gear: "gift for someone who loves coffee".
  { id: "mug-sage", name: "Stoneware Mug", category: "coffee", price: 18, colour: "sage", tags: ["coffee", "tea", "cup", "ceramic", "gift", "kitchen"], blurb: "Matte glaze, 350 ml." },
  { id: "travel-tumbler-black", name: "Insulated Travel Tumbler", category: "coffee", price: 29, colour: "black", tags: ["coffee", "commute", "travel", "cup", "gift", "insulated"], blurb: "Keeps coffee hot for 6 hours." },
  { id: "pour-over-set", name: "Glass Pour-Over Set", category: "coffee", price: 42, colour: "clear", tags: ["coffee", "brew", "gift", "kitchen", "barista"], blurb: "Dripper, carafe and 40 filters." },
  { id: "coffee-beans-ethiopia", name: "Ethiopia Single-Origin Beans", category: "coffee", price: 16, colour: "brown", tags: ["coffee", "beans", "gift", "espresso", "roast"], blurb: "Light roast, blueberry and jasmine.", bestseller: true },
  { id: "hand-grinder-steel", name: "Hand Coffee Grinder", category: "coffee", price: 65, colour: "silver", tags: ["coffee", "grinder", "gift", "barista", "kitchen"], blurb: "Steel burrs, 40 grind settings." },
  { id: "gooseneck-kettle-matte", name: "Gooseneck Kettle", category: "coffee", price: 54, colour: "black", tags: ["coffee", "tea", "kettle", "gift", "kitchen", "barista"], blurb: "Precision pour, stovetop safe." },

  // Skincare: "skincare under $20".
  { id: "gel-cleanser", name: "Gentle Gel Cleanser", category: "skincare", price: 14, colour: "clear", tags: ["face", "wash", "skin", "sensitive", "daily", "beauty"], blurb: "pH-balanced, fragrance free." },
  { id: "vitamin-c-serum", name: "Vitamin C Serum", category: "skincare", price: 28, colour: "amber", tags: ["face", "skin", "glow", "brightening", "beauty", "serum"], blurb: "15% vitamin C, for dull skin." },
  { id: "spf-50-fluid", name: "SPF 50 Daily Fluid", category: "skincare", price: 19, colour: "white", tags: ["sunscreen", "sun", "face", "skin", "summer", "beauty", "spf"], blurb: "Invisible finish, no white cast.", bestseller: true },
  { id: "lip-balm-trio", name: "Lip Balm Trio", category: "skincare", price: 9, colour: "pink", tags: ["lips", "gift", "beauty", "dry", "winter"], blurb: "Three tints, shea butter base." },
  { id: "night-cream", name: "Overnight Repair Cream", category: "skincare", price: 36, colour: "white", tags: ["face", "skin", "moisturiser", "moisturizer", "night", "beauty", "dry"], blurb: "Ceramides and squalane." },

  // Drinks: the shelf "kava drinks" is recovered to.
  { id: "seltzer-ginger-lime", name: "Botanical Seltzer, Ginger Lime", category: "drinks", price: 4, colour: "green", tags: ["drink", "relax", "calm", "botanical", "sparkling", "non-alcoholic", "can", "plant"], blurb: "Calming botanicals, zero sugar." },
  { id: "seltzer-hibiscus", name: "Botanical Seltzer, Hibiscus", category: "drinks", price: 4, colour: "pink", tags: ["drink", "relax", "calm", "botanical", "sparkling", "non-alcoholic", "can", "plant"], blurb: "Calming botanicals, zero sugar." },
  { id: "adaptogen-tonic", name: "Adaptogen Calm Tonic", category: "drinks", price: 6, colour: "amber", tags: ["drink", "relax", "calm", "botanical", "shot", "non-alcoholic", "plant", "stress"], blurb: "Ashwagandha and lemon balm." },
  { id: "cold-brew-can", name: "Nitro Cold Brew", category: "drinks", price: 5, colour: "black", tags: ["coffee", "drink", "caffeine", "can", "energy"], blurb: "Smooth, 180 mg caffeine." },

  // Footwear.
  { id: "running-shoe-white", name: "Everyday Running Shoe", category: "footwear", price: 95, colour: "white", tags: ["running", "trainers", "sneakers", "gym", "sport", "shoes"], blurb: "Responsive foam, breathable mesh." },
  { id: "running-shoe-black", name: "Everyday Running Shoe", category: "footwear", price: 95, colour: "black", tags: ["running", "trainers", "sneakers", "gym", "sport", "shoes"], blurb: "Responsive foam, breathable mesh." },
  { id: "leather-sneaker-white", name: "Leather Court Sneaker", category: "footwear", price: 120, colour: "white", tags: ["sneakers", "trainers", "leather", "casual", "shoes", "minimal"], blurb: "Full-grain leather, cupsole." },
  { id: "hiking-boot-brown", name: "Waterproof Hiking Boot", category: "footwear", price: 149, colour: "brown", tags: ["hiking", "boots", "waterproof", "rain", "outdoor", "walking", "shoes", "winter"], blurb: "Grippy lugs, waterproof membrane." },

  // Audio.
  { id: "headphones-black", name: "Noise-Cancelling Headphones", category: "audio", price: 199, colour: "black", tags: ["headphones", "music", "travel", "commute", "wireless", "anc", "gift"], blurb: "30-hour battery, adaptive ANC.", bestseller: true },
  { id: "earbuds-white", name: "Wireless Earbuds", category: "audio", price: 79, colour: "white", tags: ["earbuds", "earphones", "music", "gym", "wireless", "commute"], blurb: "Sweat resistant, 8 h + case." },
  { id: "speaker-sand", name: "Portable Speaker", category: "audio", price: 59, colour: "sand", tags: ["speaker", "music", "outdoor", "waterproof", "gift", "bluetooth"], blurb: "Splashproof, 12-hour battery." },

  // Home.
  { id: "candle-amber", name: "Soy Candle, Amber & Oud", category: "home", price: 26, colour: "amber", tags: ["candle", "scent", "gift", "cosy", "cozy", "relax"], blurb: "50-hour burn, cotton wick." },
  { id: "throw-blanket-oat", name: "Linen Throw Blanket", category: "home", price: 68, colour: "oat", tags: ["blanket", "linen", "sofa", "warm", "cosy", "cozy", "gift"], blurb: "Stonewashed linen, fringed edge." },
  { id: "vase-terracotta", name: "Terracotta Vase", category: "home", price: 32, colour: "terracotta", tags: ["vase", "flowers", "decor", "gift", "ceramic"], blurb: "Hand-thrown, unglazed." },

  // Bags.
  { id: "canvas-tote-natural", name: "Heavy Canvas Tote", category: "bags", price: 22, colour: "natural", tags: ["tote", "bag", "shopping", "beach", "everyday"], blurb: "16 oz canvas, inner pocket." },
  { id: "leather-backpack-tan", name: "Leather Backpack", category: "bags", price: 159, colour: "tan", tags: ["backpack", "bag", "laptop", "commute", "work", "leather"], blurb: "Fits a 15-inch laptop." },
  { id: "weekender-olive", name: "Waxed Weekender Bag", category: "bags", price: 119, colour: "olive", tags: ["travel", "bag", "duffel", "holdall", "weekend", "gift", "waterproof"], blurb: "Waxed canvas, leather handles." },

  // Accessories.
  { id: "sunglasses-tortoise", name: "Round Sunglasses", category: "accessories", price: 45, colour: "tortoise", tags: ["sunglasses", "shades", "summer", "sun", "uv", "beach"], blurb: "Polarised, UV400." },
  { id: "sunglasses-black", name: "Square Sunglasses", category: "accessories", price: 45, colour: "black", tags: ["sunglasses", "shades", "summer", "sun", "uv"], blurb: "Polarised, UV400." },
  { id: "cap-navy", name: "Washed Cotton Cap", category: "accessories", price: 19, colour: "navy", tags: ["cap", "hat", "baseball", "summer", "sun"], blurb: "Unstructured, adjustable strap." },
];

export const productImage = (id: string) => `/proto/catalog/${id}.webp`;
/** The same photo at 256px wide, for thumbnails shown at 128 CSS px or less (enough for 2-3x screens). */
export const productThumb = (id: string) => `/proto/catalog/256/${id}.webp`;
