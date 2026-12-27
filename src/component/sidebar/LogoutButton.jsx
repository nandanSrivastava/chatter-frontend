import { useState } from "react"
import toast from "react-hot-toast"
import { BiLogOut } from "react-icons/bi"
import { useAuth } from "../../context/AuthContext"
import { api } from "../../lib/api"

const LogoutButton = () => {
  const { setAuthUser } = useAuth()
  const [busy, setBusy] = useState(false)

  const signOut = async () => {
    setBusy(true)
    try {
      await api("/auth/logout", { method: "POST" })
      setAuthUser(null)
    } catch (error) {
      // The session would still be open, so don't pretend otherwise
      toast.error(error.message)
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={busy}
      aria-label="Sign out"
      title="Sign out"
      className="p-2.5 text-gray-300 hover:text-white rounded-lg hover:bg-white/5 border border-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
    >
      {busy ? <span className="loading loading-spinner loading-xs block" aria-hidden /> : <BiLogOut size={20} />}
    </button>
  )
}

export default LogoutButton
