import { Cookie, Flower2, HeartPulse, LayoutGrid, Leaf, Smartphone } from 'lucide-react'

export const AISLE_ICONS = {
  All: LayoutGrid,
  Fresh: Leaf,
  Snacks: Cookie,
  Beauty: Flower2,
  Electronics: Smartphone,
  Health: HeartPulse,
}

export const AISLE_TINTS = {
  All: 'bg-accent/10 text-emerald-700',
  Fresh: 'bg-emerald-50 text-emerald-600',
  Snacks: 'bg-amber-50 text-amber-600',
  Beauty: 'bg-rose-50 text-rose-500',
  Electronics: 'bg-sky-50 text-sky-600',
  Health: 'bg-teal-50 text-teal-700',
}
