import React from 'react'
import { useDispatch } from 'react-redux'
import { registerUser, sendOtp } from '../redux/slices/UserSlice'
import { useNavigate } from 'react-router-dom'


export default function Register()
{
    const [form, setForm] = React.useState({ name: '', mobile: '', password: '', confirm: '' })
    const [sendingOtp, setSendingOtp] = React.useState(false)
    const dispatch = useDispatch()
    const navigate = useNavigate()


    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })


    const handleSendOtp = async () =>
    {
        if (!/^\d{10}$/.test(form.mobile)) return alert('Enter valid 10-digit mobile')
        setSendingOtp(true)
        try
        {
            alert("otp mobile : " + form.mobile)
            await dispatch(sendOtp(form.mobile)).unwrap()
            navigate('/verify-otp', { state: { mobile: form.mobile, next: 'register', payload: form } })
        } catch (err)
        {
            alert(err.message || 'Failed to send OTP')
        } finally { setSendingOtp(false) }
    }


    const handleRegister = async (e) =>
    {
        e.preventDefault()
        if (form.password !== form.confirm) return alert('Passwords do not match')
        try
        {
            alert(form.name + ", " + form.mobile + ", " + form.password)
            await dispatch(registerUser({ name: form.name, mobile: form.mobile, password: form.password })).unwrap()
            navigate('/')
        } catch (err)
        {
            alert(err.message || 'Registration failed')
        }
    }

    return (
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
            <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">
                Create Account
            </h2>

            <form onSubmit={handleRegister} className="space-y-4">

                {/* Name */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Name
                    </label>
                    <input
                        name="name"
                        value={form.name}
                        onChange={onChange}
                        className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                        placeholder="Enter your name"
                    />
                </div>

                {/* Mobile */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mobile (10 digits)
                    </label>
                    <input
                        name="mobile"
                        value={form.mobile}
                        onChange={onChange}
                        className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                        placeholder="Enter mobile number"
                    />

                    {/* Send OTP button */}
                    <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={sendingOtp}
                        className="mt-2 w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 transition"
                    >
                        {sendingOtp ? "Sending..." : "Send OTP"}
                    </button>
                </div>

                {/* Password */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password
                    </label>
                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={onChange}
                        className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                        placeholder="Enter password"
                    />
                </div>

                {/* Confirm Password */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Confirm Password
                    </label>
                    <input
                        type="password"
                        name="confirm"
                        value={form.confirm}
                        onChange={onChange}
                        className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                        placeholder="Re-enter password"
                    />
                </div>

                {/* Buttons */}
                <div className="pt-2 flex justify-between items-center">
                    <button
                        type="submit"
                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
                    >
                        Register
                    </button>

                    <a
                        href="/login"
                        className="text-sm text-indigo-600 hover:underline"
                    >
                        Have an account? Login
                    </a>
                </div>
            </form>
        </div>

    )
}