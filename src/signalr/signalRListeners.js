// src/signalr/signalRListeners.js
import { addIncomingMessage } from "../redux/slices/chatSlice.js";
import { addNewUser } from "../redux/slices/UserSlice.js";
import Store from "../redux/Store.js";
import { getConnection } from "./singalRConnection.js";

export const registerSignalRListeners = () =>
{
    const connection = getConnection();
    if (!connection) return;

    // 🔥 Listen for new message
    connection.on("ReceiveMessage", (msg) =>
    {
        console.log("Realtime message:", msg);
        Store.dispatch(addIncomingMessage(msg));
    });

    // 🔥 Listen when new user registers
    connection.on("NewUserRegistered", (user) =>
    {
        console.log("Realtime new user:", user);
        Store.dispatch(addNewUser(user));
    });
};
