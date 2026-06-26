import { useState, useEffect } from 'react'

function Toast({ message, type, onDone }) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true)
      setTimeout(onDone, 300)
    }, 3000)
    return () => clearTimeout(timer)
  }, [onDone])

  const bgColor = type === 'error'
    ? 'bg-red-500/20 border-red-500/40 text-red-300'
    : type === 'success'
      ? 'bg-green-500/20 border-green-500/40 text-green-300'
      : 'bg-violet-500/20 border-violet-500/40 text-violet-300'

  return (
    <div className={`${exiting ? 'toast-exit' : 'toast-enter'} ${bgColor} border rounded-lg px-4 py-3 text-sm shadow-lg backdrop-blur-sm max-w-xs`}>
      {message}
    </div>
  )
}

export default Toast
