'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type Service = { id: string; name: string; price: number; duration_minutes: number }

export default function BookingPage() {
  const [services, setServices] = useState<Service[]>([])
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [loading, setLoading] = useState(true)
  
  // Form states
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    async function fetchServices() {
      const { data, error } = await supabase.from('services').select('*')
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
      // NEW: Send Telegram Notification to the Business Owner
      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name, 
          phone, 
          service: selectedService.name, 
          date, 
          time 
        })
      })

      setSuccess(true)
      setName('')
      setPhone('')
      setDate('')
      setTime('')
    } else {
      alert("Something went wrong. Please try again.")
    }
    setIsSubmitting(false)
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Booking Confirmed!</h1>
        <p className="text-gray-600 mb-8 max-w-md">Your appointment for {selectedService?.name} has been scheduled. We will contact you shortly to confirm.</p>
        <button onClick={() => { setSuccess(false); setSelectedService(null); }} className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-blue-700">
          Book Another Service
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Book Your Appointment</h1>
          <p className="text-gray-500 text-lg">Select a service below to get started.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Services List */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Available Services</h2>
            {services.map(service => (
              <div 
                key={service.id} 
                onClick={() => setSelectedService(service)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedService?.id === service.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-300'}`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">{service.name}</h3>
                    <p className="text-sm text-gray-500">{service.duration_minutes} mins</p>
                  </div>
                  <div className="font-bold text-blue-600 text-lg">₦{service.price.toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Booking Form */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-fit">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Your Details</h2>
            
            {!selectedService ? (
              <div className="text-center py-12 text-gray-400">
                <p>Please select a service from the left to continue.</p>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-4">
                <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800 mb-4">
                  Booking: <strong>{selectedService.name}</strong>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                  <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full border p-2 rounded text-gray-900" placeholder="e.g. John Doe" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
                  <input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full border p-2 rounded text-gray-900" placeholder="e.g. 08012345678" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Date</label>
                    <input required type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full border p-2 rounded text-gray-900" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Time</label>
                    <input required type="time" value={time} onChange={e => setTime(e.target.value)} className="w-full border p-2 rounded text-gray-900" />
                  </div>
                </div>

                <button disabled={isSubmitting} type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 mt-6">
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