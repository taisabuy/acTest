"use client"

import { useState } from "react"
import {
  ServiceType, AcSize, DistanceRange,
  ServiceItem, CustomerInfo, BookingData,
  SERVICE_LABELS, SIZE_LABELS, SERVICE_PRICES,
  DISTANCE_LABELS, TRAVEL_COSTS,
  generateBookingNumber, calculateSubtotal,
} from "../lib/pricing"

interface Props {
  onConfirm: (booking: BookingData) => void
}

const SERVICE_TYPES: ServiceType[] = ["clean", "repair", "install"]
const AC_SIZES: AcSize[] = ["9000", "12000", "18000", "24000", "36000"]
const DISTANCES: DistanceRange[] = ["d0", "d5", "d10", "d20", "d30", "d50"]

const SERVICE_COLORS: Record<ServiceType, string> = {
  clean: "bg-sky-100 text-sky-700 border-sky-300",
  repair: "bg-amber-100 text-amber-700 border-amber-300",
  install: "bg-emerald-100 text-emerald-700 border-emerald-300",
}

const SERVICE_ICONS: Record<ServiceType, string> = {
  clean: "🧹",
  repair: "🔧",
  install: "🔩",
}

function newItem(): ServiceItem {
  return {
    id: crypto.randomUUID(),
    serviceType: "clean",
    acSize: "12000",
    quantity: 1,
  }
}

