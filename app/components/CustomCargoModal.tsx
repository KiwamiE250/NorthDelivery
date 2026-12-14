'use client'

import { useState } from 'react'

interface CustomCargoModalProps {
  onClose: () => void
  onAdd: (cargo: { name: string, weight: number, volume: number }) => void
}

export default function CustomCargoModal({ onClose, onAdd }: CustomCargoModalProps) {
  const [name, setName] = useState('')
  const [weight, setWeight] = useState('')
  const [volume, setVolume] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !weight || !volume) return
    onAdd({ name, weight: Number(weight), volume: Number(volume) })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md">
        <h2 className="text-xl font-bold mb-4 text-gray-900">Добавить свой груз</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Название груза</label>
            <input required type="text" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full border rounded-md p-2 text-gray-900" placeholder="Например: Запчасти" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Вес (кг)</label>
            <input required type="number" step="0.1" value={weight} onChange={e => setWeight(e.target.value)} className="mt-1 block w-full border rounded-md p-2 text-gray-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Объем (м³)</label>
            <input required type="number" step="0.001" value={volume} onChange={e => setVolume(e.target.value)} className="mt-1 block w-full border rounded-md p-2 text-gray-900" />
          </div>
          <div className="flex gap-4 pt-2">
            <button type="button" onClick={onClose} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300">Отмена</button>
            <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Добавить</button>
          </div>
        </form>
      </div>
    </div>
  )
}