import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [page, setPage] = useState('home')
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
const [students, setStudents] = useState(() => {
  const saved = localStorage.getItem('ucu_students');
  if (saved) { try { return JSON.parse(saved); } catch {} }
  return [
    { name: 'Abdul Nsubuga', reg: 'UCU001', className: 'S.2', status: 'Active', password: 'Abdul@123' },
    { name: 'Mary Achieng', reg: 'UCU002', className: 'S.3', status: 'Active', password: 'Mary@123' },
  ];
});
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('ucu_items') || '[]'));
   const [regName, setRegName] = useState("");
   const [adminEmail, setAdminEmail] = useState("");
const [adminPass, setAdminPass] = useState("");
  const [name, setName] = useState('')
  const [where, setWhere] = useState('')
  const [type, setType] = useState('LOST')
  const [date, setDate] = useState('')
  const [search, setSearch] = useState('')
  const [newStudentName, setNewStudentName] = useState('')
const [newStudentReg, setNewStudentReg] = useState('')
const [newStudentClass, setNewStudentClass] = useState('')
const [studentSearch, setStudentSearch] = useState('')
  const [loginName, setLoginName] = useState('')
  const [loginReg, setLoginReg] = useState('')
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
const [regReg, setRegReg] = useState("");
const [regEmail, setRegEmail] = useState("");
const [regPass, setRegPass] = useState("");
const [showRegPass, setShowRegPass] = useState(false);
  const [showReport, setShowReport] = useState(false)

  useEffect(() => {
    localStorage.setItem('ucu_items', JSON.stringify(items))
  }, [items])

  const goTo = (pageName) => {
    if (pageName === 'dashboard' && !user) {
      alert('Please login first to see Dashboard!')
      setPage('login')
      return
    }
    setPage(pageName)
  }

const addItem = () => {
  if (!name || !where) return alert('Please fill item name and where');
  const newItem = { id: Date.now() + Math.random(), name, where, date: date || 'Today', type, status: 'Pending' };
  const updated = [newItem, ...items];
  setItems(updated);
  localStorage.setItem('ucu_items', JSON.stringify(updated));
  setName(''); setWhere(''); setDate('');
  alert('Item reported!');
  setPage('dashboard');
};

 const doLogin = () => {
  if (!loginName || !loginReg || !loginPass) { alert('Enter name, reg number and password'); return; }
  if (loginName.toLowerCase() === 'admin' && (loginReg === 'admin123' || loginPass === 'admin123')) {
    setUser('Admin');
    setIsAdmin(true);
    setPage('admin');
    return;
  }
  const found = (students || []).find(s => s.reg === loginReg);
  if (!found) { alert('No account with this Reg. Please Register first.'); return; }
  if (found.name.toLowerCase() !== loginName.toLowerCase()) { alert('Name does not match this Reg number.'); return; }
  if (found.password !== loginPass) { alert('Wrong password! Use the password you created when you registered.'); return; }
  if (found.status !== 'Active') { alert('Account is Blocked. Contact Admin.'); return; }
  setUser(found);
  setPage('student');

  const doAdminLogin = () => {
  if (adminEmail === "admin@ucu.ac.ug" && adminPass === "admin123") {
    alert("Welcome Admin!");
    setPage('admin');
  } else {
    alert("Access Denied! Admins only.");
  }
};

  const approveClaim = (id) => {
  setItems(items.map(it => it.id === id ? { ...it, status: "CLAIMED", claimed: "Approved" } : it));
  alert("Claim Approved! Student can now collect the item.");
};

const rejectClaim = (id) => {
  setItems(items.map(it => it.id === id ? { ...it, status: "FOUND", claimed: "Rejected" } : it));
  alert("Claim Rejected.");
};

const markReturned = (id) => {
  setItems(items.map(it => it.id === id ? { ...it, status: "RETURNED" } : it));
  alert("Item marked as Returned to owner.");
};

const deleteItemByAdmin = (id) => {
  if (window.confirm("Delete this item permanently?")) {
    setItems(items.filter(it => it.id !== id));
  }
};

  setUser(loginName)
  setIsAdmin(false)
  setPage('dashboard')
}
const doLogout = () => {
  setUser(null)
  setIsAdmin(false)
  setPage('home')
  alert('You have logged out. See you again!')
}

  const filtered = items.filter(i => (i.name + i.where).toLowerCase().includes(search.toLowerCase()))
