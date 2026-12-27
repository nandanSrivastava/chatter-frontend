import { IoLockClosedOutline, IoMailOutline, IoPersonOutline } from "react-icons/io5"
import AuthForm from "../component/AuthForm"

const FIELDS = [
  { name: "username", label: "Username", autoComplete: "username", minLength: 3, maxLength: 30, icon: IoPersonOutline, hint: "Everyone on Chatter can see this." },
  { name: "email", label: "Email", type: "email", autoComplete: "email", icon: IoMailOutline, hint: "Only you can see this." },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 8, icon: IoLockClosedOutline, hint: "At least 8 characters." },
  { name: "confirmPassword", label: "Password again", type: "password", autoComplete: "new-password", icon: IoLockClosedOutline },
]

const SignUp = () => (
  <AuthForm title="Create your account" lead="Then pick someone and say hello." path="/auth/signup" fields={FIELDS} button="Create account" other={{ text: "Already have an account?", to: "/login", link: "Sign in" }} />
)

export default SignUp
