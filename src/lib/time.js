const clock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" })
const day = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" })
const longDay = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })

const sameDay = (a, b) => a.toDateString() === b.toDateString()

export const timeOf = (date) => clock.format(new Date(date))

/** For the list of people: a time today, otherwise a date. */
export const shortWhen = (date) => (sameDay(new Date(date), new Date()) ? timeOf(date) : day.format(new Date(date)))

export const dayOf = (date) => {
  const then = new Date(date)
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (sameDay(then, new Date())) return "Today"
  return sameDay(then, yesterday) ? "Yesterday" : longDay.format(then)
}
