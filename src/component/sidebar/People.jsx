import PropTypes from "prop-types"
import { useAuth } from "../../context/AuthContext"
import { useLive } from "../../context/SocketContext"
import { shortWhen } from "../../lib/time"
import useChat from "../../zustand/useChat"
import Avatar from "../Avatar"

const People = ({ search, onPick }) => {
  const { authUser } = useAuth()
  const { onlineUsers } = useLive()
  const { people, peopleState, selectedId, unread, select, loadPeople } = useChat()

  const wanted = search.trim().toLocaleLowerCase()
  const shown = wanted ? people.filter((p) => p.username.toLocaleLowerCase().includes(wanted)) : people

  if (peopleState === "loading") {
    return (
      <div className="flex-1 flex items-center justify-center" role="status">
        <span className="loading loading-spinner text-violet-300" aria-hidden />
        <span className="sr-only">Loading people</span>
      </div>
    )
  }
  if (peopleState === "failed") {
    return (
      <div className="flex-1 text-center text-gray-300 text-sm pt-8" role="alert">
        <p>The list couldn’t be loaded.</p>
        <button type="button" onClick={loadPeople} className="mt-3 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white">Try again</button>
      </div>
    )
  }
  if (shown.length === 0) {
    return <p className="flex-1 text-center text-gray-400 text-sm pt-8">{wanted ? `Nobody here is called “${search.trim()}”.` : "You’re the first one here. Ask a friend to join."}</p>
  }

  return (
    <ul className="flex-1 overflow-auto space-y-1 -mx-1 px-1 py-1">
      {shown.map((person) => {
        const online = onlineUsers.includes(person._id)
        const last = person.lastMessage
        const waiting = unread[person._id] ?? 0
        const selected = selectedId === person._id
        return (
          <li key={person._id}>
            <button
              type="button"
              aria-current={selected || undefined}
              onClick={() => {
                select(person._id)
                onPick()
              }}
              className={`w-full text-left flex items-center gap-3 p-3 rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300
                ${selected ? "bg-violet-500/20" : "hover:bg-white/5"}`}
            >
              <Avatar name={person.username} online={online} />
              <span className="flex-1 min-w-0">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-white font-semibold truncate">{person.username}</span>
                  {online && <span className="sr-only">, online</span>}
                  {last && <span className="text-xs text-gray-400 flex-shrink-0">{shortWhen(last.createdAt)}</span>}
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span className={`text-sm truncate ${waiting ? "text-white" : "text-gray-400"}`}>
                    {last ? `${last.senderId === authUser._id ? "You: " : ""}${last.message}` : "Say hello"}
                  </span>
                  {waiting > 0 && (
                    <span className="flex-shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-violet-600 text-white text-xs font-semibold flex items-center justify-center">
                      {waiting}<span className="sr-only"> new</span>
                    </span>
                  )}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

People.propTypes = { search: PropTypes.string.isRequired, onPick: PropTypes.func.isRequired }

export default People
