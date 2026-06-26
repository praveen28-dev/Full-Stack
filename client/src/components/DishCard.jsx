import { useState } from 'react'

function DishCard({ dish, onToggle, highlighted }) {
  const [rollingBack, setRollingBack] = useState(false)

  async function handleToggle() {
    const success = await onToggle(dish.dishId)
    if (!success) {
      setRollingBack(true)
      setTimeout(() => setRollingBack(false), 500)
    }
  }

  const published = !!dish.isPublished

  return (
    <div className={`
      group rounded-xl overflow-hidden border border-[var(--color-border)]
      bg-[var(--color-card)] hover:bg-[var(--color-card-hover)]
      transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/20
      ${!published ? 'opacity-50 hover:opacity-75' : ''}
      ${highlighted ? 'card-highlight' : ''}
    `}>
      {/* image */}
      <div className="h-48 overflow-hidden">
        <img
          src={dish.imageUrl}
          alt={dish.dishName}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            e.target.src = `https://placehold.co/400x300/1a1a22/6b6b80?text=${encodeURIComponent(dish.dishName)}`
          }}
        />
      </div>

      {/* body */}
      <div className="p-4">
        <h3 className="text-white font-semibold text-base mb-3">{dish.dishName}</h3>
        <div className="flex items-center justify-between">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
            published
              ? 'bg-green-500/10 text-green-400 border-green-500/25'
              : 'bg-red-500/10 text-red-400 border-red-500/20'
          }`}>
            {published ? 'Published' : 'Draft'}
          </span>

          {/* toggle switch */}
          <div
            className={`toggle-track ${published ? 'on' : 'off'} ${rollingBack ? 'rolling-back' : ''}`}
            onClick={handleToggle}
            role="switch"
            aria-checked={published}
          >
            <div className={`toggle-knob ${published ? 'on' : 'off'}`} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default DishCard
