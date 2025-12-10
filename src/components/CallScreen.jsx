import React, { useEffect, useRef, useState } from "react";

export default function CallScreen({ onEndCall })
{
    const localRef = useRef(null);
    const remoteRef = useRef(null);

    const [micOn, setMicOn] = useState(true);
    const [camOn, setCamOn] = useState(true);

    useEffect(() =>
    {
        console.log("📺 CallScreen Mounted");

        // Attach existing streams
        if (window.localStream)
            localRef.current.srcObject = window.localStream;

        if (window.remoteStream)
            remoteRef.current.srcObject = window.remoteStream;

        // ❗ IMPORTANT: No cleanup here — that was causing auto-unmount feel
    }, []);

    // Clean resources properly
    const safeEndCall = () =>
    {
        console.log("🛑 Ending Call — Stopping streams and closing peer");

        // Stop local tracks
        if (window.localStream)
        {
            window.localStream.getTracks().forEach(t => t.stop());
        }

        // Stop remote tracks
        if (window.remoteStream)
        {
            window.remoteStream.getTracks().forEach(t => t.stop());
        }

        // Close PeerConnection
        if (window.peerConnection)
        {
            try { window.peerConnection.close(); } catch (e) { }
        }

        // Clear video element streams
        if (localRef.current) localRef.current.srcObject = null;
        if (remoteRef.current) remoteRef.current.srcObject = null;

        // Clear globals
        window.localStream = null;
        window.remoteStream = null;
        window.peerConnection = null;

        // Call parent handler
        onEndCall();
    };

    const toggleMic = () =>
    {
        const audio = window.localStream?.getAudioTracks()[0];
        if (audio)
        {
            audio.enabled = !audio.enabled;
            setMicOn(audio.enabled);
        }
    };

    const toggleCam = () =>
    {
        const video = window.localStream?.getVideoTracks()[0];
        if (video)
        {
            video.enabled = !video.enabled;
            setCamOn(video.enabled);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">

            <div className="flex flex-col items-center gap-4">

                <video
                    ref={remoteRef}
                    autoPlay
                    playsInline
                    className="w-96 rounded-lg bg-gray-800"
                />

                <video
                    ref={localRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-40 rounded-lg bg-gray-700"
                />

                <div className="flex gap-4 mt-4">
                    <button
                        onClick={toggleMic}
                        className="px-4 py-2 bg-white rounded"
                    >
                        {micOn ? "Mute" : "Unmute"}
                    </button>

                    <button
                        onClick={toggleCam}
                        className="px-4 py-2 bg-white rounded"
                    >
                        {camOn ? "Camera Off" : "Camera On"}
                    </button>

                    <button
                        onClick={safeEndCall}
                        className="px-4 py-2 bg-red-600 text-white rounded"
                    >
                        End Call
                    </button>
                </div>

            </div>

        </div>
    );
}
