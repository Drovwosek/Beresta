import { useEffect, useState, useRef } from 'react'

interface ToastProps {
  message: string
  duration?: number
  onClose: () => void
}

export function Toast({ message, duration = 2000, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false)
  const timersRef = useRef<number[]>([])

  useEffect(() => {
    // Clear any existing timers
    timersRef.current.forEach(timer => clearTimeout(timer))
    timersRef.current = []

    // Fade in
    const fadeInTimer = setTimeout(() => setIsVisible(true), 10)
    timersRef.current.push(fadeInTimer)

    // Auto close
    const autoCloseTimer = setTimeout(() => {
      setIsVisible(false)

      // Call onClose after fade out animation completes
      const closeTimer = setTimeout(onClose, 300)
      timersRef.current.push(closeTimer)
    }, duration)
    timersRef.current.push(autoCloseTimer)

    // Cleanup all timers on unmount
    return () => {
      timersRef.current.forEach(timer => clearTimeout(timer))
      timersRef.current = []
    }
  }, [duration, onClose])

  return (
    <div
      className={`fixed bottom-4 right-4 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ zIndex: 10000 }}
    >
      {message}
    </div>
  )
}
