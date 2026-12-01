import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

interface OrderItem {
    _id?: string;
    name?: string;
    image?: string[];
    size?: string;
    quantity?: number;
    price?: number;
    status: string;
    payment: string;
    paymentMethod: string;
    date: string | number;
}

interface BackendOrder {
    items: Omit<OrderItem, "status" | "payment" | "paymentMethod" | "date">[];
    status: string;
    payment: string;
    paymentMethod: string;
    date: string | number;
}

interface OrdersResponse {
    success: boolean;
    orders: BackendOrder[];
    message?: string;
}

interface FetchOrdersArgs {
    token: string;
    userId: string;
}

interface OrderState {
    orders: OrderItem[];
    error: string | null;
}

export const fetchOrders = createAsyncThunk<
    OrderItem[],
    FetchOrdersArgs,
    { rejectValue: string }
>(
    "orders/fetchOrders",
    async ({ token, userId }, { rejectWithValue }) => {
        try {
            const response = await axios.post<OrdersResponse>(
                `${import.meta.env.VITE_BACKEND_URL}/api/order/userorders`,
                { userId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.data.success) {
                return rejectWithValue(
                    response.data.message || "Failed to fetch orders"
                );
            }

            const allOrdersItem: OrderItem[] = [];

            response.data.orders.forEach((order) => {
                order.items.forEach((item) => {
                    allOrdersItem.push({
                        ...item,
                        status: order.status,
                        payment: order.payment,
                        paymentMethod: order.paymentMethod,
                        date: order.date
                    });
                });
            });

            return allOrdersItem.reverse();

        } catch (error: unknown) {
            const message = axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message
                : error instanceof Error
                    ? error.message
                    : "Something went wrong";

            return rejectWithValue(message || "Failed to fetch orders");
        }
    }
);

const initialState: OrderState = {
    orders: [],
    error: null
};

const orderSlice = createSlice({
    name: "orders",
    initialState,

    reducers: {
        clearOrders: (state) => {
            state.orders = [];
        }
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchOrders.fulfilled, (state, action) => {
                state.orders = action.payload;
                state.error = null;
            })

            .addCase(fetchOrders.rejected, (state, action) => {
                state.error = action.payload || "Failed to fetch orders";
            });
    }
});

export const { clearOrders } = orderSlice.actions;

export default orderSlice.reducer;