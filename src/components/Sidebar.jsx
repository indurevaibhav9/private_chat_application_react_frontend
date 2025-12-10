import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setToUser } from "../redux/slices/UserSlice";

export default function Sidebar({ users })
{

    const dispatch = useDispatch();
    const { currentUser, selectedUser } = useSelector(state => state.user);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    // Handle loading when users arrive
    useEffect(() =>
    {
        if (Array.isArray(users))
        {
            setLoading(false);
        }
    }, [users]);

    // Proper search filter
    const filteredUsers = Array.isArray(users)
        ? users.filter(user =>
        {
            const name = user?.name?.toLowerCase() || "";
            const query = search.toLowerCase();
            return name.includes(query);
        })
        : [];

    return (
        <div className="w-1/3 max-w-xs h-full bg-white border-r p-4 flex flex-col">

            {/* Search Input */}
            <input
                type="text"
                placeholder="Search users..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                   focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none 
                   mb-4 shadow-sm transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {/* Loading */}
            {loading && (
                <p className="text-gray-500 text-sm text-center py-2">Loading users...</p>
            )}

            {/* Users List */}
            {!loading && (
                <div className="overflow-y-auto space-y-2 pr-1">

                    {filteredUsers.length > 0 ? (
                        filteredUsers.map(u => (
                            <div
                                key={u.id}
                                onClick={() => dispatch(setToUser(u))}
                                className={`p-3 rounded-lg cursor-pointer transition border 
                            
                            ${selectedUser?.id === u.id
                                        ? "bg-indigo-600 text-white border-indigo-600 shadow"
                                        : "bg-gray-100 hover:bg-gray-200 text-gray-800 border-gray-300"
                                    }
                        `}
                            >
                                <div className="font-semibold">{u.name}</div>
                                <div className="text-sm opacity-80">{u.mobile}</div>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500 text-center py-2">No users found</p>
                    )}

                </div>
            )}
        </div>

    );
}
