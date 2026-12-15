// Products for the commerce pages' demos, drawn with the Store example's SVG "photos" (no image hosting needed)
import { art } from '@/examples/store/art'

export interface DemoProduct {
  id: string
  title: string
  brand: string
  price: number
  compareAt?: number
  rating: number
  reviews: number
  image: string
  hoverImage: string
  badges?: string[]
  soldOut?: boolean
  stock: number
}

const pic = (kind: Parameters<typeof art>[0], color: string, backdrop: string) => ({
  image: art(kind, color, backdrop, 0),
  hoverImage: art(kind, color, backdrop, 1),
})

export const demoProducts: DemoProduct[] = [
  { id: 'mug', title: 'Stoneware mug', brand: 'Kitchen', price: 18, rating: 4.7, reviews: 128, stock: 24, ...pic('mug', '#c8794f', '#f3e7dc') },
  { id: 'plant', title: 'Terracotta planter', brand: 'Living', price: 32, compareAt: 40, rating: 4.5, reviews: 64, stock: 9, ...pic('plant', '#c66b3d', '#e6efe2') },
  { id: 'lamp', title: 'Arc desk lamp', brand: 'Office', price: 89, rating: 4.8, reviews: 211, stock: 6, badges: ['New'], ...pic('lamp', '#e8c35a', '#ece8f6') },
  { id: 'notebook', title: 'Linen notebook', brand: 'Office', price: 14, rating: 4.4, reviews: 37, stock: 0, soldOut: true, ...pic('notebook', '#2f4a7a', '#e4ecf4') },
  { id: 'speaker', title: 'Pocket speaker', brand: 'Living', price: 59, compareAt: 79, rating: 4.3, reviews: 92, stock: 12, ...pic('speaker', '#e07a62', '#e9eef0') },
  { id: 'tote', title: 'Canvas tote', brand: 'Accessories', price: 22, rating: 4.9, reviews: 305, stock: 30, badges: ['New'], ...pic('tote', '#6f7449', '#f1efe4') },
]
