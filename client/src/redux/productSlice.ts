import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export interface Product {
    _id: string;
    name: string;
    price: number;
    image: string[];
    category: string;
    subCategory?: string;
    bestSeller?: boolean;
    sizes?: string[];
    description?: string;
}

interface ProductState {
    products: Product[];
    error: string | null;
}

interface ProductsResponse {
    success: boolean;
    products: Product[];
    message?: string;
}

export const fetchProducts = createAsyncThunk<
    Product[],
    void,
    { rejectValue: string }
>(
    "products/fetchProducts",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get<ProductsResponse>(
                `${import.meta.env.VITE_BACKEND_URL}/api/product/list`
            );

            if (response.data.success) {
                return response.data.products;
            }

            return rejectWithValue(
                response.data.message || "Failed to fetch products"
            );
        } catch (error: unknown) {
            const message = axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message
                : error instanceof Error
                    ? error.message
                    : "Something went wrong";

            return rejectWithValue(message || "Failed to fetch products");
        }
    }
);

const initialState: ProductState = {
    products: [],
    error: null
};

const productSlice = createSlice({
    name: "products",
    initialState,
    reducers: {},

    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.products = action.payload;
                state.error = null;
            })

            .addCase(fetchProducts.rejected, (state, action) => {
                state.error = action.payload || "Failed to fetch products";
            });
    }
});

export default productSlice.reducer;