const filteredStudents = students.filter(s => s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.reg.includes(studentSearch))
      
  const addStudent = () => {
  if (!newStudentName || !newStudentReg) { alert('Enter name and reg'); return; }
  const newS = { name: newStudentName, reg: newStudentReg, className: newStudentClass || 'S.2', status: 'active' };
  setStudents([...(students || []), newS]);
  localStorage.setItem('ucu_students', JSON.stringify([...(students || []), newS]));
  setNewStudentName(''); setNewStudentReg(''); setNewStudentClass('');
  alert('Student added!');
};

const toggleStatus = (reg) => {
  setStudents((students || []).map(s => s.reg === reg ? { ...s, status: s.status === 'Active' ? 'Blocked' : 'Active' } : s));
};
const saveStudents = (newList) => {
  setStudents(newList);
  localStorage.setItem('ucu_students', JSON.stringify(newList));
};
const deleteStudent = (reg) => {
  if (!window.confirm('Delete this student?')) return;
  setStudents((students || []).filter(s => s.reg !== reg));
};

const approveClaim = (id) => {
  setItems((items || []).map((it, i) => (it?.id ?? i) === id ? { ...it, status: 'Claim Approved', claimed: it?.claimed || 'Claimed' } : it));
};

const rejectClaim = (id) => {
  setItems((items || []).map((it, i) => (it?.id ?? i) === id ? { ...it, status: 'Claim Rejected' } : it));
};

const markReturned = (id) => {
  setItems((items || []).map((it, i) => (it?.id ?? i) === id ? { ...it, status: 'Returned' } : it));
};

const deleteItemByAdmin = (id) => {
  if (!window.confirm('Delete this item?')) return;
  setItems((items || []).filter((it, i) => (it?.id ?? i) !== id));
};

