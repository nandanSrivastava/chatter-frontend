import PropTypes from "prop-types"
import { timeOf } from "../../lib/time"

const Message = ({ message, mine, from }) => (
  <li className={`chat ${mine ? "chat-end" : "chat-start"}`}>
    <div className={`chat-bubble text-white shadow-lg whitespace-pre-wrap [overflow-wrap:anywhere] ${mine ? "bg-violet-600" : "bg-[#334155]"}`}>
      <span className="sr-only">{mine ? "You" : from}: </span>
      {message.message}
    </div>
    <div className="chat-footer text-xs text-gray-400 mt-1">{timeOf(message.createdAt)}</div>
  </li>
)

Message.propTypes = {
  message: PropTypes.shape({ message: PropTypes.string.isRequired, createdAt: PropTypes.string.isRequired }).isRequired,
  mine: PropTypes.bool.isRequired,
  from: PropTypes.string.isRequired,
}

export default Message
