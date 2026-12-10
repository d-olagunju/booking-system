import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  try {
    const { pin } = await req.json()

    // Use a simple environment variable PIN for now
    if (pin !== (process.env.ADMIN_PIN || '1234')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Fetch bookings and join the service name
    const { data: bookings, error } = await supabaseAdmin
      .from('bookings')
      .select('*, services(name, price)')
      .order('booking_date', { ascending: true })
      .order('booking_time', { ascending: true })

    if (error) throw error

    return NextResponse.json({ success: true, bookings })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}