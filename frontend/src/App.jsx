import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import './App.css'

// ▼▼▼ PASTE YOUR 2 VALUES HERE ▼▼▼
const SUPABASE_URL = 'https://khwswfluxzjdovddyrjp.supabase.co'
const SUPABASE_ANON_KEY = 'PASTE_YOUR_COPIED_KEY_HERE'
// ▲▲▲ ▲▲▲ ▲▲▲

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

function App() {
  const [view, setView] = useState('login')
  const [students, setStudents] = useState([])
  const [items, setItems] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [liveDot, setLiveDot] = useState(false)
  const [form, setForm] = useState({ name: '', student_id: '', phone: '', password: '' })
  const [itemForm, setItemForm] = useState({ title: '', type: 'lost', location: '', description: '', phone: '' })
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [message, setMessage] = useState('')

  const loadAll = async () => {
    const { data: s } = await supabase.from('students').select('*').order('created_at', { ascending: false })
    const { data: it } = await supabase.from('items').select('*').order('created_at', { ascending: false })
    if (s) setStudents(s)
    if (it) setItems(it)
  }

  useEffect(() => {
    loadAll()
    // LIVE: listen to ANY change anywhere
    const ch = supabase.channel('live-admin')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, () => { setLiveDot(true); loadAll(); setTimeout(() => setLiveDot(false), 2000) })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'students' }, () => { setLiveDot(true); loadAll(); setTimeout(() => setLiveDot(false), 2000) })
      .subscribe()
    // Fallback: refresh every 5 sec even if realtime fails
    const timer = setInterval(loadAll, 5000)
    return () => { supabase.removeChannel(ch); clearInterval(timer) }
  }, [])

  const register = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('students').insert([{ name: form.name, student_id: form.student_id, phone: form.phone, password: form.password }])
    if (error) return setMessage('Error: ' + error.message)
    setMessage('Registered! Now login.')
    setView('login')
  }

  const login = async (e) => {
    e.preventDefault()
    // Admin login: ID = ADMIN, Password = admin123
    if (form.student_id === 'ADMIN' && form.password === 'admin123') {
      setIsAdmin(true); setCurrentUser({ name: 'Admin', student_id: 'ADMIN' }); setView('admin'); await loadAll(); return
    }
    const { data } = await supabase.from('students').select('*').eq('student_id', form.student_id).eq('password', form.password).single()
    if (!data) return setMessage('Wrong ID or password')
    setCurrentUser(data); setIsAdmin(false); setView('dashboard')
  }

  const reportItem = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('items').insert([{ title: itemForm.title, type: itemForm.type, location: itemForm.location, description: itemForm.description, phone: itemForm.phone || currentUser?.phone, reporter_name: currentUser?.name, reporter_id: currentUser?.student_id, status: 'pending' }])
    if (error) return setMessage('Error: ' + error.message)
    setMessage('Item reported! Admin sees it instantly.')
    setItemForm({ title: '', type: 'lost', location: '', description: '', phone: '' })
    loadAll()
  }

  const updateStatus = async (id, status) => {
    await supabase.from('items').update({ status }).eq('id', id)
    loadAll()
  }

  const filtered = items.filter(i => {
    const matchSearch = (i.title + ' ' + i.location + ' ' + i.description).toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || i.type === filter
    return matchSearch && matchFilter
  })

  if (view === 'admin') return (
    <div className="container">
      <h1>🛡️ ADMIN DASHBOARD {liveDot ? '🟢 LIVE UPDATE!' : '⚪ Live'}</h1>
      <p>Logged in as Admin | Students: {students.length} | Items: {items.length}</p>
      <button onClick={() => { setView('login'); setIsAdmin(false); setCurrentUser(null) }}>Logout</button>
      <h2>Latest Activity (Auto-updates)</h2>
      {items.map(i => (
        <div key={i.id} style={{ border: '1px solid #ddd', padding: 10, margin: 8, borderRadius: 8 }}>
          <b>{i.title}</b> - {i.type} - {i.location} - Status: {i.status}<br />
          <small>By {i.reporter_name} ({i.reporter_id}) | {i.phone} | {new Date(i.created_at).toLocaleString()}</small><br />
          <p>{i.description}</p>
          <button onClick={() => updateStatus(i.id, 'claimed')}>Mark Claimed</button>{' '}
          <button onClick={() => updateStatus(i.id, 'resolved')}>Mark Resolved</button>
        </div>
      ))}
      <h2>All Students</h2>
      {students.map(s => <p key={s.id}>{s.name} - {s.student_id} - {s.phone}</p>)}
    </div>
  )

  if (view === 'login' || view === 'register') return (
    <div className="container">
      <h1>UCU Lost & Found</h1>
      <p>Admin login: ID = <b>ADMIN</b> / Password = <b>admin123</b></p>
      {message && <p style={{ color: 'green' }}>{message}</p>}
      <form onSubmit={view === 'login' ? login : register}>
        {view === 'register' && <><input placeholder="Full Name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /><br /></>}
        <input placeholder="Student ID (or ADMIN)" required value={form.student_id} onChange={e => setForm({ ...form, student_id: e.target.value })} /><br />
        {view === 'register' && <><input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /><br /></>}
        <input type="password" placeholder="Password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /><br />
        <button type="submit">{view === 'login' ? 'Login' : 'Register'}</button>
      </form>
      <button onClick={() => setView(view === 'login' ? 'register' : 'login')}>{view === 'login' ? 'Need account? Register' : 'Have account? Login'}</button>
    </div>
  )

  return (
    <div className="container">
      <h1>Welcome {currentUser?.name}</h1>
      <button onClick={() => { setView('login'); setCurrentUser(null) }}>Logout</button>
      {message && <p style={{ color: 'green' }}>{message}</p>}
      <h2>Report Lost / Found Item</h2>
      <form onSubmit={reportItem}>
        <input placeholder="Title e.g. Black Wallet" required value={itemForm.title} onChange={e => setItemForm({ ...itemForm, title: e.target.value })} /><br />
        <select value={itemForm.type} onChange={e => setItemForm({ ...itemForm, type: e.target.value })}><option value="lost">Lost</option><option value="found">Found</option></select><br />
        <input placeholder="Location" value={itemForm.location} onChange={e => setItemForm({ ...itemForm, location: e.target.value })} /><br />
        <input placeholder="Description" value={itemForm.description} onChange={e => setItemForm({ ...itemForm, description: e.target.value })} /><br />
        <input placeholder="Phone" value={itemForm.phone} onChange={e => setItemForm({ ...itemForm, phone: e.target.value })} /><br />
        <button type="submit">Report Item</button>
      </form>
      <h2>All Items</h2>
      <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
      <select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All</option><option value="lost">Lost</option><option value="found">Found</option></select>
      {filtered.map(i => (
        <div key={i.id} style={{ border: '1px solid #ddd', padding: 10, margin: 8, borderRadius: 8 }}>
          <b>{i.title}</b> - {i.type} - {i.location} - {i.status}<br /><small>By {i.reporter_name}</small><p>{i.description}</p>
        </div>
      ))}
    </div>
  )
}
export default App
