// app/api/trips/route.ts
import { NextResponse } from 'next/server'
import { PrismaClient } from '../../../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

export async function POST(request: Request) {
  try {
    const { date } = await request.json()
    const newTrip = await prisma.trip.create({
      data: {
        date: new Date(date),
        maxWeight: 4000,
        maxVolume: 16,
        usedWeight: 0,
        usedVolume: 0,
      },
    })
    return NextResponse.json(newTrip)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create trip' }, { status: 500 })
  }
}