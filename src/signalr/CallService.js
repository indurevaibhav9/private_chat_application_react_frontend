let peerConnection;
let localStream;

export const startCall = async (connection, callerId, receiverId) =>
{
    connection.invoke("StartCall", callerId, receiverId);
};

export const acceptCall = async (connection, callerId, receiverId) =>
{
    connection.invoke("AcceptCall", callerId, receiverId);
    await createPeerConnection(connection, callerId);
};

export const rejectCall = async (connection, callerId, receiverId) =>
{
    connection.invoke("RejectCall", callerId, receiverId);
};

async function createPeerConnection(connection, otherUserId)
{
    peerConnection = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });

    localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
    });

    localStream.getTracks().forEach(track =>
    {
        peerConnection.addTrack(track, localStream);
    });

    peerConnection.ontrack = (event) =>
    {
        document.getElementById("remoteVideo").srcObject = event.streams[0];
    };

    peerConnection.onicecandidate = (event) =>
    {
        if (event.candidate)
        {
            connection.invoke("SendIceCandidate", otherUserId, JSON.stringify(event.candidate));
        }
    };

    return peerConnection;
}

export const handleOffer = async (connection, offer, fromUser) =>
{
    await createPeerConnection(connection, fromUser);

    await peerConnection.setRemoteDescription(new RTCSessionDescription(JSON.parse(offer)));

    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);

    connection.invoke("SendSdp", fromUser, JSON.stringify(answer));
};

export const handleAnswer = async (answer) =>
{
    await peerConnection.setRemoteDescription(new RTCSessionDescription(JSON.parse(answer)));
};

export const handleIceCandidate = async (candidate) =>
{
    await peerConnection.addIceCandidate(new RTCIceCandidate(JSON.parse(candidate)));
};
