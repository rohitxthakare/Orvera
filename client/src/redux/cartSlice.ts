import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import type { Product } from "./productSlice";
import type { RootState } from "./store";

export interface CartItems {
    [itemId: string]: {
        [size: string]: number;
    };
}

interface CartState {
    cartItems: CartItems;
    currency: string;
    delivery_fee: number;
    error: string | null;
}

interface CartResponse {
    success: boolean;
    cartData: CartItems;
    message?: string;
}

interface AddToCartArgs {
    itemId: string;
    size: string;
    token: string;
}

interface UpdateCartArgs {
    itemId: string;
    size: string;
    quantity: number;
    token: string;
}

interface CartActionPayload {
    itemId: string;
    size: string;
}

interface UpdateCartPayload extends CartActionPayload {
    quantity: number;
}

export const fetchCart = createAsyncThunk<
    CartItems,
    string,
    { rejectValue: string }
>(
    "cart/fetchCart",
    async (token, { rejectWithValue }) => {
        try {
            const response = await axios.post<CartResponse>(
                `${import.meta.env.VITE_BACKEND_URL}/api/cart/get`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                return response.data.cartData;
            }

            return rejectWithValue(
                response.data.message || "Failed to fetch cart"
            );
        } catch (error: unknown) {
            const message = axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message
                : error instanceof Error
                    ? error.message
                    : "Something went wrong";

            return rejectWithValue(message || "Failed to fetch cart");
        }
    }
);

export const addToCart = createAsyncThunk<
    CartActionPayload,
    AddToCartArgs,
    { rejectValue: string }
>(
    "cart/addToCart",
    async ({ itemId, size, token }, { rejectWithValue }) => {
        try {
            if (!token) {
                return { itemId, size };
            }

            const response = await axios.post<{ success: boolean; message?: string }>(
                `${import.meta.env.VITE_BACKEND_URL}/api/cart/add`,
                { itemId, size },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.data.success) {
                return rejectWithValue(
                    response.data.message || "Failed to add item"
                );
            }

            return { itemId, size };
        } catch (error: unknown) {
            const message = axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message
                : error instanceof Error
                    ? error.message
                    : "Something went wrong";

            return rejectWithValue(message || "Failed to add item");
        }
    }
);

export const updateCart = createAsyncThunk<
    UpdateCartPayload,
    UpdateCartArgs,
    { rejectValue: string }
>(
    "cart/updateCart",
    async ({ itemId, size, quantity, token }, { rejectWithValue }) => {
        try {
            if (!token) {
                return { itemId, size, quantity };
            }

            const response = await axios.post<{ success: boolean; message?: string }>(
                `${import.meta.env.VITE_BACKEND_URL}/api/cart/update`,
                { itemId, size, quantity },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.data.success) {
                return rejectWithValue(
                    response.data.message || "Failed to update cart"
                );
            }

            return { itemId, size, quantity };
        } catch (error: unknown) {
            const message = axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message
                : error instanceof Error
                    ? error.message
                    : "Something went wrong";

            return rejectWithValue(message || "Failed to update cart");
        }
    }
);

const initialState: CartState = {
    cartItems: {},
    currency: "$",
    delivery_fee: 10,
    error: null
};

const cartSlice = createSlice({
    name: "cart",
    initialState,

    reducers: {
        setCartItems: (state, action: { payload: CartItems }) => {
            state.cartItems = action.payload;
        },

        clearCart: (state) => {
            state.cartItems = {};
        }
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchCart.fulfilled, (state, action) => {
                state.cartItems = action.payload;
                state.error = null;
            })

            .addCase(fetchCart.rejected, (state, action) => {
                state.error = action.payload || "Failed to fetch cart";
            })

            // Add item immediately
            .addCase(addToCart.pending, (state, action) => {
                const { itemId, size } = action.meta.arg;

                if (state.cartItems[itemId]) {
                    state.cartItems[itemId][size] =
                        (state.cartItems[itemId][size] || 0) + 1;
                } else {
                    state.cartItems[itemId] = { [size]: 1 };
                }
            })

            // Update quantity immediately
            .addCase(updateCart.pending, (state, action) => {
                const { itemId, size, quantity } = action.meta.arg;

                if (!state.cartItems[itemId]) return;

                if (quantity === 0) {
                    delete state.cartItems[itemId][size];

                    if (Object.keys(state.cartItems[itemId]).length === 0) {
                        delete state.cartItems[itemId];
                    }
                } else {
                    state.cartItems[itemId][size] = quantity;
                }
            });
    }
});

export const selectCartCount = (state: RootState): number => {
    const cartItems = state.cart.cartItems;

    let totalCount = 0;

    for (const itemId in cartItems) {
        for (const size in cartItems[itemId]) {
            totalCount += cartItems[itemId][size];
        }
    }

    return totalCount;
};

export const selectCartAmount = (state: RootState): number => {
    const cartItems = state.cart.cartItems;
    const products: Product[] = state.products.products;

    let totalAmount = 0;

    for (const itemId in cartItems) {
        const itemInfo = products.find((p) => p._id === itemId);

        if (itemInfo) {
            for (const size in cartItems[itemId]) {
                totalAmount += itemInfo.price * cartItems[itemId][size];
            }
        }
    }

    return totalAmount;
};

export const { setCartItems, clearCart } = cartSlice.actions;

export default cartSlice.reducer;
