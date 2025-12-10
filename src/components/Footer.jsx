import React from "react";
import { Link } from "react-router-dom";

export default function Footer()
{
    return (
        <footer className="w-full bg-gray-900 text-gray-300 py-6 mt-10">
            <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-3 gap-6 text-center md:text-left">

                {/* Logo + App Name */}
                <div>
                    <h2 className="text-xl font-semibold text-white">ChatApp</h2>
                    <p className="text-sm mt-1">
                        Simple. Secure. Fast messaging platform.
                    </p>
                </div>

                {/* Quick Links */}
                <div>
                    <h3 className="font-semibold text-white mb-2">Links</h3>
                    <ul className="space-y-1">
                        <li><Link className="hover:underline" to="/">Home</Link></li>
                        <li><Link className="hover:underline" to="/profile">Profile</Link></li>
                        <li><Link className="hover:underline" to="/login">Login</Link></li>
                        <li><Link className="hover:underline" to="/register">Register</Link></li>
                    </ul>
                </div>

                {/* Info */}
                <div>
                    <h3 className="font-semibold text-white mb-2">Contact</h3>
                    <p className="text-sm">Email: support@chatapp.com</p>
                    <p className="text-sm">Phone: +91 9373052232</p>
                </div>

            </div>

            <hr className="border-gray-700 mt-6" />

            {/* Footer Bottom */}
            <div className="text-center py-3 text-sm text-gray-400">
                © {new Date().getFullYear()} ChatApp — All Rights Reserved.
            </div>
        </footer>
    );
}
