import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { name, phone, service, date, time } = await req.json()

    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      const text = `📅 *New Booking Alert!*\n\n👤 *Name:* ${name}\n📞 *Phone:* ${phone}\n✂️ *Service:* ${service}\n⏰ *Time:* ${date} at ${time}`

      await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: text,
          parse_mode: 'Markdown'
        })
      }).catch(err => console.log("Telegram error", err))
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}