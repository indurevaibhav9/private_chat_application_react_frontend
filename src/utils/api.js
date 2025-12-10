import axios from "axios";
const API = import.meta.env.VITE_API_BASE;

const api = axios.create({
    baseURL: API,
});

// attach token automatically
api.interceptors.request.use((config) =>
{
    const auth = localStorage.getItem("authData");
    if (auth)
    {
        const { token } = JSON.parse(auth);
        if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;


export const fetchUsersAPI = async () =>
{
    try
    {
        const res = await api.get("/api/chat/users");

        return Array.isArray(res.data) ? res.data : res.data?.users || [];
    } catch (err)
    {
        console.error("Fetch users failed:", err);
        return null;
    }
};

