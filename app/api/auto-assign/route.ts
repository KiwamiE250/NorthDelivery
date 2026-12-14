import { NextResponse } from 'next/server'
import { PrismaClient } from '../../../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json()

    const order = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order) return NextResponse.json({ error: 'Заявка не найдена' }, { status: 404 })

    // Ищем все рейсы, отсортированные по дате (ближайшие сначала)
    const trips = await prisma.trip.findMany({
      orderBy: { date: 'asc' },
    })

    // Ищем первый подходящий рейс
    const suitableTrip = trips.find(
      (trip) =>
        trip.usedWeight + order.totalWeight <= trip.maxWeight &&
        trip.usedVolume + order.totalVolume <= trip.maxVolume
    )

    if (!suitableTrip) {
      return NextResponse.json({ error: 'Нет подходящих рейсов. Попробуйте создать новый.' }, { status: 400 })
    }

    // Назначаем заявку
    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'ASSIGNED', tripId: suitableTrip.id },
    })

    // Обновляем остатки
    await prisma.trip.update({
      where: { id: suitableTrip.id },
      data: {
        usedWeight: suitableTrip.usedWeight + order.totalWeight,
        usedVolume: suitableTrip.usedVolume + order.totalVolume,
      },
    })

    return NextResponse.json({ success: true, tripDate: suitableTrip.date })
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка при подборе рейса' }, { status: 500 })
  }
}