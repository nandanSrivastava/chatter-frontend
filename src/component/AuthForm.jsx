import PropTypes from "prop-types"
import { useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { api } from "../lib/api"

/** Sign in and sign up: the same card with different fields. */
const AuthForm = ({ title, lead, path, fields, button, other }) => {
  const { setAuthUser } = useAuth()
  const [values, setValues] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      setAuthUser(await api(path, { method: "POST", body: values }))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="min-h-dvh w-full flex items-center justify-center bg-[#0F172A] p-4">
      <div className="w-full max-w-md bg-[#1E293B] rounded-xl border border-white/10 p-6 sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-violet-300">{title}</h1>
          <p className="text-gray-300 mt-2">{lead}</p>
        </div>
        <form onSubmit={submit} className="space-y-5">
          {fields.map(({ name, label, icon: Icon, hint, ...input }) => (
            <div key={name}>
              <label htmlFor={name} className="block text-sm text-gray-200 mb-1.5">{label}</label>
              <div className="relative">
                <Icon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" aria-hidden />
                <input
                  id={name}
                  name={name}
                  required
                  aria-describedby={hint ? `${name}-hint` : undefined}
                  className="w-full pl-11 pr-4 py-3 bg-[#0F172A]/60 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-300 border border-white/10"
                  value={values[name] ?? ""}
                  onChange={(e) => setValues({ ...values, [name]: e.target.value })}
                  {...input}
                />
              </div>
              {hint && <p id={`${name}-hint`} className="text-xs text-gray-400 mt-1.5">{hint}</p>}
            </div>
          ))}
          {error && <p role="alert" className="text-sm text-red-200 bg-red-500/15 border border-red-400/30 rounded-lg px-4 py-3">{error}</p>}
          <button type="submit" disabled={busy} className="w-full h-12 text-white font-semibold rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">
            {busy ? <><span className="loading loading-spinner loading-sm align-middle" aria-hidden /><span className="sr-only">Please wait</span></> : button}
          </button>
          <p className="text-center text-sm text-gray-300">
            {other.text} <Link to={other.to} className="text-violet-300 hover:text-white underline underline-offset-4 inline-block py-1">{other.link}</Link>
          </p>
        </form>
      </div>
    </main>
  )
}

AuthForm.propTypes = {
  title: PropTypes.string.isRequired,
  lead: PropTypes.string.isRequired,
  path: PropTypes.string.isRequired,
  fields: PropTypes.arrayOf(PropTypes.shape({ name: PropTypes.string.isRequired, label: PropTypes.string.isRequired, icon: PropTypes.elementType.isRequired })).isRequired,
  button: PropTypes.string.isRequired,
  other: PropTypes.shape({ text: PropTypes.string, to: PropTypes.string, link: PropTypes.string }).isRequired,
}

export default AuthForm
