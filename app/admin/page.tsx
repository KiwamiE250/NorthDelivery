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
    <main className="page-shell">
      <div className="content-container">
        <section className="page-intro">
          <div className="intro-copy">
            <span className="eyebrow">Панель управления</span>
            <h1 className="page-title">Кабинет диспетчера</h1>
            <p className="page-lead">
              Управляйте входящими заявками, распределяйте груз по рейсам и контролируйте свободную вместимость.
            </p>
          </div>
          <div className="intro-aside">
            <span className="intro-aside-label">Рабочее пространство</span>
            <span className="intro-aside-value">Заявки и рейсы</span>
            <span className="intro-aside-note">Контроль загрузки по весу и объёму</span>
          </div>
        </section>

        <AdminDashboard
          initialOrders={pendingOrders}
          initialTrips={trips}
          allOrders={allOrders}
        />
      </div>
    </main>
  )
}
