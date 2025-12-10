import React from "react";

function Profile()
{
    // Get authData from localStorage
    const authData = JSON.parse(localStorage.getItem("authData"));

    // Safely extract user details
    const user = authData?.user;

    return (
        <div style={{ padding: "20px" }}>
            <h2>Profile Details</h2>

            {user ? (
                <div>
                    <p><strong>ID:</strong> {user.id}</p>
                    <p><strong>Name:</strong> {user.name}</p>
                    <p><strong>Mobile:</strong> {user.mobile}</p>
                </div>
            ) : (
                <p>No user data found.</p>
            )}
        </div>
    );
}

export default Profile;
