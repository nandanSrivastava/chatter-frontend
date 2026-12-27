import useServer from "../zustand/useServer"

const ServerNotice = () => {
  const waking = useServer((s) => s.waking)
  return (
    <div role="status" className="fixed inset-x-0 top-3 z-[60] flex justify-center px-4 pointer-events-none">
      {waking && (
        <p className="flex items-center gap-3 bg-[#1E293B] text-gray-100 text-sm border border-white/15 shadow-xl rounded-xl px-4 py-3">
          <span className="loading loading-spinner loading-sm text-violet-300" aria-hidden />
          The server was asleep and is waking up. This can take a minute.
        </p>
      )}
    </div>
  )
}

export default ServerNotice
