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
      <div className="catalog-grid">
        {initialProducts.map((product) => (
          <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
        ))}
      </div>

      <div className="mt-8 text-center">
        <button 
          onClick={() => setIsCargoModalOpen(true)}
          className="secondary-action px-6 py-3"
        >
          + Добавить нестандартный груз
        </button>
      </div>

      {/* Плашка корзины */}
      <div className="cart-panel fixed bottom-6 right-6 z-30 p-5 w-72">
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
          className="w-full mt-2 bg-blue-600 text-white py-3 px-4 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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