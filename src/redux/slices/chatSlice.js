import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";
const API = import.meta.env.VITE_API_BASE || '';

export const fetchMessages = createAsyncThunk(
    "chat/fetchMessages",
    async ({ senderId, receiverId }) =>
    {
        const res = await api.get(`${API}/api/Chat/messages?senderId=${senderId}&receiverId=${receiverId}`, {
            params: { senderId, receiverId }
        });
        return res.data;
    }
);

export const sendTextMessage = createAsyncThunk(
    "chat/sendTextMessage",
    async (formData) =>
    {
        const response = await api.post(`${API}/api/Chat/send-text`, formData, {
        });
        return response.data;
    }
);

export const sendFileMessage = createAsyncThunk(
    "chat/sendFileMessage",
    async (formData) =>
    {
        const response = await api.post(`${API}/api/Chat/send-file`, formData, {
            headers: { "Content-Type": "multipart/form-data" }
        });
        return response.data;
    }
);

export const markMessagesAsRead = createAsyncThunk(
    "chat/markMessagesAsRead",
    async ({ senderId, receiverId }) =>
    {
        const response = await api.patch(`${API}/api/Chat/mark-seen?userId=${senderId}&senderId=${receiverId}`, { senderId, receiverId });
        return response.data;
    }
);

const initialState = {
    Conversations: [],
    status: "idle",
    error: null,
    activeChatUserId: null,
};

const chatSlice = createSlice({
    name: "chat",
    initialState,

    reducers: {
        addIncomingMessage(state, action)
        {
            const { senderId } = action.payload;

            if (!state.messagesByUser[senderId])
            {
                state.messagesByUser[senderId] = [];
            }

            state.messagesByUser[senderId].push(action.payload);
        },

        setActiveChatUser(state, action)
        {
            state.activeChatUserId = action.payload;
        },

        addIncomingMessage(state, action)
        {
            if(state.status === "idle") return ;
            state.Conversations.push(action.payload);
        }

    },

    extraReducers: (builder) =>
    {
        builder
            .addCase(fetchMessages.pending, (state) =>
            {
                state.status = "loading";
            })
            .addCase(fetchMessages.fulfilled, (state, action) =>
            {
                state.Conversations = action.payload;
                state.status = "succeeded";
            })
            .addCase(fetchMessages.rejected, (state, action) =>
            {
                state.status = "failed";
                state.error = action.error.message;
            })
            .addCase(sendTextMessage.fulfilled, (state, action) =>
            {
                const newMessage = action.payload;
                state.Conversations.push(newMessage);
            })
            .addCase(sendFileMessage.fulfilled, (state, action) =>
            {
                const newMessage = action.payload;
                state.Conversations.push(newMessage);
            });
    },
});

export const { addIncomingMessage, setActiveChatUser } = chatSlice.actions;
export default chatSlice.reducer;
