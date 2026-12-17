import { PrismaClient } from '../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import ProductList from './components/ProductList'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

export default async function Home() {
  const products = await prisma.product.findMany()

  return (
    <main className="page-shell">
      <div className="content-container">
        <section className="page-intro">
          <div className="intro-copy">
            <span className="eyebrow">Надёжная доставка</span>
            <h1 className="page-title">Доставка грузов в северные улусы</h1>
            <p className="page-lead">
              Выберите товары, добавьте нестандартный груз при необходимости и оформите заявку.
              Информация о весе и объёме поможет подобрать подходящий рейс.
            </p>
          </div>
          <div className="intro-aside">
            <span className="intro-aside-label">Сервис перевозок</span>
            <span className="intro-aside-value">Якутск → Северные улусы</span>
            <span className="intro-aside-note">Заявки и рейсы в одном месте</span>
          </div>
        </section>

        <ProductList initialProducts={products} />
      </div>
    </main>
  )
}
