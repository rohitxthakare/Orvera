import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface UserInfo {
    userId: string;
    name: string;
    email: string;
    contact: string;
    address: string;
    role: string;
    token: string;
}

const initialUserInfo: UserInfo = {
    userId: "",
    name: "",
    email: "",
    contact: "",
    address: "",
    role: "",
    token: ""
};

interface AuthState {
    userInfo: UserInfo;
}

const savedUserInfo = localStorage.getItem("userInfo");

const initialState: AuthState = {
    userInfo: savedUserInfo
        ? JSON.parse(savedUserInfo) as UserInfo
        : initialUserInfo
};

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        setUserInfo: (state, action: PayloadAction<UserInfo>) => {
            state.userInfo = action.payload;

            localStorage.setItem(
                "userInfo",
                JSON.stringify(action.payload)
            );
        },

        logoutUser: (state) => {
            state.userInfo = initialUserInfo;
            localStorage.removeItem("userInfo");
        }
    }
});

export const { setUserInfo, logoutUser } = authSlice.actions;

export default authSlice.reducer;