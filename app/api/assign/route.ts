import { NextResponse } from 'next/server'
import { PrismaClient } from '../../../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

export async function POST(request: Request) {
  try {
    const { orderId, tripId } = await request.json()

    const order = await prisma.order.findUnique({ where: { id: Number(orderId) } })
    const trip = await prisma.trip.findUnique({ where: { id: Number(tripId) } })

    if (!order || !trip) {
      return NextResponse.json({ error: 'Заявка или рейс не найдены' }, { status: 404 })
    }

    if (trip.usedWeight + order.totalWeight > trip.maxWeight) {
      return NextResponse.json({ error: 'Недостаточно места по весу на этом рейсе' }, { status: 400 })
    }
    if (trip.usedVolume + order.totalVolume > trip.maxVolume) {
      return NextResponse.json({ error: 'Недостаточно места по объему на этом рейсе' }, { status: 400 })
    }

    await prisma.order.update({
      where: { id: Number(orderId) },
      data: { status: 'ASSIGNED', tripId: Number(tripId) },
    })

    await prisma.trip.update({
      where: { id: Number(tripId) },
      data: {
        usedWeight: trip.usedWeight + order.totalWeight,
        usedVolume: trip.usedVolume + order.totalVolume,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Ошибка при назначении' }, { status: 500 })
  }
}