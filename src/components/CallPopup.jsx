export default function CallPopup({ callerId, onAccept, onReject }) {
    return (
        <div className="popup">
            <h3>{callerId} is calling</h3>
            <button onClick={onAccept}>Accept</button>
            <button onClick={onReject}>Reject</button>
        </div>
    );
}
