'use client'

import { useState } from 'react'

interface CheckoutFormProps {
  cart: { [key: number]: number }
  customCargos: any[]
  products: any[]
  onClose: () => void
}

export default function CheckoutForm({ cart, customCargos, products, onClose }: CheckoutFormProps) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Считаем итоги
  let totalWeight = 0
  let totalVolume = 0
  let totalPrice = 0

  // 1. Считаем обычные товары
  Object.entries(cart).forEach(([id, qty]) => {
    const product = products.find((p) => p.id === Number(id))
    if (product) {
      totalWeight += product.weightPerUnit * qty
      totalVolume += product.volumePerUnit * qty
      totalPrice += product.price * qty
    }
  })

  // 2. Считаем нестандартные грузы
  customCargos.forEach((cargo) => {
    totalWeight += Number(cargo.weight)
    totalVolume += Number(cargo.volume)
    // Стоимость нестандартного груза рассчитывается по тарифу доставки (в данном случае 0, но может быть логика)
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          phone,
          address,
          totalWeight,
          totalVolume,
          totalPrice,
        }),
      })

      if (res.ok) {
        alert('Заявка успешно создана!')
        onClose()
      } else {
        alert('Ошибка при создании заявки')
      }
    } catch (error) {
      alert('Ошибка сети')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-gray-900">Оформление заявки</h2>
        
        <div className="mb-4 text-sm text-gray-700 space-y-1 bg-gray-50 p-3 rounded-lg">
          <p>Итого вес: <span className="font-bold text-black">{totalWeight.toFixed(2)} кг</span></p>
          <p>Итого объем: <span className="font-bold text-black">{totalVolume.toFixed(3)} м³</span></p>
          <p>Стоимость товаров: <span className="font-bold text-black">{totalPrice} ₽</span></p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Имя</label>
            <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md p-2 text-gray-900 placeholder-gray-400" placeholder="Иван Иванов"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Телефон</label>
            <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md p-2 text-gray-900 placeholder-gray-400" placeholder="+7 (999) 123-45-67"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Адрес</label>
            <input required type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md p-2 text-gray-900 placeholder-gray-400" placeholder="г. Якутск, ул. Ленина, д. 1"/>
          </div>
          
          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300">Отмена</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {isSubmitting ? 'Отправка...' : 'Отправить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}