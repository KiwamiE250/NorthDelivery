import { NextResponse } from 'next/server'
import { PrismaClient } from '../../../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

export async function POST(request: Request) {
  try {
    const { orderId, newTripId } = await request.json()

    const order = await prisma.order.findUnique({ where: { id: Number(orderId) } })
    if (!order || order.status !== 'ASSIGNED' || !order.tripId) {
      return NextResponse.json({ error: 'Заявка не назначена на рейс' }, { status: 400 })
    }

    if (order.tripId === Number(newTripId)) {
      return NextResponse.json({ error: 'Заявка уже на этом рейсе' }, { status: 400 })
    }

    const oldTrip = await prisma.trip.findUnique({ where: { id: order.tripId } })
    const newTrip = await prisma.trip.findUnique({ where: { id: Number(newTripId) } })

    if (!oldTrip || !newTrip) {
      return NextResponse.json({ error: 'Рейс не найден' }, { status: 404 })
    }

    // Проверка лимитов на новом рейсе
    if (newTrip.usedWeight + order.totalWeight > newTrip.maxWeight) {
      return NextResponse.json({ error: 'На новом рейсе недостаточно места по весу' }, { status: 400 })
    }
    if (newTrip.usedVolume + order.totalVolume > newTrip.maxVolume) {
      return NextResponse.json({ error: 'На новом рейсе недостаточно места по объему' }, { status: 400 })
    }

    // Возвращаем место на старом рейсе
    await prisma.trip.update({
      where: { id: oldTrip.id },
      data: {
        usedWeight: Math.max(0, oldTrip.usedWeight - order.totalWeight),
        usedVolume: Math.max(0, oldTrip.usedVolume - order.totalVolume),
      },
    })

    // Занимаем место на новом рейсе
    await prisma.trip.update({
      where: { id: newTrip.id },
      data: {
        usedWeight: newTrip.usedWeight + order.totalWeight,
        usedVolume: newTrip.usedVolume + order.totalVolume,
      },
    })

    // Обновляем заявку
    await prisma.order.update({
      where: { id: order.id },
      data: { tripId: newTrip.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("ОШИБКА ПЕРЕНОСА:", error)
    return NextResponse.json({ error: 'Ошибка при переносе' }, { status: 500 })
  }
}