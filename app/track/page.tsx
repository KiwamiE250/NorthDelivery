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
    <main className="page-shell track-layout">
      <section className="track-card">
        <span className="eyebrow">Информация о перевозке</span>
        <h1 className="track-title">Отслеживание заявки</h1>
        <p className="track-description">
          Введите номер заявки, чтобы посмотреть её текущий статус и информацию о рейсе.
        </p>

        <form onSubmit={checkStatus} className="flex flex-col sm:flex-row gap-3 mb-5">
          <input
            type="number"
            placeholder="Номер заявки"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="border p-3 flex-1 text-sm"
            required
          />
          <button type="submit" className="bg-blue-600 text-white px-5 py-3 font-semibold">
            Найти заявку
          </button>
        </form>

        {error && <p className="text-red-600 text-center text-sm font-semibold bg-red-50 border border-red-100 p-3 rounded-lg">{error}</p>}

        {orderData && (
          <div className="track-result">
            <h2 className="font-bold text-gray-900 mb-3">Заявка №{orderData.id}</h2>
            <p className="text-sm text-gray-700"><span className="font-semibold">Клиент:</span> {orderData.customerName}</p>
            <p className="text-sm text-gray-700 mt-2">
              <span className="font-semibold">Статус:</span>{' '}
              <span className={`font-bold ${orderData.status === 'PENDING' ? 'text-orange-600' : orderData.status === 'ASSIGNED' ? 'text-green-700' : 'text-gray-600'}`}>
                {orderData.status === 'PENDING' ? 'В обработке' : orderData.status === 'ASSIGNED' ? 'Назначена на рейс' : 'Отменена'}
              </span>
            </p>
            {orderData.trip && (
              <p className="text-sm text-gray-700 mt-2">
                <span className="font-semibold">Дата отправления:</span> {new Date(orderData.trip.date).toLocaleDateString()}
              </p>
            )}
            <p className="text-sm text-gray-700 mt-2"><span className="font-semibold">Вес:</span> {orderData.totalWeight.toFixed(2)} кг</p>
            <p className="text-sm text-gray-700 mt-2"><span className="font-semibold">Стоимость:</span> {orderData.totalPrice} ₽</p>
          </div>
        )}
      </section>
    </main>
  )
}
