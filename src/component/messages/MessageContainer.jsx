import PropTypes from "prop-types"
import { IoArrowBack } from "react-icons/io5"
import { TiMessages } from "react-icons/ti"
import { useLive } from "../../context/SocketContext"
import Avatar from "../Avatar"
import MessageInput from "./MessageInput"
import Messages from "./Messages"

const MessageContainer = ({ person, onBack }) => {
  const { onlineUsers } = useLive()

  if (!person) {
    return (
      <main className="hidden md:flex flex-1 flex-col items-center justify-center gap-6 bg-[#1E293B]/40 text-center px-8">
        <span className="p-6 bg-violet-500/10 rounded-full ring-1 ring-white/10"><TiMessages className="text-7xl text-violet-300" aria-hidden /></span>
        <div>
          <h2 className="text-3xl font-bold text-violet-300">Welcome to Chatter</h2>
          <p className="text-gray-300 mt-1">Choose someone on the left to start talking.</p>
        </div>
      </main>
    )
  }

  const online = onlineUsers.includes(person._id)
  return (
    <main className="flex-1 min-w-0 flex flex-col bg-[#1E293B]/40">
      <header className="bg-[#1E293B]/80 px-4 md:px-6 py-3 shadow-lg border-b border-white/5 flex items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back to people" className="md:hidden p-2 -ml-2 text-gray-100 rounded-lg hover:bg-white/5">
          <IoArrowBack size={24} />
        </button>
        <Avatar name={person.username} online={online} className="w-10 h-10" />
        <div className="min-w-0">
          <h2 className="text-white font-semibold text-lg truncate">{person.username}</h2>
          <p className={`text-xs ${online ? "text-emerald-400" : "text-gray-400"}`}>{online ? "Online" : "Offline"}</p>
        </div>
      </header>
      {/* A new person starts with an empty box and at the latest message */}
      <Messages key={`messages-${person._id}`} person={person} />
      <MessageInput key={`input-${person._id}`} person={person} />
    </main>
  )
}

MessageContainer.propTypes = { person: PropTypes.shape({ _id: PropTypes.string, username: PropTypes.string }), onBack: PropTypes.func.isRequired }

export default MessageContainer
