import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import DishCard from './components/DishCard'
import './App.css'

const API = 'http://localhost:3001'
const socket = io(API)

function App() {
  const [dishes, setDishes] = useState([])
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    // fetch dishes function
    const fetchDishes = () => {
      fetch(API + '/api/dishes')
        .then(res => res.json())
        .then(data => {
          setDishes(data)
          setLoading(false)
        })
        .catch(err => {
          console.log(err)
          setLoading(false)
        })
    }

    // fetch on mount
    fetchDishes()

    // socket events
    socket.on('connect', () => {
      setConnected(true)
      fetchDishes() // re-fetch on reconnect
    })
    socket.on('disconnect', () => setConnected(false))

    socket.on('dish:updated', (updated) => {
      setDishes(prev => prev.map(d =>
        d.dishId === updated.dishId ? updated : d
      ))
    })

    // full refresh for external db changes
    socket.on('dishes:refresh', (all) => {
      setDishes(all)
    })

    return () => {
      socket.off('dish:updated')
      socket.off('dishes:refresh')
      socket.off('connect')
      socket.off('disconnect')
    }
  }, [])

  async function handleToggle(dishId) {
    try {
      const res = await fetch(`${API}/api/dishes/${dishId}/toggle`, {
        method: 'PATCH'
      })
      const updated = await res.json()
      setDishes(prev => prev.map(d =>
        d.dishId === updated.dishId ? updated : d
      ))
    } catch (err) {
      console.log(err)
      alert('Could not update dish')
    }
  }

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <div className="spinner"></div>
          Loading dishes...
        </div>
      </div>
    )
  }

  const publishedCount = dishes.filter(d => d.isPublished).length

  return (
    <div className="app">
      <header className="header">
        <h1>Dish Dashboard</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span className="connection-status">
            {connected && <span className="live-dot"></span>}
            {connected ? 'Live' : 'Offline'}
          </span>
          <span className="dish-count">
            {publishedCount}/{dishes.length} published
          </span>
        </div>
      </header>

      <div className="dish-grid">
        {dishes.map(dish => (
          <DishCard
            key={dish.dishId}
            dish={dish}
            onToggle={handleToggle}
          />
        ))}
      </div>
    </div>
  )
}

export default App
