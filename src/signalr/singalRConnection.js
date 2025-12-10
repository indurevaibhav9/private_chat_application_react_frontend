import * as signalR from "@microsoft/signalr";

let connection = null;

export const connectToHub = async (userId) => {
    connection = new signalR.HubConnectionBuilder()
        .withUrl(`${import.meta.env.VITE_API_BASE}/chatHub`)
        .withAutomaticReconnect()
        .build();

    await connection.start();
    console.log("Connected to SignalR");

    // Join user group
    await connection.invoke("RegisterUser", userId);

    return connection;
};

export const getConnection = () => connection;
