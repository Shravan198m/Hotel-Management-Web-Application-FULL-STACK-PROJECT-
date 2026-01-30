import React, { useEffect, useState } from 'react'
import { apiGet, apiPost, apiPut, apiDelete } from './api'
import Header from './components/Header'
import Hero from './components/Hero'
import About from './components/About'
import AdminLogin from './components/Adminlogin'
import Footer from './components/Footer'

export default function App() {
  const [isAdmin, setIsAdmin] = useState(localStorage.getItem('isAdminLoggedIn') === 'true')
  const [rooms, setRooms] = useState([])
  const [bookings, setBookings] = useState([])
  const [roomForm, setRoomForm] = useState({ room_id: '', room_number: '', type: 'Single', price: 0, status: 'available', description: '' })
  const [bookingForm, setBookingForm] = useState({ cust_name:'', cust_email:'', cust_phone:'', cust_city:'', room_id:'', check_in:'', check_out:'', total_amount:0 })
  const [publicForm, setPublicForm] = useState({ public_cust_name:'', public_cust_email:'', public_cust_phone:'', public_room_id:'', public_check_in:'', public_check_out:'', public_total_amount:0 })
  const [messages, setMessages] = useState({ roomMsg:'', bookingMsg:'', publicBookingMsg:'', adminLoginMsg:'' })

  useEffect(()=>{ loadData() }, [isAdmin])

  async function loadData(){
    try {
      const r = await apiGet('/rooms')
      setRooms(r)
      if (isAdmin) {
        const b = await apiGet('/bookings')
        setBookings(b)
      }
    } catch(e) { console.error(e) }
  }

  function adminLogin(pw){
    if (pw === 'admin') {
      localStorage.setItem('isAdminLoggedIn','true'); setIsAdmin(true); setMessages(prev=>({...prev, adminLoginMsg:'Logged in as Admin.'})); loadData()
    } else setMessages(prev=>({...prev, adminLoginMsg:'Incorrect password.'}))
  }
  function adminLogout(){ localStorage.removeItem('isAdminLoggedIn'); setIsAdmin(false); setMessages(prev=>({...prev, adminLoginMsg:''})) }

  // Rooms
  async function saveRoom(e){
    e?.preventDefault()
    try {
      const payload = { room_number: roomForm.room_number, type: roomForm.type, price: Number(roomForm.price), status: roomForm.status, description: roomForm.description }
      if (roomForm.room_id) await apiPut(`/rooms/${roomForm.room_id}`, payload)
      else await apiPost('/rooms', payload)
      setMessages(prev=>({...prev, roomMsg:'Saved.'}))
      setRoomForm({ room_id:'', room_number:'', type:'Single', price:0, status:'available', description:'' })
      await loadData()
    } catch(err){
      setMessages(prev=>({...prev, roomMsg: err.message || 'Save failed'}))
    }
  }
  function editRoom(r){ setRoomForm({ room_id: r.room_id, room_number: r.room_number, type: r.type, price: r.price, status: r.status, description: r.description || '' }); window.scrollTo({ top: 600, behavior: 'smooth' }) }
  async function deleteRoomHandler(id){ if (!confirm('Delete this room?')) return; try{ await apiDelete(`/rooms/${id}`); setMessages(prev=>({...prev, roomMsg:'Deleted.'})); await loadData() } catch(e){ setMessages(prev=>({...prev, roomMsg:'Delete failed'})) } }

  // Customers helper
  async function createCustomerIfNeeded(name,email,phone,city){
    const res = await apiPost('/customers', { name, email, phone, city })
    return res.customer_id
  }

  // Admin booking
  async function createBooking(e){
    e?.preventDefault(); setMessages(prev=>({...prev, bookingMsg:''}))
    try{
      if (!bookingForm.room_id) { setMessages(prev=>({...prev, bookingMsg:'Please choose a room.'})); return }
      if (new Date(bookingForm.check_in) >= new Date(bookingForm.check_out)) { setMessages(prev=>({...prev, bookingMsg:'Check-out date must be after check-in date.'})); return }
      const customerId = await createCustomerIfNeeded(bookingForm.cust_name, bookingForm.cust_email, bookingForm.cust_phone, bookingForm.cust_city)
      const book = await apiPost('/bookings', { customer_id: customerId, room_id: bookingForm.room_id, check_in: bookingForm.check_in, check_out: bookingForm.check_out, total_amount: Number(bookingForm.total_amount) })
      setMessages(prev=>({...prev, bookingMsg:`Booked! ID: ${book.booking_id}`}))
      setBookingForm({ cust_name:'', cust_email:'', cust_phone:'', cust_city:'', room_id:'', check_in:'', check_out:'', total_amount:0 })
      await loadData()
    } catch(err){ setMessages(prev=>({...prev, bookingMsg: err.message || 'Booking failed' })) }
  }

  // Public booking
  async function createPublicBooking(e){
    e?.preventDefault(); setMessages(prev=>({...prev, publicBookingMsg:''}))
    try{
      if (!publicForm.public_room_id) { setMessages(prev=>({...prev, publicBookingMsg:'Please choose a room.'})); return }
      if (new Date(publicForm.public_check_in) >= new Date(publicForm.public_check_out)) { setMessages(prev=>({...prev, publicBookingMsg:'Check-out date must be after check-in date.'})); return }
      const customerId = await createCustomerIfNeeded(publicForm.public_cust_name, publicForm.public_cust_email, publicForm.public_cust_phone, null)
      const book = await apiPost('/bookings', { customer_id: customerId, room_id: publicForm.public_room_id, check_in: publicForm.public_check_in, check_out: publicForm.public_check_out, total_amount: Number(publicForm.public_total_amount) })
      setMessages(prev=>({...prev, publicBookingMsg:`Your booking for Room ${book.room_number} (ID: ${book.booking_id}) is confirmed!`}))
      setPublicForm({ public_cust_name:'', public_cust_email:'', public_cust_phone:'', public_room_id:'', public_check_in:'', public_check_out:'', public_total_amount:0 })
      await loadData()
    } catch(err){ setMessages(prev=>({...prev, publicBookingMsg: err.message || 'Public booking failed' })) }
  }

  async function setBookingStatus(booking_id, status){ try{ await apiPut(`/bookings/${booking_id}/status`, { status }); await loadData() } catch(e){ alert('Failed to update status') } }

  return (
    <div>
      <Header />
      <main>
        <Hero />
        <About />

        <section id="bookings-admin-public" className="admin-section public-booking-section">
          <div className="container">
            <div className="section-title"><p>BOOK YOUR STAY</p><h2>Quick & Easy Booking</h2></div>
            <div className="card public-booking-card">
              <h3>Make a Reservation</h3>
              <form onSubmit={createPublicBooking}>
                <label>Customer Name</label>
                <input type="text" value={publicForm.public_cust_name} onChange={e=>setPublicForm({...publicForm, public_cust_name:e.target.value})} required />
                <label>Email</label>
                <input type="email" value={publicForm.public_cust_email} onChange={e=>setPublicForm({...publicForm, public_cust_email:e.target.value})} />
                <label>Phone</label>
                <input type="text" value={publicForm.public_cust_phone} onChange={e=>setPublicForm({...publicForm, public_cust_phone:e.target.value})} />
                <label>Room</label>
                <select value={publicForm.public_room_id} onChange={e=>setPublicForm({...publicForm, public_room_id:e.target.value})} required>
                  <option value="">-- select available room --</option>
                  {rooms.filter(r=>r.status==='available').map(r=> <option key={r.room_id} value={r.room_id}>{r.room_number} ({r.type}) — ₹{Number(r.price).toFixed(2)}</option>)}
                </select>
                <label>Check-in</label>
                <input type="date" value={publicForm.public_check_in} onChange={e=>setPublicForm({...publicForm, public_check_in:e.target.value})} required />
                <label>Check-out</label>
                <input type="date" value={publicForm.public_check_out} onChange={e=>setPublicForm({...publicForm, public_check_out:e.target.value})} required />
                <label>Total Amount (₹)</label>
                <input type="number" value={publicForm.public_total_amount} onChange={e=>setPublicForm({...publicForm, public_total_amount:e.target.value})} min="0" required />
                <button type="submit">Book Now</button>
              </form>
              <div className="msg">{messages.publicBookingMsg && <div className="ok">{messages.publicBookingMsg}</div>}</div>
            </div>
          </div>
        </section>

        <section id="admin-login" className="admin-section">
          <div className="container">
            <div className="section-title"><p>ADMINISTRATION</p><h2>Admin Login</h2></div>
            <div className="card login-card">
              {!isAdmin ? <AdminLogin onLogin={adminLogin} msg={messages.adminLoginMsg} /> : <div><button onClick={adminLogout} style={{width:'100%'}}>Logout</button></div>}
            </div>
          </div>
        </section>

        {isAdmin && (
          <div id="adminContent">
            <section className="admin-section">
              <div className="container">
                <div className="grid">
                  <div className="card">
                    <h3>Rooms Management</h3>
                    <div id="roomsList" className="muted">
                      {rooms.length === 0 ? 'No rooms yet.' : rooms.map(r=> (
                        <div key={r.room_id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:'1px solid #f0f0f0'}}>
                          <span><b>{r.room_number}</b> • {r.type} • ₹{Number(r.price).toFixed(2)} • <i>{r.status}</i></span>
                          <div>
                            <button className="edit-btn" onClick={()=>editRoom(r)}>Edit</button>
                            <button className="delete-btn" onClick={()=>deleteRoomHandler(r.room_id)}>Delete</button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <hr/>
                    <h4>Add / Update Room</h4>
                    <form onSubmit={saveRoom}>
                      <input type="hidden" value={roomForm.room_id} />
                      <div className="form-grid">
                        <div><label>Room Number</label><input value={roomForm.room_number} onChange={e=>setRoomForm({...roomForm, room_number:e.target.value})} required /></div>
                        <div><label>Type</label><select value={roomForm.type} onChange={e=>setRoomForm({...roomForm, type:e.target.value})}><option>Single</option><option>Double</option><option>Deluxe</option><option>Suite</option></select></div>
                        <div><label>Price</label><input type="number" value={roomForm.price} onChange={e=>setRoomForm({...roomForm, price:e.target.value})} min="0" required /></div>
                        <div><label>Status</label><select value={roomForm.status} onChange={e=>setRoomForm({...roomForm, status:e.target.value})}><option value="available">Available</option><option value="occupied">Occupied</option><option value="maintenance">Maintenance</option></select></div>
                      </div>
                      <label>Description</label>
                      <input value={roomForm.description} onChange={e=>setRoomForm({...roomForm, description:e.target.value})} placeholder="e.g. Ocean view, non-smoking" />
                      <div className="form-actions">
                        <button className="primary-btn" type="submit">Save Room</button>
                        <button type="button" className="secondary-btn" onClick={()=>{ setRoomForm({ room_id:'', room_number:'', type:'Single', price:0, status:'available', description:'' }); setMessages(prev=>({...prev, roomMsg:''})) }}>Clear</button>
                      </div>
                    </form>
                    <div className="msg">{messages.roomMsg && <div className="ok">{messages.roomMsg}</div>}</div>
                  </div>

                  <div className="card">
                    <h3>Create Booking (Admin Only)</h3>
                    <form onSubmit={createBooking}>
                      <div className="form-grid">
                        <div><label>Customer Name</label><input value={bookingForm.cust_name} onChange={e=>setBookingForm({...bookingForm,cust_name:e.target.value})} required /></div>
                        <div><label>Email</label><input type="email" value={bookingForm.cust_email} onChange={e=>setBookingForm({...bookingForm,cust_email:e.target.value})} /></div>
                        <div><label>Phone</label><input value={bookingForm.cust_phone} onChange={e=>setBookingForm({...bookingForm,cust_phone:e.target.value})} /></div>
                        <div><label>City</label><input value={bookingForm.cust_city} onChange={e=>setBookingForm({...bookingForm,cust_city:e.target.value})} /></div>
                        <div><label>Room</label><select value={bookingForm.room_id} onChange={e=>setBookingForm({...bookingForm,room_id:e.target.value})} required><option value="">-- select available room --</option>{rooms.filter(r=>r.status==='available').map(r=> <option key={r.room_id} value={r.room_id}>{r.room_number} ({r.type}) — ₹{Number(r.price).toFixed(2)}</option>)}</select></div>
                        <div><label>Check-in</label><input type="date" value={bookingForm.check_in} onChange={e=>setBookingForm({...bookingForm,check_in:e.target.value})} required /></div>
                        <div><label>Check-out</label><input type="date" value={bookingForm.check_out} onChange={e=>setBookingForm({...bookingForm,check_out:e.target.value})} required /></div>
                        <div><label>Total Amount (₹)</label><input type="number" value={bookingForm.total_amount} onChange={e=>setBookingForm({...bookingForm,total_amount:e.target.value})} min="0" required /></div>
                      </div>
                      <div className="form-actions"><button type="submit" className="primary-btn">Book</button></div>
                    </form>
                    <div className="msg">{messages.bookingMsg && <div className="ok">{messages.bookingMsg}</div>}</div>
                  </div>
                </div>

                <div className="card" style={{marginTop:30}}>
                  <h3>Current Bookings (Admin Only)</h3>
                  <div id="bookingsList" className="muted">
                    {bookings.length === 0 ? <em>No bookings found.</em> : (
                      <table style={{width:'100%',borderCollapse:'collapse'}}>
                        <thead><tr><th>ID</th><th>Customer</th><th>Room</th><th>Dates</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                        {bookings.map(b=> (
                          <tr key={b.booking_id}>
                            <td>{b.booking_id}</td>
                            <td>{b.customer_name}</td>
                            <td>{b.room_number} ({b.room_type})</td>
                            <td>{b.check_in} → {b.check_out}</td>
                            <td>₹{Number(b.total_amount).toFixed(2)}</td>
                            <td>{b.status}</td>
                            <td>
                              <button className="primary-btn" onClick={()=>setBookingStatus(b.booking_id,'checked_in')}>Check-In</button>
                              <button className="secondary-btn" onClick={()=>setBookingStatus(b.booking_id,'checked_out')}>Check-Out</button>
                              <button className="danger-btn" onClick={()=>setBookingStatus(b.booking_id,'cancelled')}>Cancel</button>
                            </td>
                          </tr>
                        ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

              </div>
            </section>
          </div>
        )}

      </main>
      <Footer />
    </div>
  )
}
