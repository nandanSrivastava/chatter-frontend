import useServer from "../zustand/useServer"

const SLOW_AFTER = 4_000
const GIVE_UP_AFTER = 100_000
const TRY_AGAIN_AFTER = 3_000

const wait = (ms) => new Promise((done) => setTimeout(done, ms))

let onSignedOut = () => {}
export const whenSignedOut = (listener) => {
  onSignedOut = listener
}

let slow = 0
const showSlow = (change) => {
  slow += change
  useServer.setState({ waking: slow > 0 })
}

/**
 * Calls the server and returns its answer, or throws an Error whose message can
 * be shown as it is. While the server wakes up, the hosting answers in its place
 * (not in JSON): nothing has been done with the request then, so it's sent again.
 */
export const api = async (path, { method = "GET", body } = {}) => {
  const started = Date.now()
  let marked = false
  const timer = setTimeout(() => {
    marked = true
    showSlow(1)
  }, SLOW_AFTER)

  try {
    for (;;) {
      let res
      try {
        res = await fetch(`/api${path}`, {
          method,
          headers: body ? { "Content-Type": "application/json" } : undefined,
          body: body ? JSON.stringify(body) : undefined,
        })
      } catch {
        throw new Error("No connection. Check your internet and try again.")
      }

      const isJson = res.headers.get("content-type")?.includes("application/json")
      const data = isJson ? await res.json().catch(() => null) : null
      if (res.ok && data) return data

      const stillWaking = res.status === 502 || res.status === 503 || (res.ok && !data)
      if (stillWaking && Date.now() - started < GIVE_UP_AFTER) {
        await wait(TRY_AGAIN_AFTER)
        continue
      }
      if (res.status === 401 && path !== "/auth/login") onSignedOut()
      const error = new Error(data?.message || "The server can’t be reached right now. Please try again later.")
      error.status = res.status
      throw error
    }
  } finally {
    clearTimeout(timer)
    if (marked) showSlow(-1)
  }
}