export default function BookingForm({ onConfirm }: Props) {
  const [items, setItems] = useState<ServiceItem[]>([newItem()])
  const [distance, setDistance] = useState<DistanceRange>("d0")
  const [customer, setCustomer] = useState<CustomerInfo>({ name: "", phone: "", address: "" })
  const [serviceDate, setServiceDate] = useState("")
  const [serviceTime, setServiceTime] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const subtotal = calculateSubtotal(items)
  const travelCost = TRAVEL_COSTS[distance]
  const total = subtotal + travelCost

  const updateItem = (id: string, field: keyof ServiceItem, value: string | number) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item))
  }

  const removeItem = (id: string) => {
    if (items.length > 1) setItems(prev => prev.filter(item => item.id !== id))
  }

  const validate = (): boolean => {
    const errs: Record<string, string> = {}
    if (!customer.name.trim()) errs.name = "กรุณากรอกชื่อลูกค้า"
    if (!customer.phone.trim()) errs.phone = "กรุณากรอกเบอร์โทรศัพท์"
    else if (!/^[0-9]{9,10}$/.test(customer.phone.replace(/-/g, "")))
      errs.phone = "เบอร์โทรไม่ถูกต้อง (9-10 หลัก)"
    if (!customer.address.trim()) errs.address = "กรุณากรอกที่อยู่"
    if (!serviceDate) errs.serviceDate = "กรุณาเลือกวันที่บริการ"
    if (!serviceTime) errs.serviceTime = "กรุณาเลือกเวลาบริการ"
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    onConfirm({
      bookingNumber: generateBookingNumber(),
      items,
      distance,
      customer,
      serviceDate,
      serviceTime,
      subtotal,
      travelCost,
      total,
      createdAt: new Date().toISOString(),
    })
  }

  const today = new Date().toISOString().split("T")[0]

  return (
    <div className="space-y-5">
      {/* Service Items */}
      <section className="bg-white rounded-2xl shadow-sm border border-blue-100 overflow-hidden">
        <div className="bg-blue-600 px-5 py-3 flex items-center gap-2">
          <span className="text-white text-lg">📋</span>
          <h2 className="text-white font-semibold text-base">รายการบริการ</h2>
        </div>
        <div className="p-5 space-y-4">
          {items.map((item, idx) => (
            <div key={item.id} className="border border-gray-200 rounded-xl p-4 relative bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  รายการที่ {idx + 1}
                </span>
                {items.length > 1 && (
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-red-400 hover:text-red-600 transition-colors text-lg leading-none"
                    title="ลบรายการ"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Service Type */}
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">ประเภทบริการ</label>
                <div className="grid grid-cols-3 gap-2">
                  {SERVICE_TYPES.map(type => (
                    <button
                      key={type}
                      onClick={() => updateItem(item.id, "serviceType", type)}
                      className={`py-2 px-3 rounded-lg border-2 text-sm font-medium transition-all ${
                        item.serviceType === type
                          ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm"
                          : "border-gray-200 bg-white text-gray-600 hover:border-blue-300"
                      }`}
                    >
                      <span className="mr-1">{SERVICE_ICONS[type]}</span>
                      {SERVICE_LABELS[type]}
                    </button>
                  ))}
                </div>
              </div>

              {/* AC Size */}
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">ขนาดแอร์</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AC_SIZES.map(size => (
                    <button
                      key={size}
                      onClick={() => updateItem(item.id, "acSize", size)}
                      className={`py-2 px-2 rounded-lg border-2 text-xs font-medium transition-all text-center ${
                        item.acSize === size
                          ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm"
                          : "border-gray-200 bg-white text-gray-600 hover:border-blue-300"
                      }`}
                    >
                      <div>{SIZE_LABELS[size]}</div>
                      <div className={`text-xs mt-0.5 font-semibold ${item.acSize === size ? "text-blue-600" : "text-gray-400"}`}>
                        ฿{SERVICE_PRICES[item.serviceType][size].toLocaleString()}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity + Item Total */}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
                <div className="flex items-center gap-3">
                  <label className="text-sm font-medium text-gray-700">จำนวน</label>
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                    <button
                      onClick={() => updateItem(item.id, "quantity", Math.max(1, item.quantity - 1))}
                      className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors font-bold"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-gray-800">{item.quantity}</span>
                    <button
                      onClick={() => updateItem(item.id, "quantity", Math.min(10, item.quantity + 1))}
                      className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${SERVICE_COLORS[item.serviceType]} mb-1`}>
                    {SERVICE_ICONS[item.serviceType]} {SERVICE_LABELS[item.serviceType]}
                  </span>
                  <div className="text-base font-bold text-blue-700">
                    ฿{(SERVICE_PRICES[item.serviceType][item.acSize] * item.quantity).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={() => setItems(prev => [...prev, newItem()])}
            className="w-full py-2.5 border-2 border-dashed border-blue-300 rounded-xl text-blue-600 text-sm font-medium hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
          >
            <span className="text-lg">+</span> เพิ่มรายการบริการ
          </button>
        </div>
      </section>

      {/* Distance */}
      <section className="bg-white rounded-2xl shadow-sm border border-blue-100 overflow-hidden">
        <div className="bg-blue-600 px-5 py-3 flex items-center gap-2">
          <span className="text-white text-lg">📍</span>
          <h2 className="text-white font-semibold text-base">ระยะทาง</h2>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {DISTANCES.map(d => (
              <button
                key={d}
                onClick={() => setDistance(d)}
                className={`py-2.5 px-3 rounded-xl border-2 text-sm font-medium transition-all ${
                  distance === d
                    ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm"
                    : "border-gray-200 bg-white text-gray-600 hover:border-blue-300"
                }`}
              >
                <div>{DISTANCE_LABELS[d]}</div>
                <div className={`text-xs font-semibold mt-0.5 ${distance === d ? "text-blue-600" : "text-gray-400"}`}>
                  {TRAVEL_COSTS[d] === 0 ? "ฟรี" : `+฿${TRAVEL_COSTS[d].toLocaleString()}`}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Info */}
      <section className="bg-white rounded-2xl shadow-sm border border-blue-100 overflow-hidden">
        <div className="bg-blue-600 px-5 py-3 flex items-center gap-2">
          <span className="text-white text-lg">👤</span>
          <h2 className="text-white font-semibold text-base">ข้อมูลลูกค้า</h2>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ชื่อ-นามสกุล <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={customer.name}
                onChange={e => setCustomer(p => ({ ...p, name: e.target.value }))}
                placeholder="กรอกชื่อ-นามสกุล"
                className={`w-full px-3 py-2.5 rounded-xl border-2 text-sm outline-none transition-colors ${
                  errors.name ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"
                }`}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                เบอร์โทรศัพท์ <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={customer.phone}
                onChange={e => setCustomer(p => ({ ...p, phone: e.target.value }))}
                placeholder="0XX-XXXXXXX"
                className={`w-full px-3 py-2.5 rounded-xl border-2 text-sm outline-none transition-colors ${
                  errors.phone ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"
                }`}
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ที่อยู่ / สถานที่บริการ <span className="text-red-500">*</span>
            </label>
            <textarea
              value={customer.address}
              onChange={e => setCustomer(p => ({ ...p, address: e.target.value }))}
              placeholder="กรอกที่อยู่หรือสถานที่ที่ต้องการให้บริการ"
              rows={2}
              className={`w-full px-3 py-2.5 rounded-xl border-2 text-sm outline-none transition-colors resize-none ${
                errors.address ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"
              }`}
            />
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                วันที่นัดหมาย <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={serviceDate}
                min={today}
                onChange={e => setServiceDate(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border-2 text-sm outline-none transition-colors ${
                  errors.serviceDate ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"
                }`}
              />
              {errors.serviceDate && <p className="text-red-500 text-xs mt-1">{errors.serviceDate}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                เวลานัดหมาย <span className="text-red-500">*</span>
              </label>
              <select
                value={serviceTime}
                onChange={e => setServiceTime(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border-2 text-sm outline-none transition-colors bg-white ${
                  errors.serviceTime ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"
                }`}
              >
                <option value="">-- เลือกเวลา --</option>
                {["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"].map(t => (
                  <option key={t} value={t}>{t} น.</option>
                ))}
              </select>
              {errors.serviceTime && <p className="text-red-500 text-xs mt-1">{errors.serviceTime}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* Price Summary */}
      <section className="bg-white rounded-2xl shadow-sm border border-blue-100 overflow-hidden">
        <div className="bg-blue-600 px-5 py-3 flex items-center gap-2">
          <span className="text-white text-lg">💰</span>
          <h2 className="text-white font-semibold text-base">สรุปค่าบริการ</h2>
        </div>
        <div className="p-5 space-y-2">
          {items.map((item, idx) => (
            <div key={item.id} className="flex justify-between text-sm text-gray-600">
              <span>
                {idx + 1}. {SERVICE_LABELS[item.serviceType]} ({SIZE_LABELS[item.acSize]})
                {item.quantity > 1 && <span className="text-gray-400"> ×{item.quantity}</span>}
              </span>
              <span className="font-medium text-gray-800">
                ฿{(SERVICE_PRICES[item.serviceType][item.acSize] * item.quantity).toLocaleString()}
              </span>
            </div>
          ))}
          <div className="flex justify-between text-sm text-gray-600">
            <span>ค่าเดินทาง ({DISTANCE_LABELS[distance]})</span>
            <span className="font-medium text-gray-800">
              {travelCost === 0 ? "ฟรี" : `฿${travelCost.toLocaleString()}`}
            </span>
          </div>
          <div className="pt-3 mt-2 border-t-2 border-dashed border-gray-200 flex justify-between items-center">
            <span className="font-bold text-gray-800 text-base">รวมทั้งหมด</span>
            <span className="font-bold text-2xl text-blue-700">฿{total.toLocaleString()}</span>
          </div>
        </div>
      </section>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        className="w-full py-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-lg rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-2"
      >
        <span>✅</span> ยืนยันการจอง
      </button>
    </div>
  )
}
