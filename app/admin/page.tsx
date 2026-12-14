import { PrismaClient } from '../../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import AdminDashboard from '../components/AdminDashboard'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

export default async function AdminPage() {
  // Получаем только новые заявки для левой колонки
  const pendingOrders = await prisma.order.findMany({
    where: { status: 'PENDING' },
    orderBy: { createdAt: 'desc' },
  })
  
  // Получаем ВСЕ заявки, чтобы отфильтровать назначенные для правой колонки
  const allOrders = await prisma.order.findMany()
  
  // Получаем рейсы
  const trips = await prisma.trip.findMany({
    orderBy: { date: 'asc' },
  })

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Кабинет диспетчера</h1>
        <AdminDashboard 
          initialOrders={pendingOrders} 
          initialTrips={trips} 
          allOrders={allOrders} 
        />
      </div>
    </main>
  )
}