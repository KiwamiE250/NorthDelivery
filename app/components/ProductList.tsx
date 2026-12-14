'use client'

import { useState } from 'react'
import ProductCard from './ProductCard'
import CheckoutForm from './CheckoutForm'
import CustomCargoModal from './CustomCargoModal'

export default function ProductList({ initialProducts }: { initialProducts: any[] }) {
  const [cart, setCart] = useState<{ [key: number]: number }>({})
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isCargoModalOpen, setIsCargoModalOpen] = useState(false)
  const [customCargos, setCustomCargos] = useState<any[]>([])

  const addToCart = (id: number) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  }

  const handleAddCustomCargo = (cargo: any) => {
    const newCargo = { ...cargo, id: Date.now() * -1, isCustom: true }
    setCustomCargos([...customCargos, newCargo])
  }

  let totalItems = 0
  let eggsCount = 0

  Object.entries(cart).forEach(([id, qty]) => {
    totalItems += qty
    const product = initialProducts.find(p => p.id === Number(id))
    if (product?.name === 'Яйца') {
      eggsCount += qty * 10
    }
  })
  totalItems += customCargos.length

  // Защита от ошибки "reading map": если товаров нет, показываем заглушку
  if (!initialProducts || !Array.isArray(initialProducts)) {
    return <div className="text-center text-red-500 font-bold">Ошибка загрузки товаров. Проверьте базу данных.</div>
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {initialProducts.map((product) => (
          <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
        ))}
      </div>

      <div className="mt-8 text-center">
        <button 
          onClick={() => setIsCargoModalOpen(true)}
          className="bg-white text-blue-600 border border-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors"
        >
          + Добавить нестандартный груз
        </button>
      </div>

      {/* Плашка корзины */}
      <div className="fixed bottom-8 right-8 bg-white p-5 rounded-xl shadow-2xl border border-gray-200 w-64">
        <h3 className="font-bold text-xl mb-2 text-gray-900">Ваша заявка</h3>
        <p className="text-gray-700 mb-1">Позиций: <span className="font-bold">{totalItems}</span></p>
        {eggsCount > 0 && (
          <p className="text-sm text-gray-600 mb-1">
            Яиц всего: <span className="font-bold text-yellow-600">{eggsCount} шт.</span>
          </p>
        )}
        {customCargos.length > 0 && (
          <p className="text-sm text-gray-600 mb-3">
            Свой груз: <span className="font-bold text-blue-600">{customCargos.length} шт.</span>
          </p>
        )}
        
        <button 
          onClick={() => setIsCheckoutOpen(true)}
          disabled={totalItems === 0}
          className="w-full mt-2 bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          Оформить заявку
        </button>
      </div>

      {isCheckoutOpen && (
        <CheckoutForm 
          cart={cart} 
          customCargos={customCargos}
          products={initialProducts} 
          onClose={() => setIsCheckoutOpen(false)} 
        />
      )}
      {isCargoModalOpen && (
        <CustomCargoModal onClose={() => setIsCargoModalOpen(false)} onAdd={handleAddCustomCargo} />
      )}
    </>
  )
}