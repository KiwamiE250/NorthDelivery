'use client'

import Image from 'next/image'

interface ProductCardProps {
  product: {
    id: number
    name: string
    price: number
    unit: string
    weightPerUnit: number
    volumePerUnit: number
    imageUrl: string | null
  }
  onAddToCart: (id: number) => void
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 flex flex-col justify-between">
      <div>
        <div className="relative w-full h-48 bg-gray-100 rounded-lg mb-4 overflow-hidden">
          {product.imageUrl ? (
            <Image 
              src={product.imageUrl} 
              alt={product.name} 
              fill 
              className="object-cover" 
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">Нет фото</div>
          )}
        </div>
        <h2 className="text-xl font-semibold text-gray-800">{product.name}</h2>
        <p className="text-sm text-gray-500 mb-2">Единица: {product.unit}</p>
        <p className="text-2xl font-bold text-blue-600 mb-1">{product.price} ₽</p>
        <p className="text-xs text-gray-400">Вес: {product.weightPerUnit} кг | Объем: {product.volumePerUnit} м³</p>
      </div>
      <button 
        onClick={() => onAddToCart(product.id)}
        className="mt-6 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
      >
        Добавить в заявку
      </button>
    </div>
  )
}