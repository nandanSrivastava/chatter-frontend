import PropTypes from "prop-types"
import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { io } from "socket.io-client"
import notificationSound from "../assets/sounds/notification.mp3"
import { api } from "../lib/api"
import useChat from "../zustand/useChat"
import { useAuth } from "./AuthContext"

const SocketContext = createContext()

export const useLive = () => useContext(SocketContext)

const RETRY_AFTER = 5_000

export const SocketContextProvider = ({ children }) => {
  const { authUser } = useAuth()
  const myId = authUser?._id
  const [connected, setConnected] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState([])

  useEffect(() => {
    if (!myId) return
    let closed = false
    let socket = null
    let timer = null
    const { receive, seen, loadPeople, loadMessages } = useChat.getState()

    // A ticket is short-lived, so each attempt starts by asking for a new one
    const connect = async () => {
      const again = () => {
        clearTimeout(timer)
        if (!closed) timer = setTimeout(connect, RETRY_AFTER)
      }
      try {
        const { url, ticket } = await api("/auth/socket", { method: "POST" })
        if (closed) return
        socket?.close()
        socket = io(url || window.location.origin, { auth: { ticket }, reconnection: false, forceNew: true })
      } catch {
        return again()
      }
      socket.on("connect", () => {
        setConnected(true)
        // Anything sent while this was down
        loadPeople()
        loadMessages()
      })
      socket.on("getOnlineUsers", (ids) => {
        setOnlineUsers(ids)
        const { people, peopleState } = useChat.getState()
        const known = new Set(people.map((p) => p._id))
        if (peopleState === "ready" && ids.some((id) => id !== myId && !known.has(id))) loadPeople()
      })
      socket.on("newMessage", (message) => {
        receive(message, myId)
        // Browsers refuse sound until the page has been touched
        if (message.senderId !== myId) new Audio(notificationSound).play().catch(() => {})
      })
      // Read in another tab
      socket.on("seen", ({ from }) => seen(from))
      socket.on("disconnect", () => {
        if (closed) return
        setConnected(false)
        setOnlineUsers([])
        again()
      })
      socket.on("connect_error", again)
    }

    loadPeople()
    connect()
    return () => {
      closed = true
      clearTimeout(timer)
      socket?.close()
      setConnected(false)
      setOnlineUsers([])
    }
  }, [myId])

  const value = useMemo(() => ({ connected, onlineUsers }), [connected, onlineUsers])
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}

SocketContextProvider.propTypes = { children: PropTypes.node.isRequired }
