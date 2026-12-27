import PropTypes from "prop-types"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { api, whenSignedOut } from "../lib/api"
import useChat from "../zustand/useChat"

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

const remembered = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user"))
    return user?._id && user.username ? user : null
  } catch {
    return null
  }
}

export const AuthContextProvider = ({ children }) => {
  const [authUser, setUser] = useState(remembered)

  const setAuthUser = useCallback((user) => {
    try {
      if (user) localStorage.setItem("user", JSON.stringify(user))
      else localStorage.removeItem("user")
    } catch {
      // Storage can be blocked. You stay signed in until the page is closed.
    }
    if (!user) useChat.getState().reset()
    setUser(user)
  }, [])

  useEffect(() => {
    whenSignedOut(() => setAuthUser(null))
    // Signed out, or in as someone else, in another tab
    const onStorage = (event) => {
      if (event.key !== "user" && event.key !== null) return
      useChat.getState().reset()
      setUser(remembered())
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [setAuthUser])

  // What the browser remembers may be old: the session decides
  useEffect(() => {
    if (remembered()) api("/auth/me").then(setAuthUser).catch(() => {})
  }, [setAuthUser])

  const value = useMemo(() => ({ authUser, setAuthUser }), [authUser, setAuthUser])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

AuthContextProvider.propTypes = { children: PropTypes.node.isRequired }
