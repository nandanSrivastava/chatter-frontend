import PropTypes from "prop-types"
import { useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { useLive } from "../../context/SocketContext"
import Avatar from "../Avatar"
import LogoutButton from "./LogoutButton"
import People from "./People"
import SearchInput from "./SearchInput"

/** On a phone this is the first screen, and a conversation opens over it. */
const Sidebar = ({ hiddenOnPhone, onPick }) => {
  const { authUser } = useAuth()
  const { connected } = useLive()
  const [search, setSearch] = useState("")

  return (
    <aside aria-label="People" className={`${hiddenOnPhone ? "hidden md:flex" : "flex"} w-full md:w-[320px] md:min-w-[320px] bg-[#1E293B] p-4 flex-col gap-4 md:border-r border-white/5`}>
      <div className="flex items-center gap-3">
        <Avatar name={authUser.username} />
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-violet-300 truncate">{authUser.username}</h1>
          <p className="text-sm text-gray-400" role="status">{connected ? "Online" : "Connecting…"}</p>
        </div>
        <LogoutButton />
      </div>
      <SearchInput value={search} onChange={setSearch} />
      <People search={search} onPick={onPick} />
    </aside>
  )
}

Sidebar.propTypes = { hiddenOnPhone: PropTypes.bool.isRequired, onPick: PropTypes.func.isRequired }

export default Sidebar
