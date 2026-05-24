export type ServiceType = 'clean' | 'repair' | 'install'
export type AcSize = '9000' | '12000' | '18000' | '24000' | '36000'

export const SERVICE_LABELS: Record<ServiceType, string> = {
  clean: 'ล้างแอร์',
  repair: 'ซ่อมแอร์',
  install: 'ติดตั้งแอร์',
}

export const SIZE_LABELS: Record<AcSize, string> = {
  '9000': '9,000 BTU',
  '12000': '12,000 BTU',
  '18000': '18,000 BTU',
  '24000': '24,000 BTU',
  '36000': '36,000 BTU ขึ้นไป',
}

export const SERVICE_PRICES: Record<ServiceType, Record<AcSize, number>> = {
  clean: {
    '9000': 600,
    '12000': 700,
    '18000': 900,
    '24000': 1100,
    '36000': 1400,
  },
  repair: {
    '9000': 800,
    '12000': 1000,
    '18000': 1200,
    '24000': 1500,
    '36000': 1800,
  },
  install: {
    '9000': 1500,
    '12000': 1800,
    '18000': 2200,
    '24000': 2800,
    '36000': 3500,
  },
}

export type DistanceRange = 'd0' | 'd5' | 'd10' | 'd20' | 'd30' | 'd50'

export const DISTANCE_LABELS: Record<DistanceRange, string> = {
  d0: '0–5 กม.',
  d5: '6–10 กม.',
  d10: '11–20 กม.',
  d20: '21–30 กม.',
  d30: '31–50 กม.',
  d50: 'มากกว่า 50 กม.',
}

export const TRAVEL_COSTS: Record<DistanceRange, number> = {
  d0: 0,
  d5: 100,
  d10: 200,
  d20: 300,
  d30: 500,
  d50: 800,
}

export interface ServiceItem {
  id: string
  serviceType: ServiceType
  acSize: AcSize
  quantity: number
}

export interface CustomerInfo {
  name: string
  phone: string
  address: string
}

export interface BookingData {
  bookingNumber: string
  items: ServiceItem[]
  distance: DistanceRange
  customer: CustomerInfo
  serviceDate: string
  serviceTime: string
  subtotal: number
  travelCost: number
  total: number
  createdAt: string
}

export function generateBookingNumber(): string {
  const now = new Date()
  const yy = String(now.getFullYear()).slice(-2)
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const rand = String(Math.floor(Math.random() * 9000) + 1000)
  return `AC${yy}${mm}${dd}-${rand}`
}

export function calculateSubtotal(items: ServiceItem[]): number {
  return items.reduce((sum, item) => {
    return sum + SERVICE_PRICES[item.serviceType][item.acSize] * item.quantity
  }, 0)
}
