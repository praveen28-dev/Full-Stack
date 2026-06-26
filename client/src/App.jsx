import { useState, useEffect, useCallback, useRef } from 'react'
import { io } from 'socket.io-client'
import DishCard from './components/DishCard'
import SkeletonCard from './components/SkeletonCard'
import Toast from './components/Toast'

const API = 'http://localhost:3001'
const socket = io(API)

function App() {
  const [dishes, setDishes] = useState([])
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)
  const [toasts, setToasts] = useState([])
  const [highlightedId, setHighlightedId] = useState(null)
  const toastId = useRef(0)

  // push a toast
  const addToast = useCallback((message, type = 'info') => {
    const id = ++toastId.current
    setToasts(prev => [...prev, { id, message, type }])
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  // highlight a card briefly
  function flashCard(dishId) {
    setHighlightedId(dishId)
    setTimeout(() => setHighlightedId(null), 1000)
  }

  useEffect(() => {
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
          addToast('Failed to load dishes', 'error')
        })
    }

    fetchDishes()

    socket.on('connect', () => {
      setConnected(true)
      fetchDishes()
    })
    socket.on('disconnect', () => setConnected(false))

    // single dish update from toggle
    socket.on('dish:updated', (updated) => {
      setDishes(prev => prev.map(d =>
        d.dishId === updated.dishId ? updated : d
      ))
    })

    // full refresh from external db change
    socket.on('dishes:refresh', (all) => {
      setDishes(prev => {
        // find which dish changed
        for (const dish of all) {
          const old = prev.find(d => d.dishId === dish.dishId)
          if (old && old.isPublished !== dish.isPublished) {
            flashCard(dish.dishId)
            addToast(`"${dish.dishName}" was ${dish.isPublished ? 'published' : 'unpublished'} externally`, 'info')
          }
        }
        return all
      })
    })

    return () => {
      socket.off('dish:updated')
      socket.off('dishes:refresh')
      socket.off('connect')
      socket.off('disconnect')
    }
  }, [addToast])

  // optimistic toggle
  async function handleToggle(dishId) {
    // save old state for rollback
    const prevDishes = [...dishes]
    const dish = dishes.find(d => d.dishId === dishId)
    if (!dish) return false

    // optimistic update
    setDishes(prev => prev.map(d =>
      d.dishId === dishId ? { ...d, isPublished: d.isPublished ? 0 : 1 } : d
    ))

    try {
      const res = await fetch(`${API}/api/dishes/${dishId}/toggle`, { method: 'PATCH' })
      if (!res.ok) throw new Error('request failed')
      return true
    } catch (err) {
      console.log(err)
      // rollback
      setDishes(prevDishes)
      addToast('Could not update dish', 'error')
      return false
    }
  }

  // simulate an external backend change
  function simulateExternalChange() {
    if (dishes.length === 0) return
    const randomDish = dishes[Math.floor(Math.random() * dishes.length)]

    // directly hit the toggle API to simulate "someone else" changing it
    fetch(`${API}/api/dishes/${randomDish.dishId}/toggle`, { method: 'PATCH' })
      .then(() => {
        addToast(`Simulated external change on "${randomDish.dishName}"`, 'success')
      })
      .catch(() => addToast('Simulation failed', 'error'))
  }

  const publishedCount = dishes.filter(d => d.isPublished).length

  return (
    <div className="min-h-screen text-gray-100">
      <div className="max-w-6xl mx-auto px-5 py-8">

        {/* header */}
        <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              Dish Dashboard
            </h1>
            <p className="text-[var(--color-muted)] text-sm mt-1">Manage your menu in real-time</p>
          </div>
          <div className="flex items-center gap-3">
            {/* connection indicator */}
            <span className="flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
              <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
              {connected ? 'Live' : 'Offline'}
            </span>
            {/* counter */}
            <span className="text-xs text-[var(--color-muted)] bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
              {publishedCount}/{dishes.length} published
            </span>
          </div>
        </div>

        {/* grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {dishes.map(dish => (
              <DishCard
                key={dish.dishId}
                dish={dish}
                onToggle={handleToggle}
                highlighted={highlightedId === dish.dishId}
              />
            ))}
          </div>
        )}
      </div>

      {/* floating simulate button */}
      <button
        onClick={simulateExternalChange}
        className="fixed bottom-6 right-6 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg shadow-violet-500/20 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Simulate External Change
      </button>

      {/* toast container */}
      <div className="fixed top-5 right-5 space-y-2 z-50">
        {toasts.map(t => (
          <Toast
            key={t.id}
            message={t.message}
            type={t.type}
            onDone={() => removeToast(t.id)}
          />
        ))}
      </div>
    </div>
  )
}

export default App
