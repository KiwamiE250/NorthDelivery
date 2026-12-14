import { PrismaClient } from '../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

async function main() {
  // Очищаем базу перед заполнением (чтобы не было дублей)
  await prisma.order.deleteMany()
  await prisma.trip.deleteMany()
  await prisma.product.deleteMany()

  // Добавляем товары из задания
      await prisma.product.createMany({
    data: [
      {
        name: 'Масло Sunny Gold',
        price: 800,
        unit: 'ящик',
        weightPerUnit: 12,
        volumePerUnit: 0.04,
        imageUrl: '/images/butter.jpg',
      },
      {
        name: 'Яйца',
        price: 120,
        unit: 'десяток',
        weightPerUnit: 0.75,
        volumePerUnit: 0.005,
        imageUrl: '/images/eggs.jpg',
      },
      // Блок с "Нестандартным грузом" мы удалили
    ],
  })

  console.log('База данных успешно заполнена товарами!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })