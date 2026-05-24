"use client"

import {
  BookingData,
  SERVICE_LABELS, SIZE_LABELS, SERVICE_PRICES,
  DISTANCE_LABELS,
} from "../lib/pricing"

interface Props {
  booking: BookingData
  onNewBooking: () => void
}

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-")
  const months = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."]
  return `${parseInt(d)} ${months[parseInt(m) - 1]} ${parseInt(y) + 543}`
}

function formatCreatedAt(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()+543} ${pad(d.getHours())}:${pad(d.getMinutes())} น.`
}

export default function ConfirmationView({ booking, onNewBooking }: Props) {
  const handlePrint = () => window.print()

  return (
    <div className="space-y-5">
      {/* Success Banner */}
      <div className="bg-green-50 border-2 border-green-400 rounded-2xl p-6 text-center shadow-sm">
        <div className="text-5xl mb-3">✅</div>
        <h2 className="text-xl font-bold text-green-800 mb-1">จองบริการสำเร็จ!</h2>
        <p className="text-green-600 text-sm">ระบบได้รับการจองของท่านเรียบร้อยแล้ว</p>
        <div className="mt-4 inline-block bg-white border-2 border-green-400 rounded-xl px-6 py-3">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">หมายเลขการจอง</p>
          <p className="text-2xl font-bold text-blue-700 tracking-widest">{booking.bookingNumber}</p>
          <p className="text-xs text-gray-400 mt-1">สร้างเมื่อ {formatCreatedAt(booking.createdAt)}</p>
        </div>
      </div>

      {/* Booking Detail Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-blue-100 overflow-hidden" id="booking-receipt">
        <div className="bg-blue-600 px-5 py-3">
          <h2 className="text-white font-semibold text-base">รายละเอียดการจอง</h2>
        </div>

        {/* Customer */}
        <div className="p-5 border-b border-gray-100">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">ข้อมูลลูกค้า</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <div className="flex gap-2">
              <span className="text-gray-400 w-20 shrink-0">ชื่อ:</span>
              <span className="font-semibold text-gray-800">{booking.customer.name}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-gray-400 w-20 shrink-0">โทร:</span>
              <span className="font-semibold text-gray-800">{booking.customer.phone}</span>
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <span className="text-gray-400 w-20 shrink-0">ที่อยู่:</span>
              <span className="font-semibold text-gray-800">{booking.customer.address}</span>
            </div>
          </div>
        </div>

        {/* Appointment */}
        <div className="p-5 border-b border-gray-100">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">วันเวลานัดหมาย</h3>
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 rounded-xl px-4 py-2 text-center">
              <p className="text-xs text-blue-500 font-medium">วันที่</p>
              <p className="text-blue-800 font-bold text-sm">{formatDate(booking.serviceDate)}</p>
            </div>
            <div className="bg-blue-100 rounded-xl px-4 py-2 text-center">
              <p className="text-xs text-blue-500 font-medium">เวลา</p>
              <p className="text-blue-800 font-bold text-sm">{booking.serviceTime} น.</p>
            </div>
            <div className="bg-gray-100 rounded-xl px-4 py-2 text-center">
              <p className="text-xs text-gray-500 font-medium">ระยะทาง</p>
              <p className="text-gray-700 font-bold text-sm">{DISTANCE_LABELS[booking.distance]}</p>
            </div>
          </div>
        </div>

        {/* Services */}
        <div className="p-5 border-b border-gray-100">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">รายการบริการ</h3>
          <div className="space-y-2">
            {booking.items.map((item, idx) => (
              <div key={item.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-2.5">
                <div className="text-sm">
                  <span className="font-semibold text-gray-800">
                    {idx + 1}. {SERVICE_LABELS[item.serviceType]}
                  </span>
                  <span className="text-gray-500 ml-2">– {SIZE_LABELS[item.acSize]}</span>
                  {item.quantity > 1 && (
                    <span className="text-gray-400 ml-1">×{item.quantity}</span>
                  )}
                </div>
                <span className="font-bold text-gray-800 text-sm">
                  ฿{(SERVICE_PRICES[item.serviceType][item.acSize] * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="p-5">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">สรุปราคา</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>ค่าบริการรวม</span>
              <span className="font-medium">฿{booking.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>ค่าเดินทาง ({DISTANCE_LABELS[booking.distance]})</span>
              <span className="font-medium">
                {booking.travelCost === 0 ? "ฟรี" : `฿${booking.travelCost.toLocaleString()}`}
              </span>
            </div>
            <div className="pt-3 border-t-2 border-dashed border-gray-200 flex justify-between items-center">
              <span className="font-bold text-gray-800 text-base">รวมทั้งหมด</span>
              <span className="font-bold text-3xl text-blue-700">฿{booking.total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 no-print">
        <button
          onClick={handlePrint}
          className="py-3.5 bg-white border-2 border-blue-300 text-blue-700 font-semibold rounded-2xl hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 text-sm"
        >
          🖨️ พิมพ์ใบจอง
        </button>
        <button
          onClick={onNewBooking}
          className="py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl transition-colors flex items-center justify-center gap-2 text-sm"
        >
          ➕ จองรายการใหม่
        </button>
      </div>
    </div>
  )
}
