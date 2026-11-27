import { useEffect, useRef, useCallback } from 'react'
import { io } from 'socket.io-client'

let socketInstance = null

function getSocket() {
  if (!socketInstance) {
    socketInstance = io('/', { transports: ['websocket', 'polling'] })
  }
  return socketInstance
}

export function useSocket() {
  const socketRef = useRef(null)

  useEffect(() => {
    socketRef.current = getSocket()
  }, [])

  const on = useCallback((event, cb) => {
    const s = getSocket()
    s.on(event, cb)
    return () => s.off(event, cb)
  }, [])

  const emit = useCallback((event, data) => {
    getSocket().emit(event, data)
  }, [])

  return { on, emit, socket: socketRef }
}
