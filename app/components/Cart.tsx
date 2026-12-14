'use client'

import { useState } from 'react'

export default function Cart() {
  const [cart, setCart] = useState<{ [key: number]: number }>({})

  // Эта функция будет вызываться из карточек товаров
  const addToCart = (productId: number) => {
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }))
  }

  const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0)

  return (
    <div className="fixed bottom-8 right-8 bg-white p-4 rounded-xl shadow-2xl border border-gray-200">
      <h3 className="font-bold text-lg mb-2">Ваша заявка</h3>
      <p className="text-gray-600">Товаров в корзине: {totalItems}</p>
      <button className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
        Оформить заявку
      </button>
    </div>
  )
}