import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../store/auth'
import ReCAPTCHA from 'react-google-recaptcha'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
 

  const { login } = useAuth()
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
   
    try {
      await login(email, password)
      navigate('/')
    } catch (e) {
      setErr(e?.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="auth-container">
      <div className="card">
        <h2>Login</h2>
        <form onSubmit={onSubmit}>
          <input 
            placeholder="Email" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
          />
          <input 
            placeholder="Password" 
            type="password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
          />

          {/* reCAPTCHA */}
          {/* <ReCAPTCHA
            sitekey="6LfjlMYrAAAAAH77KBuUX1254ia7ekYF2wOXdLfb"   // Replace with your Google reCAPTCHA site key
            onChange={value => setCaptchaValue(value)}
          /> */}

          {err && <p className="error">{err}</p>}
          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  )
}
