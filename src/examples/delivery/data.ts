// Morsel's made-up restaurants, couriers and menu, in Palermo and around, Buenos Aires. The routes are real streets:
// routes.json holds what the public OSRM demo server returned once for each restaurant → home (car profile),
// so the app needs no routing service at run time.
import routes from './routes.json'

export type LngLat = [number, number]

export interface Route {
  path: LngLat[]
  /** meters */
  distance: number
  /** seconds, as OSRM estimates it */
  duration: number
}

export const ROUTES = routes as unknown as Record<string, Route>

/** Where the orders go: the end of every route */
export const HOME = {
  label: 'Home',
  address: 'Av. Santa Fe 3870, 4B',
  lngLat: ROUTES.soho!.path.at(-1)!,
}

export interface Restaurant {
  id: string
  name: string
  kind: string
  /** A Material Symbol for its badge */
  icon: string
  /** Its badge's shape (an MShape name) */
  shape: 'Cookie9Sided' | 'Clover4Leaf' | 'Sunny' | 'Gem' | 'Flower' | 'Pill'
  /** Its badge's color role */
  tone: 'primary' | 'secondary' | 'tertiary'
  /** The id of its route in routes.json */
  route: string
  neighborhood: string
  menu: { name: string; price: number }[]
}

export const restaurants: Restaurant[] = [
  {
    id: 'fuego', name: 'Fuego Parrilla', kind: 'Grill', icon: 'outdoor_grill', shape: 'Sunny', tone: 'tertiary', route: 'soho', neighborhood: 'Palermo Soho',
    menu: [
      { name: 'Choripán', price: 6.5 },
      { name: 'Provoleta', price: 7 },
      { name: 'Fries with chimichurri', price: 4.5 },
      { name: 'Malbec, half bottle', price: 12 },
    ],
  },
  {
    id: 'tio', name: 'Tío Ramen', kind: 'Ramen', icon: 'ramen_dining', shape: 'Cookie9Sided', tone: 'primary', route: 'crespo', neighborhood: 'Villa Crespo',
    menu: [
      { name: 'Tonkotsu ramen', price: 13 },
      { name: 'Gyoza (6)', price: 7.5 },
      { name: 'Matcha lemonade', price: 4 },
    ],
  },
  {
    id: 'horno', name: 'Dulce Horno', kind: 'Bakery', icon: 'bakery_dining', shape: 'Flower', tone: 'secondary', route: 'recoleta', neighborhood: 'Recoleta',
    menu: [
      { name: 'Medialunas (6)', price: 5 },
      { name: 'Alfajores de maicena (4)', price: 6 },
      { name: 'Flat white', price: 3.5 },
    ],
  },
  {
    id: 'huerta', name: 'La Huerta', kind: 'Salads & bowls', icon: 'nutrition', shape: 'Clover4Leaf', tone: 'primary', route: 'belgrano', neighborhood: 'Belgrano',
    menu: [
      { name: 'Roasted squash bowl', price: 11 },
      { name: 'Quinoa salad', price: 10 },
      { name: 'Ginger kombucha', price: 4.5 },
    ],
  },
]

export interface Courier {
  id: string
  name: string
  vehicle: 'two_wheeler' | 'pedal_bike' | 'electric_scooter'
  vehicleName: string
  plate?: string
  rating: number
  trips: number
  /** What they answer, in turn */
  replies: string[]
}

export const couriers: Courier[] = [
  {
    id: 'martina', name: 'Martina Ruiz', vehicle: 'two_wheeler', vehicleName: 'Red motorbike', plate: 'A123 BCD', rating: 4.9, trips: 1840,
    replies: ['On my way! 🛵', 'Got it, no problem.', 'About two blocks away now.', 'I\'m downstairs 👋'],
  },
  {
    id: 'joaquin', name: 'Joaquín Paz', vehicle: 'pedal_bike', vehicleName: 'Bicycle', rating: 4.8, trips: 920,
    replies: ['Hi! Pedaling over 🚲', 'Sure thing.', 'Almost there, the traffic lights hate me.', 'At your door!'],
  },
  {
    id: 'sofia', name: 'Sofía Benítez', vehicle: 'electric_scooter', vehicleName: 'Electric scooter', plate: 'E-77', rating: 5, trips: 2310,
    replies: ['Hello! Picked it up, still warm.', 'Okay!', 'Five minutes, tops.', 'Here! Coming up?'],
  },
]

export const quickReplies = ['Leave it at the door', 'Please ring the bell', 'I\'m coming down', 'Thanks!']

export const tips = [0, 1, 2, 3, 5]

export const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
