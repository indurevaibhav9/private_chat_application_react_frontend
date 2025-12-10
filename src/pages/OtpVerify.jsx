import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { verifyOtp, loginWithOtp } from '../redux/slices/UserSlice'

export default function OtpVerify()
{
    const loc = useLocation()
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { mobile, next, payload } = loc.state || {}
    const [otp, setOtp] = React.useState('')
    const [verifying, setVerifying] = React.useState(false)

    React.useEffect(() =>
    {
        if (!mobile) navigate('/login')
    }, [mobile, navigate])

    const handleVerify = async () =>
    {
        if (!/^[0-9]{4,6}$/.test(otp)) return alert('Enter valid OTP')
        setVerifying(true)
        try
        {
            // If verifying as part of registration flow, call verifyOtp endpoint
            if (next === 'register')
            {
                await dispatch(verifyOtp({ mobile, otp })).unwrap()
                // After verification, complete registration by calling backend endpoint with payload + verification
                // We assume server created and returned token on verify; if not, server may require another call.
                navigate('/')
            } else
            {
                // login flow via otp
                await dispatch(loginWithOtp({ mobile, otp })).unwrap()
                navigate('/')
            }
        } catch (err)
        {
            alert(err.message || 'OTP verification failed')
        } finally { setVerifying(false) }
    }

    return (
        <div className="w-full max-w-md bg-white p-6 rounded shadow">
            <h2 className="text-2xl font-semibold mb-4">Verify OTP</h2>
            <p className="text-sm mb-4">We sent an OTP to <strong>{mobile}</strong></p>
            <input value={otp} onChange={(e) => setOtp(e.target.value)} className="input" placeholder="Enter OTP" />
            <div className="mt-4 flex justify-between items-center">
                <button onClick={handleVerify} className="btn-primary" disabled={verifying}>{verifying ? 'Verifying...' : 'Verify'}</button>
                <a href="/login" className="text-sm">Back to login</a>
            </div>
        </div>
    )
}
