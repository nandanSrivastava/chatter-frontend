import { create } from "zustand"
import { api } from "../lib/api"

const empty = {
  people: [],
  peopleState: "loading", // loading, ready, failed
  selectedId: null,
  messages: [],
  messagesState: "loading",
  more: false,
  unread: {},
  drafts: {}, // written but not sent, for each person
  outbox: [], // on their way, or not sent: { key, to, text, failed }
}

// The server knows a message by this, so trying again can't deliver it twice
const newKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`

let sending = false
let arrived = 0

const merge = (...lists) => [...new Map(lists.flat().map((m) => [m._id, m])).values()].sort((a, b) => (a._id < b._id ? -1 : 1))

/** Without the ones that have arrived: each message shows once, waiting or sent. */
const stillWaiting = (outbox, arrivedMessages) => {
  const keys = new Set(arrivedMessages.map((m) => m.key))
  return outbox.filter((m) => !keys.has(m.key))
}

const useChat = create((set, get) => ({
  ...empty,

  reset: () => set(empty),

  loadPeople: async () => {
    try {
      let people, before
      // A message that comes in meanwhile may be missing from the answer
      do {
        before = arrived
        people = await api("/users")
      } while (before !== arrived)
      set({ people, peopleState: "ready", unread: Object.fromEntries(people.map((p) => [p._id, p.unread])) })
      get().markSeen()
    } catch {
      if (get().people.length === 0) set({ peopleState: "failed" })
    }
  },

  select: (id) => {
    if (id === get().selectedId) return
    set({ selectedId: id, messages: [], messagesState: "loading", more: false })
    if (id) get().loadMessages()
  },

  /** The latest messages. Also after a lost connection, to fill in what was missed. */
  loadMessages: async () => {
    const id = get().selectedId
    if (!id) return
    try {
      const page = await api(`/messages/${id}`)
      // Another person may have been opened while this was on its way
      if (get().selectedId !== id) return
      const kept = get().messages
      // A gap bigger than one page: start again from the latest rather than hide it
      const joins = kept.length === 0 || !page.more || page.messages.some((m) => kept.some((k) => k._id === m._id))
      set({ messages: joins ? merge(kept, page.messages) : page.messages, outbox: stillWaiting(get().outbox, page.messages), more: kept.length && joins ? get().more : page.more, messagesState: "ready" })
      get().markSeen()
    } catch {
      if (get().selectedId === id && get().messages.length === 0) set({ messagesState: "failed" })
    }
  },

  loadOlder: async () => {
    const { selectedId: id, messages } = get()
    const page = await api(`/messages/${id}?before=${messages[0]._id}`)
    if (get().selectedId === id) set({ messages: merge(page.messages, get().messages), more: page.more })
  },

  /** The open conversation counts as read once it's really on the screen. */
  markSeen: async () => {
    const { selectedId: id, messages, messagesState, unread } = get()
    if (!unread[id] || messagesState !== "ready" || document.hidden) return
    const last = messages.findLast((m) => m.senderId === id)
    if (!last) return
    get().seen(id)
    // If this fails they're counted again next time, which is better than missed
    await api(`/messages/seen/${id}`, { method: "POST", body: { upTo: last._id } }).catch(() => {})
  },

  seen: (id) => set({ unread: { ...get().unread, [id]: 0 } }),

  draft: (to, text) => set({ drafts: { ...get().drafts, [to]: text } }),

  send: (to, text) => {
    set({ outbox: [...get().outbox, { key: newKey(), to, text, failed: false }] })
    get().sendNext()
  },

  retry: (key) => {
    set({ outbox: get().outbox.map((m) => (m.key === key ? { ...m, failed: false } : m)) })
    get().sendNext()
  },

  /** One at a time, so they arrive in the order they were written. */
  sendNext: async () => {
    const next = get().outbox.find((m) => !m.failed)
    if (sending || !next) return
    sending = true
    const mine = () => get().outbox.some((m) => m.key === next.key)
    try {
      const message = await api(`/messages/send/${next.to}`, { method: "POST", body: { message: next.text, key: next.key } })
      // Gone from the list if it already came over the live connection, or someone signed out
      if (mine()) get().receive(message, message.senderId)
    } catch (error) {
      if (mine()) set({ outbox: get().outbox.map((m) => (m.key === next.key ? { ...m, failed: error.message } : m)) })
    } finally {
      sending = false
      get().sendNext()
    }
  },

  /** A message of mine or for me, from this tab, another one, or the other person. */
  receive: (message, myId) => {
    arrived++
    const { people, selectedId, messages, messagesState, unread, outbox } = get()
    const mine = message.senderId === myId
    const otherId = mine ? message.receiverId : message.senderId
    const change = { outbox: stillWaiting(outbox, [message]) }

    // While the conversation is still loading it will come with the rest
    if (selectedId === otherId && messagesState === "ready") change.messages = merge(messages, [message])
    if (!mine) change.unread = { ...unread, [otherId]: (unread[otherId] ?? 0) + 1 }

    const person = people.find((p) => p._id === otherId)
    if (person) change.people = [{ ...person, lastMessage: message }, ...people.filter((p) => p !== person)]
    else get().loadPeople()
    set(change)
    get().markSeen()
  },
}))

export default useChat
