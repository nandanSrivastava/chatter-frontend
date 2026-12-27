import { IoLockClosedOutline, IoMailOutline } from "react-icons/io5"
import AuthForm from "../component/AuthForm"

const FIELDS = [
  { name: "email", label: "Email", type: "email", autoComplete: "email", icon: IoMailOutline },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password", icon: IoLockClosedOutline },
]

const Login = () => (
  <AuthForm title="Chatter" lead="Sign in to your messages." path="/auth/login" fields={FIELDS} button="Sign in" other={{ text: "New here?", to: "/signup", link: "Create an account" }} />
)

export default Login
