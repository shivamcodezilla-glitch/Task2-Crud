import React from 'react'
import { Navigate, Route, Router, Routes } from 'react-router-dom'
import Login from './Pages/Login'
import PublicRoute from './Components/PublicRoute'
import PrivateRoute from './Components/PrivateRoute'
import Dashboard from './Pages/Dashboard/Dashboard'
import Home from './Pages/Dashboard/Home'
import Profile from './Pages/Dashboard/Profile'
import Settings from './Pages/Dashboard/Settings'

const App = () => {
  return (
    <Routes>
      <Route path='/login' element={<PublicRoute>
        <Login />
      </PublicRoute>} />
      <Route path='/dashboard' element={<PrivateRoute>
        <Dashboard />
      </PrivateRoute>}>
        <Route index element={<Home />} />
        <Route path='profile' element={<Profile />} />
        <Route path='settings' element={<Settings />} />
      </Route>
      <Route path='*' element={<Navigate to={"/login"} />} />
    </Routes>
  )
}

export default App

