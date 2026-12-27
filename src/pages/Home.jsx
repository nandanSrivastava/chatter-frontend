import { useEffect } from "react"
import MessageContainer from "../component/messages/MessageContainer"
import Sidebar from "../component/sidebar/Sidebar"
import useChat from "../zustand/useChat"

const Home = () => {
  const { people, selectedId, select, unread, markSeen } = useChat()
  const person = people.find((p) => p._id === selectedId) ?? null
  const waiting = Object.values(unread).reduce((sum, n) => sum + n, 0)

  useEffect(() => {
    document.title = waiting > 0 ? `(${waiting}) Chatter` : "Chatter"
    return () => {
      document.title = "Chatter"
    }
  }, [waiting])

  // What came in while this tab was in the background is read once you're back
  useEffect(() => {
    document.addEventListener("visibilitychange", markSeen)
    return () => document.removeEventListener("visibilitychange", markSeen)
  }, [markSeen])

  // On a phone the Back button closes the conversation instead of leaving the site
  useEffect(() => {
    const onPop = () => select(null)
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [select])

  const onPick = () => {
    if (!window.history.state?.chat) window.history.pushState({ ...window.history.state, chat: true }, "")
  }
  const onBack = () => (window.history.state?.chat ? window.history.back() : select(null))

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#0F172A]">
      <Sidebar hiddenOnPhone={!!person} onPick={onPick} />
      <MessageContainer person={person} onBack={onBack} />
    </div>
  )
}

export default Home
