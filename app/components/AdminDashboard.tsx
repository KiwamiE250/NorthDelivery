'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminDashboard({ initialOrders, initialTrips, allOrders }: { initialOrders: any[], initialTrips: any[], allOrders: any[] }) {
  const [orders, setOrders] = useState(initialOrders)
  const [trips, setTrips] = useState(initialTrips)
  const [newTripDate, setNewTripDate] = useState('')
  const router = useRouter()

  // 1. Создание нового рейса
  const createTrip = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTripDate) return

    const res = await fetch('/api/trips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: newTripDate }),
    })

    if (res.ok) {
      const newTrip = await res.json()
      setTrips([...trips, newTrip])
      setNewTripDate('')
      router.refresh()
    } else {
      alert('Ошибка при создании рейса')
    }
  }

  // 2. Ручное назначение заявки на рейс
  const assignOrder = async (orderId: number, tripId: number) => {
    const res = await fetch('/api/assign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, tripId }),
    })

    if (res.ok) {
      alert('Заявка успешно назначена!')
      setOrders(orders.filter((o) => o.id !== orderId))
      router.refresh()
    } else {
      const error = await res.json()
      alert(error.error || 'Ошибка при назначении')
    }
  }

  // 3. Автоматический подбор рейса
  const autoAssignOrder = async (orderId: number) => {
    const res = await fetch('/api/auto-assign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    })

    if (res.ok) {
      const data = await res.json()
      alert(`Заявка автоматически назначена на ближайший рейс: ${new Date(data.tripDate).toLocaleDateString()}`)
      setOrders(orders.filter((o) => o.id !== orderId))
      router.refresh()
    } else {
      const error = await res.json()
      alert(error.error || 'Ошибка при подборе рейса')
    }
  }

  // 4. Отмена заявки (возврат остатков)
  const cancelOrder = async (orderId: number) => {
    if (!confirm('Вы уверены, что хотите отменить заявку и вернуть место на рейсе?')) return

    const res = await fetch('/api/cancel-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    })

    if (res.ok) {
      alert('Заявка отменена. Место возвращено на рейс.')
      router.refresh()
    } else {
      alert('Ошибка при отмене')
    }
  }

  // 5. Перенос заявки на другой рейс
  const moveOrder = async (orderId: number, newTripId: number) => {
    if (!confirm('Перенести заявку на выбранный рейс?')) return

    const res = await fetch('/api/move-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, newTripId }),
    })

    if (res.ok) {
      alert('Заявка успешно перенесена!')
      router.refresh()
    } else {
      const error = await res.json()
      alert(error.error || 'Ошибка при переносе')
    }
  }

  return (
    <div className="admin-grid">
      {/* ЛЕВАЯ КОЛОНКА: Новые заявки */}
      <div className="admin-panel">
        <h2 className="admin-panel-title">Новые заявки ({orders.length})</h2>
        <div className="space-y-4">
          {orders.length === 0 && <p className="text-gray-600">Нет новых заявок</p>}
          {orders.map((order) => (
            <div key={order.id} className="admin-order-card">
              <p className="admin-order-name">{order.customerName}</p>
              <p className="admin-order-meta">{order.phone} | {order.address}</p>
              <p className="admin-order-details">
                Вес: <span className="font-semibold">{order.totalWeight.toFixed(2)} кг</span>, 
                Объем: <span className="font-semibold">{order.totalVolume.toFixed(3)} м³</span>
              </p>
              <p className="admin-order-details">Стоимость: <span className="font-semibold">{order.totalPrice} ₽</span></p>
              
              <div className="admin-actions">
                {/* Кнопка автоподбора */}
                <button
                  onClick={() => autoAssignOrder(order.id)}
                  className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 font-bold px-3 py-1.5 rounded border border-blue-300 transition-colors"
                >
                  ⚡ Подобрать рейс
                </button>

                {/* Кнопки ручного назначения */}
                {trips.map((trip) => (
                  <button
                    key={trip.id}
                    onClick={() => assignOrder(order.id, trip.id)}
                    className="text-xs bg-white hover:bg-gray-100 text-blue-700 font-medium px-3 py-1.5 rounded border border-blue-300 transition-colors"
                  >
                    На рейс {new Date(trip.date).toLocaleDateString()}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ПРАВАЯ КОЛОНКА: Рейсы */}
      <div className="admin-panel">
        <h2 className="admin-panel-title">Рейсы</h2>
        
        {/* Форма создания рейса */}
        <form onSubmit={createTrip} className="flex flex-col sm:flex-row gap-3 mb-6">
          <input 
            type="date" 
            value={newTripDate} 
            onChange={(e) => setNewTripDate(e.target.value)}
            className="border p-3 text-sm flex-1"
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-3">
            Создать рейс
          </button>
        </form>

        <div className="space-y-4">
          {trips.map((trip) => {
            const freeWeight = trip.maxWeight - trip.usedWeight
            const freeVolume = trip.maxVolume - trip.usedVolume
            
            // Находим назначенные на этот рейс заявки
            const tripOrders = allOrders.filter(o => o.tripId === trip.id)
            
            return (
              <div key={trip.id} className="admin-trip-card">
                <div className="flex justify-between items-center mb-2">
                  <p className="admin-order-name">Рейс от {new Date(trip.date).toLocaleDateString()}</p>
                  <span className="trip-free">
                    Свободно: {freeWeight.toFixed(0)} кг / {freeVolume.toFixed(2)} м³
                  </span>
                </div>
                
                {/* Полоска загрузки */}
                <div className="trip-progress">
                  <div 
                    className="trip-progress-fill" 
                    style={{ width: `${Math.min((trip.usedWeight / trip.maxWeight) * 100, 100)}%` }}
                  ></div>
                </div>

                {/* Список заявок, назначенных на этот рейс */}
                {tripOrders.length > 0 && (
                  <div className="admin-assigned-list">
                    <p className="text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Загружено:</p>
                    <ul className="space-y-1">
                      {tripOrders.map(o => (
                        <li key={o.id} className="admin-assigned-item">
                          <span>{o.customerName}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500 font-medium">{o.totalWeight.toFixed(1)} кг</span>
                            
                            {/* Выпадающий список для переноса на другой рейс */}
                            <select 
                              onChange={(e) => {
                                if (e.target.value) moveOrder(o.id, Number(e.target.value));
                                e.target.value = '';
                              }}
                              className="text-xs border border-gray-300 rounded p-1 text-gray-700 bg-white"
                            >
                              <option value="">Перенести...</option>
                              {trips.filter(t => t.id !== trip.id).map(t => (
                                <option key={t.id} value={t.id}>
                                  Рейс {new Date(t.date).toLocaleDateString()}
                                </option>
                              ))}
                            </select>

                            <button 
                              onClick={() => cancelOrder(o.id)}
                              className="text-red-500 hover:text-red-700 text-xs font-bold px-2 py-1 bg-red-50 rounded transition-colors"
                              title="Отменить заявку и вернуть место"
                            >
                              ✕
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}