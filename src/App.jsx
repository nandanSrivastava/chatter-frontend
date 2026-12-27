import { Toaster } from "react-hot-toast"
import { Navigate, Route, Routes } from "react-router-dom"
import ServerNotice from "./component/ServerNotice"
import { useAuth } from "./context/AuthContext"
import Home from "./pages/Home"
import Login from "./pages/Login"
import SignUp from "./pages/SignUp"

const App = () => {
  const { authUser } = useAuth()
  return (
    <>
      <Routes>
        {/* Keyed, so nothing of one person is left when another signs in */}
        <Route path="/" element={authUser ? <Home key={authUser._id} /> : <Navigate to="/login" replace />} />
        <Route path="/login" element={authUser ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/signup" element={authUser ? <Navigate to="/" replace /> : <SignUp />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ServerNotice />
      <Toaster />
    </>
  )
}

export default App
