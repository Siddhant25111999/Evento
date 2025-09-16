import { Routes, Route, Navigate } from 'react-router-dom'
import Events from './pages/Events.jsx'
import EventDetail from './pages/EventDetail.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import CreateEvent from './pages/CreateEvent.jsx'
import useAuth from './store/auth.js'
import Navbar from './pages/Layout/Navbar.jsx'
import Footer from './pages/Layout/Footer.jsx'
import VerifyEmail from './pages/VerifyEmail.jsx'
import Blogs from './pages/Blogs.jsx'
import BlogDetailsPage from './pages/BlogDetails.jsx'

function Protected({ children, roles }) {
  const { token, user } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (roles && roles.length && (!user || !roles.includes(user.role)))
    return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <div className="container">
      <Navbar />
      <Routes>
        <Route path="/" element={<Events />} />
        <Route path="/event/:id" element={<EventDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verifyEmail" element={<VerifyEmail/>} />
        <Route path="/register" element={<Register />} />
        <Route path="/blogs" element={<Blogs/>} />
        <Route path="/blogs/:id" element={<BlogDetailsPage/>} />
        <Route
          path="/dashboard"
          element={
            <Protected>
              <Dashboard />
            </Protected>
          }
        />
        {/* <Route
          path="/create"
          element={
            <Protected roles={['organizer', 'admin']}>
              <CreateEvent />
            </Protected>
          }
        /> */}
      </Routes>
      <Footer/>
    </div>
  )
}
