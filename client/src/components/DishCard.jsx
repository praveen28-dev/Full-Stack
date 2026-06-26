import { useState } from 'react'

function DishCard({ dish, onToggle }) {
  const [toggling, setToggling] = useState(false)

  async function handleClick() {
    setToggling(true)
    await onToggle(dish.dishId)
    setToggling(false)
  }

  return (
    <div className={`dish-card ${!dish.isPublished ? 'unpublished' : ''}`}>
      <div className="img-wrapper">
        <img
          src={dish.imageUrl}
          alt={dish.dishName}
          loading="lazy"
        />
      </div>
      <div className="card-body">
        <h3>{dish.dishName}</h3>
        <div className="card-footer">
          <span className={`badge ${dish.isPublished ? 'published' : 'draft'}`}>
            {dish.isPublished ? 'Published' : 'Draft'}
          </span>
          <button
            className={`toggle-btn ${dish.isPublished ? 'unpublish' : 'publish'}`}
            onClick={handleClick}
            disabled={toggling}
          >
            {toggling ? '...' : dish.isPublished ? 'Unpublish' : 'Publish'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DishCard
