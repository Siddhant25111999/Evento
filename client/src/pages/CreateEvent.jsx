import { useState } from 'react'
import api from '../api/client'
import useAuth from '../store/auth'

export default function CreateEvent() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    title: '', description: '', category: '', location: '',
    start_time: '', end_time: ''
  })
  const [banner, setBanner] = useState(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  if (user?.role !== 'organizer' && user?.role !== 'admin') {
    return <p>You need organizer/admin role to create events.</p>
  }

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (banner) fd.append('banner', banner)
      await api.post('/events', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setErr('')
      setMsg('Event created!')
      setForm({ title: '', description: '', category: '', location: '', start_time: '', end_time: '' })
      setBanner(null)
    } catch (e) {
      setMsg('')
      setErr(e?.response?.data?.message || 'Failed to create event')
    }
  }

  return (
    <div className="card">
      <h2>Create Event</h2>
      <form onSubmit={submit}>
        <input name="title" placeholder="Title" value={form.title} onChange={onChange} required />
        <input name="category" placeholder="Category" value={form.category} onChange={onChange} />
        <input name="location" placeholder="Location" value={form.location} onChange={onChange} />
        <label>Start: <input name="start_time" type="datetime-local" value={form.start_time} onChange={onChange} required /></label>
        <label>End: <input name="end_time" type="datetime-local" value={form.end_time} onChange={onChange} required /></label>
        <textarea name="description" placeholder="Description" value={form.description} onChange={onChange} />
        <label>Banner: <input type="file" onChange={e => setBanner(e.target.files[0])} /></label>
        <button>Create</button>
        {msg && <p className="success">{msg}</p>}
        {err && <p className="error">{err}</p>}
      </form>
    </div>
  )
}