const isStrongPassword = (pw) => {
  if (!pw || pw.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(pw)) return 'Password must have at least 1 CAPITAL letter';
  if (!/[a-z]/.test(pw)) return 'Password must have at least 1 small letter';
  if (!/[0-9]/.test(pw)) return 'Password must have at least 1 number';
  if (!/[!@#$%^&*]/.test(pw)) return 'Password must have at least 1 special character like @ # $';
  return null; // strong!
};

const doRegister = () => {
  if (!regName || !regReg || !regEmail || !regPass) { alert("Please fill in all fields"); return; }
  const pwError = isStrongPassword(regPass);
  if (pwError) { alert(pwError); return; }
  if ((students || []).some(s => s.reg === regReg)) { alert('This Reg number already has an account! Please Login.'); return; }
  const newStudent = { name: regName, reg: regReg, email: regEmail, className: 'S.2', status: 'Active', password: regPass };
  saveStudents([...(students || []), newStudent]);
  setRegName(''); setRegReg(''); setRegEmail(''); setRegPass('');
  alert("Registered successfully! Now login with your strong password.");
  setPage('login');
};

const [editingIndex, setEditingIndex] = useState(null);
const [editName, setEditName] = useState('');
const [editWhere, setEditWhere] = useState('');
const [editDate, setEditDate] = useState('');
const [editType, setEditType] = useState('Lost');

const saveEditedClaim = () => {
  if (!editName || !editWhere) { alert('Please fill item name and where'); return; }
  const updated = [...items];
  updated[editingIndex] = { ...updated[editingIndex], name: editName, where: editWhere, date: editDate, type: editType };
  setItems(updated);
  localStorage.setItem('ucu_items', JSON.stringify(updated));
  setEditingIndex(null);
  alert('Claim updated!');
};
const deleteClaim = (indexToDelete) => {
  if (!window.confirm('Are you sure you want to delete this report?')) return;
  const updated = items.filter((_, idx) => idx !== indexToDelete);
  setItems(updated);
  localStorage.setItem('ucu_items', JSON.stringify(updated));
  alert('Report deleted!');
};
 
  return (
    <div>
      <header className="topbar">
        <b>UCU <span>Lost & Found</span></b>
        <nav>
          <a onClick={() => { setUser(null); setPage('home'); }}>Home</a>
          {user ? (
            <>
              <a onClick={() => setPage('dashboard')} style={{background:'#f5b301',color:'#0b2a5b',padding:'8px 16px',borderRadius:'8px'}}>Dashboard</a>
              <span style={{marginLeft:'18px'}}>Hi, {user?.name} 👋</span>
              <a onClick={doLogout} style={{color:'#f5b301'}}>Logout</a>
            </>
          ) : (
  <>
    <a onClick={() => setPage('login')}>Login</a>
    <a onClick={() => setPage('register')}>Register</a>
  </>
)}
          
        </nav>
        
      </header>

      {page === 'home' && (
        <div className="container">
          <div className="hero">
  <h1>Lost Something? Found Something?</h1>
  <p>Help each other. Report it here.</p>
  <button className="btn btn-blue" onClick={() => goTo('dashboard')}>View Dashboard</button>
  <button className="btn" onClick={() => goTo('items')}> View Lost & Found Items →</button>
  <br />
  <br />
  <button onClick={() => {
  const pass = prompt("Enter Admin Password - Admins Only:");
  if (pass === "admin123") {
    alert("Welcome Admin!");
    setUser({ name: 'Admin', reg: 'ADMIN', className: 'Staff', status: 'active' });
    setIsAdmin(true);
    setPage('admin');
  } else {
    alert("Access Denied! Admins only.");
  }
}}>🔒 Admin</button>
  </div>
          
        </div>
      )}

      {page === 'login' && (
        <div className="container">
          <div className="card login-box">
            <h2>Welcome Back, UCU Student</h2>
            <p className="muted">Login to manage your lost items</p>
            <input value={loginName} onChange={e => setLoginName(e.target.value)} placeholder="Full Name e.g. John Doe" />
            <input value={loginReg} onChange={e => setLoginReg(e.target.value)} placeholder="Reg No e.g. 005" />
            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
  <input 
    type={showLoginPass ? 'text' : 'password'} 
    value={loginPass} 
    onChange={e => setLoginPass(e.target.value)} 
    placeholder="Password" 
    style={{ flex: 1 }} 
  />
  <button 
    type="button" 
    onClick={() => setShowLoginPass(!showLoginPass)} 
    style={{ padding: '10px 12px', cursor: 'pointer', background: '#eee', border: '1px solid #ccc', borderRadius: '6px' }}
  >
    {showLoginPass ? '🙈 Hide' : '👁️ Show'}
  </button>
</div>
            <button className="btn full" onClick={doLogin}>Login →</button>
          </div>
        </div>
      )}
      {page === 'register' && (
  <div className="container">
    <div className="card login-box">
      <h2>Create Account, UCU Student</h2>
      <p className="muted">Register to report lost items</p>
      <input value={regName} onChange={e => setRegName(e.target.value)} placeholder="Full Name" />
      <input value={regReg} onChange={e => setRegReg(e.target.value)} placeholder="Reg No (e.g. S24B11/001)" />
      <input value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="Email" />
      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
  <input 
    type={showRegPass ? 'text' : 'password'} 
    value={regPass} 
    onChange={e => setRegPass(e.target.value)} 
    placeholder="Password" 
    style={{ flex: 1 }} 
  />
  <button 
    type="button" 
    onClick={() => setShowRegPass(!showRegPass)} 
    style={{ padding: '10px 12px', cursor: 'pointer', background: '#eee', border: '1px solid #ccc', borderRadius: '6px' }}
  >
    {showRegPass ? '🙈 Hide' : '👁️ Show'}
  </button>
</div>
      <button className="btn full" onClick={doRegister}>Register →</button>
      <p className="muted" style={{ textAlign: 'center', marginTop: '10px' }}>
        Already have an account? <a onClick={() => setPage('login')} style={{ cursor: 'pointer', fontWeight: 'bold' }}>Login</a>
      </p>
    </div>
  </div>
)}
     {page === 'items' && (
  <div className="container">
    <h2>Recently Reported Items</h2>
    <p className="muted">All lost and found items reported by students.</p>
    <div className="card">
      <p>pen - library - FOUND</p>
      <p>bag - room5 - LOST</p>
      <p>book - room 5 - LOST</p>
    </div>
  </div>
)}
    {page === 'adminLogin' && (
  <div className="container">
    <div className="card login-box">
      <h2>Admin Only</h2>
      <p className="muted">Administration use only. Students cannot access.</p>
      <input value={adminEmail} onChange={e => setAdminEmail(e.target.value)} placeholder="Admin Email" />
      <input type="password" value={adminPass} onChange={e => setAdminPass(e.target.value)} placeholder="Admin Password" />
      <button className="btn full" onClick={doAdminLogin}>Login as Admin</button>
    </div>
  </div>
)}
      
      {page === 'dashboard' && (
        <div className="container">
          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
  <div className="card" style={{ flex: 1, textAlign: 'center' }}>
    <h3>📝 1. Report</h3>
    <p className="muted">Tell us what you lost, where, and when.</p>
  </div>
  <div className="card" style={{ flex: 1, textAlign: 'center' }}>
    <h3>🔍 2. We Match</h3>
    <p className="muted">We check found items and notify you.</p>
  </div>
  <div className="card" style={{ flex: 1, textAlign: 'center' }}>
    <h3>🎉 3. Reunite</h3>
    <p className="muted">Collect your item from the Lost & Found office.</p>
  </div>
</div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <h2>Welcome, {user || 'Student'} 👋</h2>
            
            
          </div>
          <div className="grid3">
            <div className="stat"><h2>{items.length}</h2><p>Total Items</p></div>
            <div className="stat"><h2>{items.filter(i => i.type === 'LOST').length}</h2><p>Lost</p></div>
            <div className="stat"><h2>{items.filter(i => i.type === 'FOUND').length}</h2><p>Found</p></div>
          </div>
          <div className="card">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search e.g. bag, phone, room 5..." />
          </div>
          <div className="card"><h3>Recently Reported Items</h3>
  {items.length === 0 ? <p className="muted">No items reported yet. Be the first to report!</p> :
    items.slice(0, 3).map((i, idx) => (
      <div key={idx} className="item">
        <b>{i.name}</b> - {i.where} <span>{i.type}</span> - {i.date}
        <button style={{ marginLeft: '10px' }} onClick={() => { setEditingIndex(items.indexOf(i)); setEditName(i.name); setEditWhere(i.where); setEditDate(i.date); setEditType(i.type); }}>✏️ Edit</button>
        
      </div>
    ))}
</div>
          <button className="btn full" onClick={() => setShowReport(!showReport)} style={{marginTop:'18px', padding:'14px'}}>
            {showReport ? '✖ Close Report Form' : '＋ Report New Item'}
          </button>

          {showReport && (
            <div className="card report-box">
              <h2 style={{textAlign:'center', marginTop:'0'}}>Report an Item</h2>
<input value={name} onChange={e => setName(e.target.value)} placeholder="Item name - e.g. white bag" />
<input value={where} onChange={e => setWhere(e.target.value)} placeholder="Where? - e.g. room 5" />
<label style={{display:'block', textAlign:'left', marginBottom:'4px', fontSize:'14px'}}>Date:</label>
<input type="date" value={date} onChange={e => setDate(e.target.value)} />
<select value={type} onChange={e => setType(e.target.value)}>
  <option value="LOST">I LOST it</option>
  <option value="FOUND">I FOUND it</option>
</select>
<button className="btn full" onClick={addItem}>Report Item</button>
            </div>
          )}
          {editingIndex !== null && (
  <div className="card report-box">
    <h3>Edit Claim - {items[editingIndex]?.name}</h3>
              <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Item Name" />
              <input value={editWhere} onChange={e => setEditWhere(e.target.value)} placeholder="Where Lost" />
              <input type="date" value={editDate} onChange={e => setEditDate(e.target.value)} />
              <select value={editType} onChange={e => setEditType(e.target.value)}>
                <option value="LOST">I LOST it</option>
                <option value="FOUND">I FOUND it</option>
              </select>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button className="btn" onClick={saveEditedClaim}>Save Changes</button>
                <button className="btn" onClick={() => setEditingIndex(null)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
        
      )}

      
      {page === 'admin' && user && isAdmin &&(
  <div className="container">
    <h1>HI ADMIN👋, YOU ARE WELCOME</h1>
    <div className="card" style={{background:'#ff4444', color:'white'}}>
      <h2>🔐 Admin Dashboard</h2>
      <p>Show & Manage Student Accounts</p>
    </div>

    <div className="card">
      <h3>Total Students: {(students || []).length}</h3>
      <input value={studentSearch} onChange={e => setStudentSearch(e.target.value)} placeholder="Search student by name or reg..." />
      {(filteredStudents || []).map((s, idx) => (
        <div key={idx} className="item">
          <div><b>{s?.name}</b><br/><small>Reg: {s?.reg} • Class: {s?.className} • {s?.status}</small></div>
          <div style={{display:'flex', gap:'6px'}}>
            <button onClick={() => toggleStatus(s?.reg)} style={{background:'#f5b301', border:'none', padding:'8px 10px', borderRadius:'6px'}}>{s?.status === 'Active' ? 'Block' : 'Unblock'}</button>
            <button onClick={() => deleteStudent(s?.reg)} style={{background:'#ff4444', color:'white', border:'none', padding:'8px 10px', borderRadius:'6px'}}>Delete</button>
          </div>
        </div>
      ))}
    </div>

    <div className="card">
      <h3>Manage Lost & Found Items / Claims</h3>
      {(items || []).filter(Boolean).map((item, idx) => (
        <div key={idx} className="item">
          <div><b>{item?.name || item?.title || 'Unnamed Item'}</b><br/><small>{item?.location || item?.where || ''} • {item?.status || ''} • Claim: {item?.claimed || "No claim yet"}</small></div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button onClick={() => approveClaim(item?.id ?? idx)} style={{ background: 'green', color: 'white' }}>Approve Claim</button>
            <button onClick={() => rejectClaim(item?.id ?? idx)} style={{ background: 'orange', color: 'white' }}>Reject Claim</button>
            <button onClick={() => markReturned(item?.id ?? idx)} style={{ background: 'blue', color: 'white' }}>Mark Returned</button>
            <button onClick={() => deleteItemByAdmin(item?.id ?? idx)} style={{ background: '#ff4444', color: 'white' }}>Delete</button>
          </div>
        </div>
      ))}
    </div>

    <div className="card">
      <h3>＋ Add New Student Account</h3>
      <input value={newStudentName} onChange={e => setNewStudentName(e.target.value)} placeholder="Student name" />
      <input value={newStudentReg} onChange={e => setNewStudentReg(e.target.value)} placeholder="Reg number" />
      <input value={newStudentClass} onChange={e => setNewStudentClass(e.target.value)} placeholder="Class - e.g. S.2" />
      <button className="btn full" onClick={addStudent}>Create Student Account</button>
    </div>
  </div>
)}
    </div>
  )
}

export default App