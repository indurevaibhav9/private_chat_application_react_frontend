import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'
import { act } from 'react';

const API = import.meta.env.VITE_API_BASE || '';

export const sendOtp = createAsyncThunk('user/sendOtp', async (mobile, thunkAPI) =>
{
    const res = await axios.post(`${API}/api/user/send-otp`, { mobile })
    return res.data
})

export const verifyOtp = createAsyncThunk('user/verifyOtp', async ({ mobile, otp }, thunkAPI) =>
{
    const res = await axios.post(`${API}/api/user/verify-otp`, { mobile, otp })
    return res.data
})

export const registerUser = createAsyncThunk('/api/auth/register', async (payload, thunkAPI) =>
{
    const res = await axios.post(`${API}/api/auth/register`, payload)
    return res.data
})

export const loginWithPassword = createAsyncThunk('/api/auth/login', async (payload, thunkAPI) =>
{
    const res = await axios.post(`${API}/api/auth/login`, payload)
    return res.data
})

export const loginWithOtp = createAsyncThunk('user/loginOtp', async (payload, thunkAPI) =>
{
    const res = await axios.post(`${API}/api/user/login-otp`, payload)
    return res.data
})


export const GetAllUsers = createAsyncThunk('user/getAllUsers', async ({ currentUserId }) =>
{
    const res = await axios.get(`${API}/api/Chat/users/${currentUserId}`);
    return res.data
})

const initialState = {
    user: null,
    token: null,
    selectedUser: null,
    status: 'idle',
    error: null,
    allUsers: []
}

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {

        logout(state)
        {
            state.user = null
            state.token = null
            state.selectedUser = null
            localStorage.removeItem("authData");
        },

        loadUserFromStorage(state)
        {
            const stored = localStorage.getItem("authData");
            if (stored)
            {
                const parsed = JSON.parse(stored);
                state.user = parsed.user;
                state.token = parsed.token;
            }
        },

        setToUser(state, action)
        {
            state.selectedUser = action.payload
        },

        addNewUser(state, action)
        {
            state.allUsers.push(action.payload);
        },

    },

    extraReducers: (builder) =>
    {
        builder
            .addCase(registerUser.fulfilled, (state, action) =>
            {
                state.user = action.payload.user || null
                state.token = action.payload.token || null
                state.status = 'succeeded'
            })
            .addCase(loginWithPassword.fulfilled, (state, action) =>
            {
                state.user = action.payload.user || null
                state.token = action.payload.token || null
                state.status = 'succeeded'
                localStorage.setItem(
                    "authData",
                    JSON.stringify({
                        user: action.payload.user,
                        token: action.payload.token,
                    })
                );
            })
            .addCase(loginWithOtp.fulfilled, (state, action) =>
            {
                state.user = action.payload.user || null
                state.token = action.payload.token || null
                state.status = 'succeeded'
            })
            .addCase(GetAllUsers.fulfilled, (state, action) =>
            {
                state.allUsers = action.payload || []
            })
            .addMatcher(
                (action) => action.type.endsWith('/pending'),
                (state) =>
                {
                    state.status = 'loading'
                    state.error = null
                }
            )
            .addMatcher(
                (action) => action.type.endsWith('/rejected'),
                (state, action) =>
                {
                    state.status = 'failed'
                    state.error = action.error?.message || 'Something went wrong'
                }
            )
            .addMatcher(
                (action) =>
                    action.type === registerUser.fulfilled.type ||
                    action.type === loginWithOtp.fulfilled.type ||
                    action.type === loginWithPassword.fulfilled.type,
                (state, action) =>
                {
                    state.user = action.payload.user;
                    state.token = action.payload.token;
                    state.status = "succeeded";

                    localStorage.setItem(
                        "authData",
                        JSON.stringify({
                            user: action.payload.user,
                            token: action.payload.token,
                        })
                    );
                }
            )
    },
})

export const { logout, setToUser, loadUserFromStorage, addNewUser } = userSlice.actions
export default userSlice.reducer
