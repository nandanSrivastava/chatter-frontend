import { create } from "zustand"

/** True while an answer is taking long, which on the free hosting means it was asleep. */
const useServer = create(() => ({ waking: false }))

export default useServer
