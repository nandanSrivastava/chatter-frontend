import PropTypes from "prop-types"
import { IoClose, IoSearch } from "react-icons/io5"

const SearchInput = ({ value, onChange }) => (
  <div className="flex items-center bg-[#0F172A]/40 rounded-xl p-1 ring-1 ring-white/10 focus-within:ring-2 focus-within:ring-violet-300">
    <IoSearch className="w-5 h-5 m-2 text-gray-400" aria-hidden />
    <input
      type="text"
      aria-label="Search people"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search people"
      className="w-full min-w-0 bg-transparent text-white py-2 pr-2 focus:outline-none placeholder:text-gray-400"
    />
    {value && (
      <button type="button" aria-label="Clear search" onClick={() => onChange("")} className="p-2 hover:bg-white/5 rounded-lg mr-1">
        <IoClose className="w-4 h-4 text-gray-300" />
      </button>
    )}
  </div>
)

SearchInput.propTypes = { value: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired }

export default SearchInput
