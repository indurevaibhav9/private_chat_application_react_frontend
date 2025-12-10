import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Sidebar from '../components/Sidebar';
import MainSection from '../components/MainContent.jsx';
import { GetAllUsers } from '../redux/slices/UserSlice.js';

import { getConnection } from "../signalr/singalRConnection.js";
import { handleOffer, handleAnswer, handleIceCandidate } from "../signalr/CallService.js";

import IncomingCallPopup from '../components/IncomingCallPopup.jsx';
import CallScreen from '../components/CallScreen.jsx';

export default function Home()
{

    const dispatch = useDispatch();
    const { user: currentUser, selectedUser, allUsers } = useSelector((state) => state.user);

    const [incomingCall, setIncomingCall] = useState(null);
    const [inCall, setInCall] = useState(false);
    const [remoteUserId, setRemoteUserId] = useState(null);

    useEffect(() =>
    {
        const connection = getConnection();
        if (!connection) return;

        console.log("Home: SignalR listeners attached");

        connection.on("IncomingCall", (callerId) =>
        {
            console.log("Incoming Call from:", callerId);
            setIncomingCall(callerId);
            setRemoteUserId(callerId);
        });

        connection.on("CallAccepted", async (receiverId) =>
        {
            console.log("Call Accepted");

            const offer = await window.peerConnection.createOffer();
            await window.peerConnection.setLocalDescription(offer);

            await connection.invoke("SendSdp", receiverId, JSON.stringify(offer));
        });

        connection.on("ReceiveSdp", async (sdp) =>
        {
            const desc = JSON.parse(sdp);

            if (desc.type === "offer")
            {
                await handleOffer(connection, sdp, remoteUserId);
            } else
            {
                await handleAnswer(sdp);
            }
        });

        connection.on("ReceiveIceCandidate", async (candidate) =>
        {
            await handleIceCandidate(candidate);
        });

        connection.on("CallEnded", () =>
        {
            console.log("Call Ended");
            cleanupCallUI();
        });

        return () =>
        {
            connection.off("IncomingCall");
            connection.off("CallAccepted");
            connection.off("ReceiveSdp");
            connection.off("ReceiveIceCandidate");
            connection.off("CallEnded");
        };
    }, [remoteUserId]);

    const cleanupCallUI = () =>
    {
        if (window.localStream) window.localStream.getTracks().forEach(t => t.stop());
        if (window.peerConnection) window.peerConnection.close();

        window.peerConnection = null;
        window.localStream = null;
        window.remoteStream = null;

        setInCall(false);
        setIncomingCall(null);
    };

    useEffect(() =>
    {
        if (currentUser)
        {
            dispatch(GetAllUsers({ currentUserId: currentUser.id }));
        }
    }, [currentUser]);

    const handleAcceptCall = async () =>
    {
        const connection = getConnection();

        await connection.invoke("AcceptCall", incomingCall, currentUser.id);

        setInCall(true);
        setIncomingCall(null);
    };

    const handleRejectCall = async () =>
    {
        const connection = getConnection();
        await connection.invoke("RejectCall", incomingCall, currentUser.id);

        setIncomingCall(null);
    };

    return (
        <div className="w-full h-screen flex overflow-hidden bg-gray-100 relative">

            {/* Header */}
            <div className="absolute top-0 left-0 w-full bg-white border-b p-4 flex justify-between items-center z-10">
                <h1 className="text-lg font-semibold">Welcome {currentUser?.name || currentUser?.mobile}</h1>
            </div>

            {/* Layout */}
            <div className="w-full flex pt-16 overflow-hidden h-full">
                <Sidebar users={allUsers} />
                <MainSection selectedUser={selectedUser} />
            </div>

            {/* Incoming call popup */}
            <IncomingCallPopup
                caller={incomingCall}
                onAccept={handleAcceptCall}
                onReject={handleRejectCall}
            />

            {/* Call Screen UI */}
            {inCall && (
                <CallScreen
                    remoteUserId={remoteUserId}
                    onEndCall={() =>
                    {
                        const connection = getConnection();
                        connection.invoke("EndCall", currentUser.id, remoteUserId);
                        cleanupCallUI();
                    }}
                />
            )}
        </div>
    );
}
