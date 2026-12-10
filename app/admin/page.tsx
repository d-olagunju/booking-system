'use client'
import { useState, useEffect } from 'react'

type Booking = {
  id: string
  customer_name: string
  customer_phone: string
  booking_date: string
  booking_time: string
  status: string
  services: { name: string; price: number }
}

export default function AdminDashboard() {
  const [pin, setPin] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function fetchBookings(adminPin: string) {
    setLoading(true)
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: adminPin })
      })
      
      const data = await res.json()
      
      if (data.success) {
        setBookings(data.bookings)
        setIsAuthenticated(true)
        setError('')
      } else {
        setError(data.error || 'Incorrect PIN')
      }
    } catch (err: any) {
      setError('Network error. Is the server running?')
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(bookingId: string, newStatus: string) {
    // Optimistic UI update
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b))
    
    await fetch('/api/admin/update-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin, bookingId, status: newStatus })
    })
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-sm">
          <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Business Owner Login</h1>
          {error && <p className="text-red-500 text-sm mb-4 text-center font-bold">{error}</p>}
          <input 
            type="password" 
            placeholder="Enter Admin PIN" 
            value={pin} 
            onChange={e => setPin(e.target.value)} 
            className="w-full border p-3 rounded mb-4 text-center text-xl tracking-widest text-gray-900" 
          />
          <button 
            onClick={() => fetchBookings(pin)} 
            disabled={loading}
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700"
          >
            {loading ? 'Checking...' : 'View Dashboard'}
          </button>
        </div>
      </div>
    )
  }

  const today = new Date().toISOString().split('T')[0]
  const todaysBookings = bookings.filter(b => b.booking_date === today && b.status === 'pending')

  return (
    <div className="p-8 max-w-7xl mx-auto text-gray-800 min-h-screen bg-gray-50">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Business Dashboard</h1>
        <button onClick={() => setIsAuthenticated(false)} className="text-sm text-gray-500 underline">Lock</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg text-center shadow-sm">
          <p className="text-sm text-blue-800 font-semibold mb-1">Total Bookings</p>
          <p className="text-4xl font-bold text-blue-900">{bookings.length}</p>
        </div>
        <div className="bg-green-50 border border-green-200 p-6 rounded-lg text-center shadow-sm">
          <p className="text-sm text-green-800 font-semibold mb-1">Pending Today</p>
          <p className="text-4xl font-bold text-green-900">{todaysBookings.length}</p>
        </div>
      </div>

      <h2 className="text-xl font-bold mb-4">All Appointments</h2>
      <div className="bg-white border rounded-lg overflow-hidden shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b font-semibold text-gray-700">Date & Time</th>
              <th className="p-4 border-b font-semibold text-gray-700">Customer</th>
              <th className="p-4 border-b font-semibold text-gray-700">Service</th>
              <th className="p-4 border-b font-semibold text-gray-700 text-center">Status</th>
              <th className="p-4 border-b font-semibold text-gray-700 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-gray-500">No bookings yet.</td></tr>
            ) : (
              bookings.map(booking => (
                <tr key={booking.id} className="border-b hover:bg-gray-50">
                  <td className="p-4">
                    <p className="font-bold">{booking.booking_date}</p>
                    <p className="text-sm text-gray-500">{booking.booking_time}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-bold">{booking.customer_name}</p>
                    <p className="text-sm text-gray-500">{booking.customer_phone}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-medium">{booking.services?.name}</p>
                    <p className="text-sm text-gray-500">₦{booking.services?.price?.toLocaleString()}</p>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                      booking.status === 'completed' ? 'bg-green-100 text-green-800' : 
                      booking.status === 'cancelled' ? 'bg-red-100 text-red-800' : 
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    {booking.status === 'pending' && (
                      <div className="flex justify-center gap-2">
                        <button onClick={() => updateStatus(booking.id, 'completed')} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-bold hover:bg-green-200">Complete</button>
                        <button onClick={() => updateStatus(booking.id, 'cancelled')} className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-bold hover:bg-red-200">Cancel</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}