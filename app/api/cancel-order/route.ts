import { NextResponse } from 'next/server'
import { PrismaClient } from '../../../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json()

    const order = await prisma.order.findUnique({ where: { id: Number(orderId) } })
    
    if (!order || order.status !== 'ASSIGNED' || !order.tripId) {
      return NextResponse.json({ error: 'Можно отменить только назначенную заявку' }, { status: 400 })
    }

    const trip = await prisma.trip.findUnique({ where: { id: order.tripId } })
    if (!trip) return NextResponse.json({ error: 'Рейс не найден' }, { status: 404 })

    await prisma.trip.update({
      where: { id: trip.id },
      data: {
        usedWeight: Math.max(0, trip.usedWeight - order.totalWeight),
        usedVolume: Math.max(0, trip.usedVolume - order.totalVolume),
      },
    })

    await prisma.order.update({
      where: { id: Number(orderId) },
      data: { status: 'CANCELLED', tripId: null },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("ОШИБКА ОТМЕНЫ:", error)
    return NextResponse.json({ error: 'Ошибка при отмене' }, { status: 500 })
  }
}