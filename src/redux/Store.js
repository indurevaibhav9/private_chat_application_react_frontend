
import { configureStore } from '@reduxjs/toolkit';
import UserReducer from './slices/UserSlice';
import ChatReducer from './slices/chatSlice';
// import MessagesReducer from './slices/MessagesSlice';

const Store = configureStore({
    reducer: {
        user: UserReducer,
        chat: ChatReducer,
        // messages: MessagesReducer,
    }
});

export default Store;