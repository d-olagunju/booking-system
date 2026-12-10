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
  const [isDemo, setIsDemo] = useState(false) // NEW: Demo state
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function fetchBookings(adminPin: string) {
    setLoading(true)
    try {
      // Allow '0000' to bypass the real PIN check for the demo
      const isDemoPin = adminPin === '0000'
      const pinToSend = isDemoPin ? '1234' : adminPin // Use the real pin in the background for the demo

      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinToSend })
      })
      
      const data = await res.json()
      
      if (data.success) {
        setBookings(data.bookings)
        setIsAuthenticated(true)
        setIsDemo(isDemoPin)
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
    if (isDemo) {
      alert("This is a Demo account. Destructive actions are disabled.")
      return
    }

    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b))
    
    await fetch('/api/admin/update-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin, bookingId, status: newStatus })
    })
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-sm">
          <h1 className="text-2xl font-bold mb-2 text-center text-white">Business Login</h1>
          <p className="text-center text-slate-400 text-sm mb-6">Use PIN <strong className="text-indigo-400">0000</strong> for Demo Mode</p>
          {error && <p className="text-rose-500 text-sm mb-4 text-center font-bold">{error}</p>}
          <input 
            type="password" 
            placeholder="Enter Admin PIN" 
            value={pin} 
            onChange={e => setPin(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg mb-4 text-center text-xl tracking-widest text-white focus:outline-none focus:border-indigo-500 transition-colors" 
          />
          <button 
            onClick={() => fetchBookings(pin)} 
            disabled={loading}
            className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-500 transition-colors"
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
    <div className="p-8 min-h-screen bg-slate-950 text-slate-200">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Business Dashboard</h1>
            {isDemo && <span className="inline-block mt-2 bg-amber-500/20 text-amber-400 text-xs font-bold px-2 py-1 rounded border border-amber-500/30">DEMO MODE ACTIVE</span>}
          </div>
          <button onClick={() => setIsAuthenticated(false)} className="text-sm text-slate-400 hover:text-white underline transition-colors">Lock</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-lg">
            <p className="text-sm text-slate-400 font-semibold mb-1">Total Bookings</p>
            <p className="text-4xl font-bold text-white">{bookings.length}</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-lg">
            <p className="text-sm text-slate-400 font-semibold mb-1">Pending Today</p>
            <p className="text-4xl font-bold text-indigo-400">{todaysBookings.length}</p>
          </div>
        </div>

        <h2 className="text-xl font-bold mb-4 text-white">All Appointments</h2>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead className="bg-slate-950 border-b border-slate-800">
              <tr>
                <th className="p-4 font-semibold text-slate-400">Date & Time</th>
                <th className="p-4 font-semibold text-slate-400">Customer</th>
                <th className="p-4 font-semibold text-slate-400">Service</th>
                <th className="p-4 font-semibold text-slate-400 text-center">Status</th>
                <th className="p-4 font-semibold text-slate-400 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">No bookings yet.</td></tr>
              ) : (
                bookings.map(booking => (
                  <tr key={booking.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="p-4">
                      <p className="font-bold text-white">{booking.booking_date}</p>
                      <p className="text-sm text-slate-400">{booking.booking_time}</p>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-white">{booking.customer_name}</p>
                      <p className="text-sm text-slate-400">{booking.customer_phone}</p>
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-slate-200">{booking.services?.name}</p>
                      <p className="text-sm text-emerald-400">₦{booking.services?.price?.toLocaleString()}</p>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                        booking.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                        booking.status === 'cancelled' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
                        'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      {booking.status === 'pending' && (
                        <div className="flex justify-center gap-2">
                          <button onClick={() => updateStatus(booking.id, 'completed')} className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded hover:bg-indigo-500 hover:text-white transition-colors font-bold">Complete</button>
                          <button onClick={() => updateStatus(booking.id, 'cancelled')} className="text-xs bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1 rounded hover:bg-rose-500 hover:text-white transition-colors font-bold">Cancel</button>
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
    </div>
  )
}