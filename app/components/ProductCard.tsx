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
    <div className="product-card">
      <div>
        <div className="product-image">
          {product.imageUrl ? (
            <Image 
              src={product.imageUrl} 
              alt={product.name} 
              fill 
              className="object-cover" 
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">Нет фото</div>
          )}
        </div>
        <h2 className="product-title">{product.name}</h2>
        <p className="product-unit">Единица: {product.unit}</p>
        <p className="product-price">{product.price} ₽</p>
        <p className="product-meta">Вес: {product.weightPerUnit} кг | Объем: {product.volumePerUnit} м³</p>
      </div>
      <button 
        onClick={() => onAddToCart(product.id)}
        className="mt-5 w-full bg-blue-600 text-white py-3 px-4"
      >
        Добавить в заявку
      </button>
    </div>
  )
}