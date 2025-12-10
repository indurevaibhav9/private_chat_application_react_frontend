import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../redux/slices/UserSlice";
import { useNavigate, Link } from "react-router-dom";
import { Menu, X } from "lucide-react"; // optional icons

export default function Navbar()
{
    const [open, setOpen] = useState(false);
    const { user } = useSelector((s) => s.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () =>
    {
        dispatch(logout());
        navigate("/login");
    };

    return (
        <nav className="w-full bg-indigo-600 text-white shadow-md sticky top-0 left-0 z-50 ">
            <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">

                {/* LOGO */}
                <Link to="/" className="text-xl font-semibold tracking-wide">
                    ChatApp
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center gap-6">
                    <Link to="/" className="hover:underline">
                        Home
                    </Link>

                    <Link to="/profile" className="hover:underline">
                        Profile
                    </Link>

                    {/* User Info */}
                    {user ? (
                        <>
                            <span className="bg-white text-indigo-600 px-3 py-1 rounded-full font-semibold">
                                {user.name || user.mobile}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded-md"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link
                            to="/login"
                            className="bg-white text-indigo-600 px-3 py-1 rounded-md"
                        >
                            Login
                        </Link>
                    )}
                </div>

                {/* Mobile Button */}
                <button
                    className="md:hidden"
                    onClick={() => setOpen(!open)}
                >
                    {open ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Menu Dropdown */}
            {open && (
                <div className="md:hidden bg-indigo-700 w-full px-6 py-4 flex flex-col gap-4 text-lg">
                    <Link to="/" onClick={() => setOpen(false)}>Home</Link>
                    <Link to="/profile" onClick={() => setOpen(false)}>Profile</Link>

                    {user ? (
                        <>
                            <span className="bg-white text-indigo-600 px-3 py-1 rounded-md">
                                {user.name || user.mobile}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded-md"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="bg-white text-indigo-600 px-3 py-1 rounded-md">
                            Login
                        </Link>
                    )}
                </div>
            )}
        </nav>
    );
}
