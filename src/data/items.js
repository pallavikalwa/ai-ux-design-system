export const ITEMS = [
  {
    id: 'milk',
    name: 'Fresh Milk',
    brand: 'Milkly',
    price: 34,
    mrp: 40,
    unit: '500 ml',
    rating: 4.8,
    aisle: 'Fresh',
    emoji: '🥛',
    image: '/images/fresh-milk.png',
    tint: 'from-sky-50 to-white',
    badge: 'from-sky-100 to-sky-50',
    bestseller: true,
    buyAgain: true,
  },
  {
    id: 'bread',
    name: 'Brown Bread',
    brand: 'Crustly',
    price: 45,
    mrp: 52,
    unit: '400 g',
    rating: 4.6,
    aisle: 'Fresh',
    emoji: '🍞',
    image: '/images/brown-bread.png',
    tint: 'from-amber-50 to-white',
    badge: 'from-amber-100 to-amber-50',
    bestseller: false,
    buyAgain: true,
  },
  {
    id: 'eggs',
    name: 'Brown Eggs',
    brand: 'Yolkly',
    price: 65,
    mrp: 80,
    unit: '6 pcs',
    rating: 4.7,
    aisle: 'Fresh',
    emoji: '🥚',
    image: '/images/brown-eggs.png',
    tint: 'from-orange-50 to-white',
    badge: 'from-orange-100 to-amber-50',
    bestseller: true,
    buyAgain: true,
  },
  {
    id: 'paneer',
    name: 'Malai Paneer',
    brand: 'Dairy Craft',
    price: 95,
    mrp: 110,
    unit: '200 g',
    rating: 4.8,
    aisle: 'Fresh',
    emoji: '🧀',
    image: '/images/malai-paneer.png',
    tint: 'from-yellow-50 to-white',
    badge: 'from-yellow-100 to-amber-50',
    bestseller: true,
    buyAgain: false,
  },
  {
    id: 'tomatoes',
    name: 'Red Tomatoes',
    brand: 'Farmly',
    price: 30,
    mrp: 42,
    unit: '500 g',
    rating: 4.5,
    aisle: 'Fresh',
    emoji: '🍅',
    image: '/images/red-tomatoes.png',
    tint: 'from-rose-50 to-white',
    badge: 'from-rose-100 to-red-50',
    bestseller: false,
    buyAgain: true,
  },
  {
    id: 'onions',
    name: 'Fresh Onions',
    brand: 'Farmly',
    price: 40,
    mrp: 52,
    unit: '1 kg',
    rating: 4.4,
    aisle: 'Fresh',
    emoji: '🧅',
    image: '/images/fresh-onions.png',
    tint: 'from-violet-50 to-white',
    badge: 'from-violet-100 to-fuchsia-50',
    bestseller: false,
    buyAgain: true,
  },
  {
    id: 'coffee',
    name: 'Instant Coffee Jar',
    brand: 'Brewly',
    price: 185,
    mrp: 220,
    unit: '100 g',
    rating: 4.9,
    aisle: 'Snacks',
    emoji: '☕',
    image: '/images/instant-coffee-jar.png',
    tint: 'from-stone-100 to-white',
    badge: 'from-stone-200 to-stone-100',
    bestseller: true,
    buyAgain: false,
  },
  {
    id: 'rice',
    name: 'Basmati Rice',
    brand: 'Grainly',
    price: 140,
    mrp: 165,
    unit: '1 kg',
    rating: 4.7,
    aisle: 'Fresh',
    emoji: '🍚',
    image: '/images/basmati-rice.png',
    tint: 'from-lime-50 to-white',
    badge: 'from-lime-100 to-emerald-50',
    bestseller: true,
    buyAgain: false,
  },
]

export const ITEMS_BY_ID = Object.fromEntries(ITEMS.map((item) => [item.id, item]))

export const AISLES = ['All', 'Fresh', 'Snacks', 'Beauty', 'Electronics', 'Health']

export const FREE_DELIVERY_MIN = 199
export const DELIVERY_FEE = 25
export const SMART_SAVINGS = 40

export function formatINR(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`
}

export function computeBill(lines) {
  const subtotal = lines.reduce((sum, { item, qty }) => sum + item.price * qty, 0)
  const eligible = subtotal >= FREE_DELIVERY_MIN
  const delivery = subtotal === 0 ? 0 : eligible ? 0 : DELIVERY_FEE
  const savings = eligible ? SMART_SAVINGS : 0
  return {
    subtotal,
    delivery,
    savings,
    total: subtotal + delivery - savings,
    eligible,
    missingForFree: Math.max(0, FREE_DELIVERY_MIN - subtotal),
  }
}

export function makeOrderId() {
  return `QK-${Math.floor(100000 + Math.random() * 900000)}`
}
