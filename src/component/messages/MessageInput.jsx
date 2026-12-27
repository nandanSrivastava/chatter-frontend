import PropTypes from "prop-types"
import { useLayoutEffect, useRef } from "react"
import { BsSend } from "react-icons/bs"
import useChat from "../../zustand/useChat"

const MessageInput = ({ person }) => {
  const send = useChat((s) => s.send)
  const draft = useChat((s) => s.draft)
  const text = useChat((s) => s.drafts[person._id] ?? "")
  const box = useRef(null)

  // As tall as what's written, up to the limit set below
  useLayoutEffect(() => {
    const el = box.current
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
  }, [text])

  const submit = (e) => {
    e.preventDefault()
    const message = text.trim()
    if (!message) return
    send(person._id, message)
    draft(person._id, "")
  }

  // Enter sends and Shift+Enter starts a new line. While a Hindi or Chinese
  // keyboard is offering words, Enter only picks one.
  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e)
  }

  return (
    <form className="p-3 md:p-4 bg-[#1E293B]/60 border-t border-white/5" onSubmit={submit}>
      <div className="flex items-end gap-2 max-w-4xl mx-auto">
        <textarea
          ref={box}
          rows={1}
          autoComplete="off"
          enterKeyHint="send"
          maxLength={2000}
          aria-label={`Message to ${person.username}`}
          className="flex-1 min-w-0 max-h-40 resize-none px-4 py-3 bg-[#0F172A]/60 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-300 border border-white/10 placeholder:text-gray-400"
          placeholder="Type a message"
          value={text}
          onChange={(e) => draft(person._id, e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button type="submit" aria-label="Send" disabled={!text.trim()} className="p-[15px] rounded-xl text-white bg-violet-600 hover:bg-violet-700 disabled:bg-white/10 disabled:text-gray-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">
          <BsSend size={20} aria-hidden />
        </button>
      </div>
    </form>
  )
}

MessageInput.propTypes = { person: PropTypes.shape({ _id: PropTypes.string.isRequired, username: PropTypes.string.isRequired }).isRequired }

export default MessageInput
