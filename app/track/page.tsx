'use client'

import { useState } from 'react'

export default function TrackOrder() {
  const [orderId, setOrderId] = useState('')
  const [orderData, setOrderData] = useState<any>(null)
  const [error, setError] = useState('')

  const checkStatus = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setOrderData(null)

    const res = await fetch(`/api/orders/${orderId}`)
    
    if (res.ok) {
      const data = await res.json()
      setOrderData(data)
    } else {
      setError('Заявка с таким номером не найдена')
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">Отслеживание заявки</h1>
        
        <form onSubmit={checkStatus} className="flex gap-2 mb-6">
          <input 
            type="number" 
            placeholder="Номер заявки" 
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="border border-gray-300 rounded-md p-2 flex-1 text-gray-900 focus:ring-blue-500 focus:border-blue-500"
            required
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium">
            Найти
          </button>
        </form>

        {error && <p className="text-red-600 text-center font-medium bg-red-50 p-2 rounded">{error}</p>}

        {orderData && (
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <h2 className="font-bold text-gray-900 mb-2">Заявка №{orderData.id}</h2>
            <p className="text-sm text-gray-700"><span className="font-semibold">Клиент:</span> {orderData.customerName}</p>
            <p className="text-sm text-gray-700 mt-1">
              <span className="font-semibold">Статус:</span>{' '}
              <span className={`font-bold ${orderData.status === 'PENDING' ? 'text-orange-600' : orderData.status === 'ASSIGNED' ? 'text-green-600' : 'text-gray-600'}`}>
                {orderData.status === 'PENDING' ? 'В обработке' : orderData.status === 'ASSIGNED' ? 'Назначена на рейс' : 'Отменена'}
              </span>
            </p>
            {orderData.trip && (
              <p className="text-sm text-gray-700 mt-1">
                <span className="font-semibold">Дата отправления:</span> {new Date(orderData.trip.date).toLocaleDateString()}
              </p>
            )}
            <p className="text-sm text-gray-700 mt-1"><span className="font-semibold">Вес:</span> {orderData.totalWeight.toFixed(2)} кг</p>
            <p className="text-sm text-gray-700 mt-1"><span className="font-semibold">Стоимость:</span> {orderData.totalPrice} ₽</p>
          </div>
        )}
      </div>
    </main>
  )
}