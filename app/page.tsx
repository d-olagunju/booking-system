'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type Service = { id: string; name: string; price: number; duration_minutes: number }

export default function BookingPage() {
  const [services, setServices] = useState<Service[]>([])
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [loading, setLoading] = useState(true)
  
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    async function fetchServices() {
      const { data } = await supabase.from('services').select('*')
      if (data) setServices(data)
      setLoading(false)
    }
    fetchServices()
  }, [])

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedService) return
    setIsSubmitting(true)

    const { error } = await supabase.from('bookings').insert({
      service_id: selectedService.id,
      customer_name: name,
      customer_phone: phone,
      booking_date: date,
      booking_time: time,
    })

    if (!error) {
      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, service: selectedService.name, date, time })
      })
      setSuccess(true)
      setName(''); setPhone(''); setDate(''); setTime('')
    } else {
      alert("Something went wrong.")
    }
    setIsSubmitting(false)
  }

  if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading...</div>

  if (success) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-center">
        <div className="text-6xl mb-6">🎉</div>
        <h1 className="text-4xl font-bold text-white mb-2">Booking Confirmed!</h1>
        <p className="text-slate-400 mb-8 max-w-md">Your appointment for <strong className="text-indigo-400">{selectedService?.name}</strong> has been scheduled. We will contact you shortly.</p>
        <button onClick={() => { setSuccess(false); setSelectedService(null); }} className="bg-indigo-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-indigo-500 transition-colors">
          Book Another Service
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Book Your Appointment</h1>
          <p className="text-slate-400 text-lg">Select a service below to get started.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Services List */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white mb-4">Available Services</h2>
            {services.map(service => (
              <div 
                key={service.id} 
                onClick={() => setSelectedService(service)}
                className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${selectedService?.id === service.id ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_20px_rgba(99,102,241,0.2)]' : 'border-slate-800 bg-slate-900 hover:border-slate-600'}`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-white text-lg">{service.name}</h3>
                    <p className="text-sm text-slate-400">{service.duration_minutes} mins</p>
                  </div>
                  <div className="font-bold text-indigo-400 text-xl">₦{service.price.toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Booking Form */}
          <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-2xl h-fit">
            <h2 className="text-xl font-bold text-white mb-6">Your Details</h2>
            
            {!selectedService ? (
              <div className="text-center py-16 text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
                <p>Select a service from the left.</p>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-5">
                <div className="bg-indigo-500/10 p-4 rounded-xl text-indigo-300 text-sm border border-indigo-500/20 mb-2">
                  Booking: <strong>{selectedService.name}</strong>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-400 mb-2">Full Name</label>
                  <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors" placeholder="e.g. John Doe" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-400 mb-2">Phone Number</label>
                  <input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors" placeholder="e.g. 08012345678" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-400 mb-2">Date</label>
                    <input required type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-400 mb-2">Time</label>
                    <input required type="time" value={time} onChange={e => setTime(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors" />
                  </div>
                </div>

                <button disabled={isSubmitting} type="submit" className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-500 transition-colors mt-4 shadow-lg shadow-indigo-500/25">
                  {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}