"use client"

import { useState } from "react"
import BookingForm from "./components/BookingForm"
import ConfirmationView from "./components/ConfirmationView"
import { BookingData } from "./lib/pricing"

export default function Home() {
  const [booking, setBooking] = useState<BookingData | null>(null)

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-50 to-blue-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 shadow-lg mb-4">
            <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-blue-900">ระบบจองบริการแอร์</h1>
          <p className="text-blue-600 mt-1 text-sm">ล้างแอร์ · ซ่อมแอร์ · ติดตั้งแอร์</p>
        </div>

        {booking ? (
          <ConfirmationView booking={booking} onNewBooking={() => setBooking(null)} />
        ) : (
          <BookingForm onConfirm={setBooking} />
        )}
      </div>
    </main>
  )
}
