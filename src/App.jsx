import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import OtpVerify from './pages/OtpVerify'
import Home from './pages/Home'
import { useDispatch, useSelector } from 'react-redux'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { loadUserFromStorage } from './redux/slices/UserSlice'
import Profile from './pages/Profile'
import { connectToHub } from './signalr/singalRConnection'
import { registerSignalRListeners } from './signalr/signalRListeners'


export default function App()
{

  const { token, user } = useSelector((s) => s.user);
  const dispatch = useDispatch();
  const [loadingStorage, setLoadingStorage] = React.useState(true);

  useEffect(() =>
  {
    dispatch(loadUserFromStorage());
    setLoadingStorage(false);
  }, []);

  useEffect(() => {
    if(user?.id){
      connectToHub(user.id).then(() => {
        console.log("Connected to SignalR hub");
        registerSignalRListeners();
      }).catch((error) => {
        console.error("Error connecting to SignalR hub:", error);
      });
    }
  }, [user])
  
  if (loadingStorage)
  {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="flex-1 bg-gray-50 flex items-center justify-center p-4">
        <Routes>
          <Route path="/" element={token ? <Home /> : <Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<OtpVerify />} />
          <Route path='/profile' element={<Profile />} />
        </Routes>
      </div>

      <Footer />
    </div>
  );
}
