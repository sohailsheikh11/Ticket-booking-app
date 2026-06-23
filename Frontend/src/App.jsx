
import './App.css'
import AuthPage from './Pages/AuthPage'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import EventsPage from './Pages/EventPage'
import AdminAddEvent from './Pages/AdminAddEvent'
import AdminAllEvents from './Pages/AdminAllEvents'
import SeatSelectionPage from './Pages/SeatSelection'
import MyBookingsPage from './Pages/MyBookingsPage'
import MyProfile from './Pages/MyProfile'

function App() {
 

  return (
    <>
      <BrowserRouter>

      <Routes>
        <Route path='/' element={<AuthPage />}/>
        <Route path='/events' element={<EventsPage/>}/>
        <Route path='/admin/events/new' element={<AdminAddEvent />} />
        <Route path='/admin/events' element={<AdminAllEvents/>}/>
        <Route path='/seats' element={<SeatSelectionPage />} />
        <Route path='/my-bookings' element={<MyBookingsPage />} />
        <Route path='/my-profile' element={<MyProfile />}/>
      </Routes>
      
      </BrowserRouter>
    </>
  )
}

export default App
