import PropTypes from "prop-types"
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import { useAuth } from "../../context/AuthContext"
import { dayOf } from "../../lib/time"
import useChat from "../../zustand/useChat"
import Message from "./Message"

const NEAR_THE_END = 120

const Messages = ({ person }) => {
  const { authUser } = useAuth()
  const { messages, messagesState, more, outbox, loadMessages, loadOlder, retry } = useChat()
  const [loadingOlder, setLoadingOlder] = useState(false)
  const waiting = outbox.filter((m) => m.to === person._id)
  const newest = waiting[waiting.length - 1]?.key
  const box = useRef(null)
  const list = useRef(null)
  const before = useRef({ first: null, last: null, height: 0, atEnd: true })

  // New messages scroll into view, unless you're reading further up. Older ones
  // are put in above without moving what you're looking at.
  useLayoutEffect(() => {
    const el = box.current
    const first = messages[0]?._id ?? null
    const last = messages[messages.length - 1]
    const was = before.current
    if (was.first && first !== was.first && last?._id === was.last) el.scrollTop += el.scrollHeight - was.height
    else if (last && last._id !== was.last && (was.atEnd || last.senderId === authUser._id)) el.scrollTop = el.scrollHeight
    before.current = { ...was, first, last: last?._id ?? null, height: el.scrollHeight }
  }, [messages, authUser._id])

  // What you just wrote is always shown
  useLayoutEffect(() => {
    if (newest) box.current.scrollTop = box.current.scrollHeight
  }, [newest])

  // The keyboard opening, the writing box growing or a "Not sent" line mustn't
  // push the latest message out of sight
  useEffect(() => {
    const el = box.current
    const watch = new ResizeObserver(() => {
      if (before.current.atEnd) el.scrollTop = el.scrollHeight
    })
    watch.observe(el)
    watch.observe(list.current)
    return () => watch.disconnect()
  }, [])

  const onScroll = () => {
    const el = box.current
    before.current.atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_THE_END
  }

  const showOlder = async () => {
    setLoadingOlder(true)
    try {
      await loadOlder()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoadingOlder(false)
    }
  }

  return (
    // A scrolling area has to be reachable by keyboard
    <div ref={box} onScroll={onScroll} tabIndex={0} role="log" aria-label={`Messages with ${person.username}`} className="px-4 flex-1 overflow-auto py-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-300">
      {messagesState === "loading" && (
        <div className="flex items-center justify-center h-full">
          <span className="loading loading-spinner text-violet-300" aria-hidden />
          <span className="sr-only">Loading messages</span>
        </div>
      )}
      {messagesState === "failed" && (
        <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-3" role="alert">
          <p>These messages couldn’t be loaded.</p>
          <button type="button" onClick={loadMessages} className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white">Try again</button>
        </div>
      )}
      {messagesState === "ready" && messages.length === 0 && waiting.length === 0 && (
        <p className="flex items-center justify-center h-full text-gray-300 text-center">No messages yet. Say hello to {person.username}.</p>
      )}
      {more && messages.length > 0 && (
        <div className="text-center pb-4">
          <button type="button" disabled={loadingOlder} onClick={showOlder} className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/15 text-white">
            {loadingOlder ? "Loading…" : "Show older messages"}
          </button>
        </div>
      )}
      <ul ref={list} className="space-y-2">
        {messages.map((message, i) => {
          const day = dayOf(message.createdAt)
          return (
            <Fragment key={message._id}>
              {(i === 0 || dayOf(messages[i - 1].createdAt) !== day) && <li className="text-center text-xs text-gray-400 py-2">{day}</li>}
              <Message message={message} mine={message.senderId === authUser._id} from={person.username} />
            </Fragment>
          )
        })}
        {waiting.map((message) => (
          <li key={`waiting-${message.key}`} className="chat chat-end">
            <div className="chat-bubble text-white bg-violet-600 whitespace-pre-wrap [overflow-wrap:anywhere]">{message.text}</div>
            <div className="chat-footer text-xs text-gray-300 mt-1 text-right">
              {message.failed
                ? <span role="alert">Not sent. {message.failed} <button type="button" onClick={() => retry(message.key)} className="underline underline-offset-4 text-white font-semibold p-1">Send again</button></span>
                : "Sending…"}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

Messages.propTypes = { person: PropTypes.shape({ _id: PropTypes.string.isRequired, username: PropTypes.string.isRequired }).isRequired }

export default Messages
