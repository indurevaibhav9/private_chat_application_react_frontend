import React from 'react'
import { useDispatch } from 'react-redux'
import { loginWithPassword, sendOtp } from '../redux/slices/UserSlice'
import { useNavigate } from 'react-router-dom'

export default function Login()
{
    const [mode, setMode] = React.useState('otp')
    const [mobile, setMobile] = React.useState('')
    const [password, setPassword] = React.useState('')
    const [errors, setErrors] = React.useState({})
    const [loading, setLoading] = React.useState(false)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    // Validate fields
    const validateMobile = () =>
    {
        if (!mobile) return "Mobile number is required"
        if (!/^\d{10}$/.test(mobile)) return "Enter a valid 10-digit mobile number"
        return ""
    }

    const validatePassword = () =>
    {
        if (!password) return "Password is required"
        if (password.length < 6) return "Password must be at least 6 characters"
        return ""
    }

    const handleSendOtp = async () =>
    {
        const mobileError = validateMobile()
        if (mobileError)
        {
            setErrors({ mobile: mobileError })
            return
        }
        setErrors({})

        setLoading(true)
        try
        {
            await dispatch(sendOtp(mobile)).unwrap()
            navigate('/verify-otp', { state: { mobile, next: 'login' } })
        } catch (err)
        {
            alert(err.message || 'Failed to send OTP')
        } finally { setLoading(false) }
    }

    const handlePasswordLogin = async (e) =>
    {
        e.preventDefault()

        const mobileError = validateMobile()
        const passwordError = validatePassword()
        if (mobileError || passwordError)
        {
            setErrors({ mobile: mobileError, password: passwordError })
            return
        }
        setErrors({})

        setLoading(true)
        try
        {
            await dispatch(loginWithPassword({ mobile, password })).unwrap()
            navigate('/')
        } catch (err)
        {
            alert(err.message || 'Login failed')
        } finally { setLoading(false) }
    }

    return (
        <div className="w-full max-w-md bg-white p-6 rounded shadow">
            <h2 className="text-2xl font-semibold mb-4">Login</h2>

            <div className="mb-4 flex gap-2">
                <button
                    onClick={() => { setMode('otp'); setErrors({}) }}
                    className={`px-3 py-1 rounded ${mode === 'otp' ? 'bg-indigo-600 text-white' : 'border'}`}>
                    OTP
                </button>

                <button
                    onClick={() => { setMode('password'); setErrors({}) }}
                    className={`px-3 py-1 rounded ${mode === 'password' ? 'bg-indigo-600 text-white' : 'border'}`}>
                    Password
                </button>
            </div>

            {mode === 'otp' ? (
                <div>
                    <label className="block mb-2">Mobile</label>
                    <input
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className="input w-full border px-3 py-2 rounded"
                    />
                    {errors.mobile && (
                        <p className="text-red-600 text-sm mt-1">{errors.mobile}</p>
                    )}

                    <div className="mt-3 flex justify-between items-center">
                        <button
                            onClick={handleSendOtp}
                            className="btn bg-indigo-600 text-white px-4 py-2 rounded"
                            disabled={loading}>
                            {loading ? 'Sending...' : 'Send OTP'}
                        </button>
                        <a href="/register" className="text-sm underline">Create account</a>
                    </div>
                </div>
            ) : (
                <form onSubmit={handlePasswordLogin}>
                    <label className="block mb-2">Mobile</label>
                    <input
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className="input w-full border px-3 py-2 rounded"
                    />
                    {errors.mobile && (
                        <p className="text-red-600 text-sm mt-1">{errors.mobile}</p>
                    )}

                    <label className="block mt-3 mb-2">Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="input w-full border px-3 py-2 rounded"
                    />
                    {errors.password && (
                        <p className="text-red-600 text-sm mt-1">{errors.password}</p>
                    )}

                    <div className="mt-4 flex justify-between items-center">
                        <button
                            type="submit"
                            className="btn-primary bg-indigo-600 text-white px-4 py-2 rounded">
                            Login
                        </button>
                        <a href="/register" className="text-sm underline">Create account</a>
                    </div>
                </form>
            )}
        </div>
    )
}
