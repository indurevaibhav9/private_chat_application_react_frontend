import React from "react";

export default function IncomingCallPopup({ caller, onAccept, onReject })
{
    if (!caller) return null;

    return (
        <div className="fixed bottom-8 right-8 bg-white shadow-xl p-5 rounded-xl border w-64 animate-bounce">
            <p className="text-lg font-semibold">📞 Incoming Call</p>
            <p className="mt-2 text-gray-700">{caller} is calling...</p>

            <div className="flex justify-between mt-4">
                <button
                    onClick={onAccept}
                    className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                >
                    Accept
                </button>

                <button
                    onClick={onReject}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                >
                    Reject
                </button>
            </div>
        </div>
    );
}
