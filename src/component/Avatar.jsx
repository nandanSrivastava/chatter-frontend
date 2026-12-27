import PropTypes from "prop-types"

// Dark enough for white letters
const COLOURS = ["#6d28d9", "#be185d", "#0f766e", "#b45309", "#1d4ed8", "#15803d", "#a21caf", "#b91c1c"]

const Avatar = ({ name, online = false, className = "w-12 h-12" }) => {
  const letters = name.split(" ").filter(Boolean).slice(0, 2).map((word) => [...word][0]).join("").toUpperCase()
  const colour = COLOURS[[...name].reduce((sum, letter) => sum + letter.codePointAt(0), 0) % COLOURS.length]
  return (
    <span className={`relative flex-shrink-0 inline-flex items-center justify-center rounded-full font-semibold text-white ${className}`} style={{ backgroundColor: colour }} aria-hidden>
      {letters}
      {online && <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 ring-2 ring-[#1E293B] rounded-full" />}
    </span>
  )
}

Avatar.propTypes = { name: PropTypes.string.isRequired, online: PropTypes.bool, className: PropTypes.string }

export default Avatar
