import { PrismaClient } from '../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import ProductList from './components/ProductList'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

export default async function Home() {
  const products = await prisma.product.findMany()

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10 text-center relative">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Доставка грузов в северные улусы</h1>
          <p className="text-gray-600">Выберите товары для формирования заявки</p>
          <a href="/track" className="absolute top-0 right-0 text-blue-600 font-medium hover:underline">
            Отследить заявку
          </a>
        </header>
        
        {/* Передаем товары в клиентский компонент */}
        <ProductList initialProducts={products} />
      </div>
    </main>
  )
}