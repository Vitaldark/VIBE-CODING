import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'

let socketInstance = null

export function useSocket() {
  const socketRef = useRef(null)

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = io('/', { transports: ['websocket', 'polling'] })
    }
    socketRef.current = socketInstance
    return () => {}
  }, [])

  const on = (event, cb) => {
    socketRef.current?.on(event, cb)
    return () => socketRef.current?.off(event, cb)
  }

  const emit = (event, data) => socketRef.current?.emit(event, data)

  return { on, emit, socket: socketRef }
}
