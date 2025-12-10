import React, { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import
{
    fetchMessages,
    markMessagesAsRead,
    sendFileMessage,
    sendTextMessage
} from "../redux/slices/chatSlice";
import { getConnection } from "../signalr/singalRConnection";
import CallScreen from "./CallScreen";

export default function MainContent({ selectedUser })
{

    const dispatch = useDispatch();
    const { user } = useSelector((s) => s.user);
    const { Conversations } = useSelector((s) => s.chat);

    const [input, setInput] = useState("");
    const [file, setFile] = useState(null);
    const messageEndRef = useRef(null);

    const [inCall, setInCall] = useState(false);
    const [remoteUserId, setRemoteUserId] = useState(null);
    const [filePreview, setFilePreview] = useState(null);
    const messages = selectedUser ? Conversations || [] : [];

    useEffect(() =>
    {
        if (messageEndRef.current)
        {
            messageEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    useEffect(() =>
    {
        if (!selectedUser || !user?.id) return;

        dispatch(fetchMessages({ senderId: user.id, receiverId: selectedUser.id }));
        dispatch(markMessagesAsRead({ senderId: user.id, receiverId: selectedUser.id }));
    }, [selectedUser, user]);

    const handleSend = (e) =>
    {
        e.preventDefault();
        if (!input.trim() && !file) return;

        if (input.trim())
        {
            dispatch(sendTextMessage({
                senderId: user.id,
                receiverId: selectedUser.id,
                text: input
            }));
        }

        if (file)
        {
            const fd = new FormData();
            fd.append("file", file);
            fd.append("senderId", user.id);
            fd.append("receiverId", selectedUser.id);
            fd.append("messageType", "file");

            dispatch(sendFileMessage(fd));
        }

        setInput("");
        setFile(null);
        setFilePreview(null);
    };

    const handleStartCall = async () =>
    {
        if (!selectedUser) return;

        const connection = getConnection();

        // Create PeerConnection
        window.peerConnection = new RTCPeerConnection({
            iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
        });

        window.remoteStream = new MediaStream();

        window.peerConnection.ontrack = (event) =>
        {
            event.streams[0].getTracks().forEach(track =>
            {
                window.remoteStream.addTrack(track);
            });
        };

        window.peerConnection.onicecandidate = (event) =>
        {
            if (event.candidate)
            {
                connection.invoke(
                    "SendIceCandidate",
                    selectedUser.id,
                    JSON.stringify(event.candidate)
                );
            }
        };

        window.localStream = await navigator.mediaDevices.getUserMedia({
            video: true, audio: true
        });

        window.localStream.getTracks().forEach(track =>
            window.peerConnection.addTrack(track, window.localStream)
        );

        await connection.invoke("StartCall", user.id, selectedUser.id);

        setRemoteUserId(selectedUser.id);
        setInCall(true);
    };

    return (
        <div className="flex-1 flex flex-col">

            {/* Header */}
            <div className="h-14 bg-white border-b flex items-center px-4 justify-between">
                <span className="font-semibold">{selectedUser?.name || "Welcome to Chat"}</span>

                {selectedUser && (
                    <button
                        onClick={handleStartCall}
                        className="bg-green-500 text-white px-3 py-1 rounded-lg shadow hover:bg-green-600 transition"
                    >
                        📞 Call
                    </button>
                )}
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-3">
                {!selectedUser ? (
                    <p className="text-gray-500 text-center mt-10">
                        Select a user to start chatting.
                    </p>
                ) : (
                    <>
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex ${msg.senderId === user.id ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`max-w-[70%] px-4 py-3 rounded-xl shadow-md 
                                        ${msg.senderId === user.id
                                            ? "bg-blue-600 text-white rounded-br-none"
                                            : "bg-gray-300 text-black rounded-bl-none"
                                        }`}
                                >
                                    {msg.text && <p>{msg.text}</p>}
                                    {msg.fileUrl && (
                                        <a href={msg.fileUrl} target="_blank" rel="noreferrer">
                                            📎 {msg.fileName}
                                        </a>
                                    )}
                                </div>
                            </div>
                        ))}
                        <div ref={messageEndRef} />
                    </>
                )}
            </div>

            {/* Input */}
            {selectedUser && (
                <div className="p-4 bg-white border-t flex items-center gap-2">
                    {filePreview && (
                        <div className="px-4 pb-2">
                            {filePreview !== "pdf" && filePreview !== "file" ? (
                                <img
                                    src={filePreview}
                                    alt="preview"
                                    className="w-20 h-20 rounded border object-cover"
                                />
                            ) : filePreview === "pdf" ? (
                                <div className="p-2 bg-red-100 border rounded text-red-700">
                                    📄 PDF Selected: {file?.name}
                                </div>
                            ) : (
                                <div className="p-2 bg-gray-100 border rounded text-gray-700">
                                    📁 File Selected: {file?.name}
                                </div>
                            )}
                        </div>
                    )}

                    <label className="cursor-pointer text-lg">
                        📎
                        <input
                            type="file"
                            className="hidden"
                            onChange={(e) =>
                            {
                                const selected = e.target.files[0];
                                setFile(selected);

                                if (!selected)
                                {
                                    setFilePreview(null);
                                    return;
                                }

                                // If it's an image, show preview
                                if (selected.type.startsWith("image/"))
                                {
                                    setFilePreview(URL.createObjectURL(selected));
                                }
                                // If it's a PDF
                                else if (selected.type === "application/pdf")
                                {
                                    setFilePreview("pdf");
                                }
                                // Any other file type
                                else
                                {
                                    setFilePreview("file");
                                }
                            }}
                        />
                    </label>

                    <form onSubmit={handleSend} className="flex-1 flex gap-2">
                        <input
                            className="flex-1 border p-2 rounded"
                            placeholder="Type..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                        />

                        <button className="bg-blue-500 text-white px-4 py-2 rounded">Send</button>
                    </form>
                </div>
            )}

            {/* Call UI */}
            {inCall && (
                <CallScreen
                    remoteUserId={remoteUserId}
                    onEndCall={() =>
                    {
                        const connection = getConnection();
                        connection.invoke("EndCall", user.id, selectedUser.id);
                        setInCall(false);
                    }}
                />
            )}
        </div>
    );
}
