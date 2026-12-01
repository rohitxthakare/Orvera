import axios from "axios";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAppSelector } from "../../redux/hooks";

interface Product {
    _id: string;
    name: string;
    description: string;
    category: string;
    price: number;
    image: string[];
    sizes: string[];
    bestSeller: boolean;
}

interface GeneratedProductData {
    name: string;
    category: string;
    price: number | null;
    description: string;
    sizes: string[];
    bestSeller: boolean;
}

interface GenerateProductResponse {
    success: boolean;
    productData: GeneratedProductData;
    date: string;
    limit: number;
    message?: string;
}

const availableSizes = ["S", "M", "L", "XL", "XXL"];

const Products = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [editing, setEditing] = useState<Product | null>(null);
    const [editImages, setEditImages] = useState<(string | null)[]>([]);
    const [editFiles, setEditFiles] = useState<(File | null)[]>([]);
    const [saving, setSaving] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [price, setPrice] = useState("");
    const [sizes, setSizes] = useState<string[]>([]);
    const [bestSeller, setBestSeller] = useState(false);
    const [images, setImages] = useState<(File | null)[]>([
        null, null, null, null,
    ]);

    const [aiDescription, setAiDescription] = useState("");
    const [generating, setGenerating] = useState(false);
    const [aiLimit, setAiLimit] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const userInfo = useAppSelector((state) => state.auth.userInfo);

    const fetchProducts = async () => {
        setError("");

        try {
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/product/list`
            );

            if (response.data.success) {
                setProducts(response.data.products);
            } else {
                setError(response.data.message || "Failed to fetch products");
            }
        } catch (error: unknown) {
            setError(
                axios.isAxiosError<{ message?: string }>(error)
                    ? error.response?.data?.message || "Failed to fetch products"
                    : error instanceof Error
                        ? error.message
                        : "Something went wrong!"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!userInfo.token) return;

        fetchProducts();
    }, [userInfo.token]);

    // Toggle product sizes
    const toggleSize = (size: string) => {
        setSizes((prev) =>
            prev.includes(size)
                ? prev.filter((item) => item !== size)
                : [...prev, size]
        );
    };

    const handleAddProduct = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const token = userInfo.token;

        if (!token) {
            setError("Please login as admin");
            return;
        }

        try {
            setSaving(true);

            const formData = new FormData();

            images.forEach((image, index) => {
                if (image) {
                    formData.append(`image${index + 1}`, image);
                }
            });

            formData.append("name", name);
            formData.append("description", description);
            formData.append("category", category);
            formData.append("price", price);
            formData.append("sizes", JSON.stringify(sizes));
            formData.append("bestSeller", String(bestSeller));

            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/product/add`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setSuccess(response.data.message || "Product added successfully.");

                setName("");
                setDescription("");
                setCategory("");
                setPrice("");
                setSizes([]);
                setBestSeller(false);
                setImages([null, null, null, null]);
                setAiDescription("");
                setShowAdd(false);

                await fetchProducts();
            } else {
                setError(response.data.message || "Failed to add product");
            }
        } catch (error: unknown) {
            setError(
                axios.isAxiosError<{ message?: string }>(error)
                    ? error.response?.data?.message || "Failed to add product"
                    : error instanceof Error
                        ? error.message
                        : "Something went wrong!"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedProduct) return;

        setError("");
        setSuccess("");

        const token = userInfo.token;

        if (!token) {
            setError("Please login as admin");
            return;
        }

        try {
            setSaving(true);

            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/product/remove`,
                { id: selectedProduct._id },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setSuccess(response.data.message || "Product deleted successfully.");

                setProducts((prev) =>
                    prev.filter((product) => product._id !== selectedProduct._id)
                );

                setSelectedProduct(null);
            } else {
                setError(response.data.message || "Failed to delete product");
            }
        } catch (error: unknown) {
            setError(
                axios.isAxiosError<{ message?: string }>(error)
                    ? error.response?.data?.message || "Failed to delete product"
                    : error instanceof Error
                        ? error.message
                        : "Something went wrong!"
            );
        } finally {
            setSaving(false);
        }
    };

    // Open edit modal
    const openEdit = (product: Product) => {
        setEditing({ ...product });
        setEditImages(
            Array.from({ length: 4 }, (_, index) => product.image[index] || null)
        );
        setEditFiles([null, null, null, null]);
    };

    // Update product fields
    const updateEditField = (
        field: keyof Product,
        value: string | number | boolean | string[]
    ) => {
        setEditing((prev) =>
            prev ? { ...prev, [field]: value } : null
        );
    };

    const handleUpdate = async () => {
        if (!editing) return;

        setError("");
        setSuccess("");

        const token = userInfo.token;

        if (!token) {
            setError("Please login as admin");
            return;
        }

        try {
            setSaving(true);

            const formData = new FormData();

            formData.append("_id", editing._id);
            formData.append("name", editing.name);
            formData.append("description", editing.description);
            formData.append("category", editing.category);
            formData.append("price", String(editing.price));
            formData.append("sizes", JSON.stringify(editing.sizes || []));
            formData.append("bestSeller", String(editing.bestSeller));

            for (let i = 0; i < 4; i++) {
                if (editFiles[i]) {
                    formData.append(`image${i + 1}`, editFiles[i] as File);
                }

                formData.append(
                    `existingImage${i + 1}`,
                    editImages[i] || ""
                );
            }

            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/product/update`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setSuccess(response.data.message || "Product updated successfully.");
                setEditing(null);
                await fetchProducts();
            } else {
                setError(response.data.message || "Failed to update product");
            }
        } catch (error: unknown) {
            setError(
                axios.isAxiosError<{ message?: string }>(error)
                    ? error.response?.data?.message || "Failed to update product"
                    : error instanceof Error
                        ? error.message
                        : "Something went wrong!"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleGenerateProduct = async () => {
        setError("");
        setSuccess("");

        if (!aiDescription.trim()) {
            setError("Please enter a product description.");
            return;
        }

        const token = userInfo.token;

        if (!token) {
            setError("Please login as admin");
            return;
        }

        try {
            setGenerating(true);

            const response = await axios.post<GenerateProductResponse>(
                `${import.meta.env.VITE_BACKEND_URL}/api/assistant/generate`,
                {
                    description: aiDescription,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                const data = response.data.productData;

                setName(data.name);
                setCategory(data.category);
                setPrice(data.price === null ? "" : String(data.price));
                setDescription(data.description);
                setSizes(data.sizes);
                setBestSeller(data.bestSeller);

                setAiLimit(response.data.limit);

                setSuccess("Product details generated successfully.");
            } else {
                setError(response.data.message || "Failed to generate product details.");
            }
        } catch (error: unknown) {
            setError(
                axios.isAxiosError<{ message?: string }>(error)
                    ? error.response?.data?.message || "Failed to generate product details."
                    : error instanceof Error
                        ? error.message
                        : "Something went wrong!"
            );
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="w-full">
            <Navbar />

            <div className="px-4 sm:px-8 md:px-12 lg:px-16">
                <div className="my-12">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                        <div>
                            <h2 className="text-xl text-gray-700">
                                Product Management
                            </h2>
                            <p className="text-sm text-gray-500 mt-2">
                                Manage your store products.
                            </p>
                        </div>

                        <button
                            onClick={() => setShowAdd((prev) => !prev)}
                            className="px-4 py-2 mt-2 text-white bg-black"
                        >
                            {showAdd ? "Close Form" : "Add Product"}
                        </button>
                    </div>

                    {error && (
                        <p className="text-red-600 text-sm mb-4">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className="text-green-600 text-sm mb-4">
                            {success}
                        </p>
                    )}

                    {showAdd && (
                        <form
                            onSubmit={handleAddProduct}
                            className="border border-gray-200 rounded-md p-5 sm:p-7 mb-8"
                        >
                            <h3 className="text-xl mb-5">
                                Add New Product
                            </h3>

                            <div className="mb-6 p-4 border border-gray-200 rounded-md bg-gray-50">
                                <h4 className="text-base font-medium mb-2">
                                    Generate Product Details with AI
                                </h4>

                                <p className="text-sm text-gray-500 mb-3">
                                    Describe your product in your own words. AI will automatically
                                    fill in the product details below.
                                </p>

                                <textarea
                                    value={aiDescription}
                                    onChange={(e) => setAiDescription(e.target.value)}
                                    placeholder="Example: Men's oversized cotton t-shirt, available in M, L and XL sizes, priced at ₹799. It has a comfortable fit and is suitable for casual wear."
                                    maxLength={5000}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                />

                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-3">
                                    <p className="text-xs text-gray-500">
                                        Maximum 5000 characters
                                    </p>

                                    <button
                                        type="button"
                                        onClick={handleGenerateProduct}
                                        disabled={generating || !aiDescription.trim()}
                                        className="px-4 py-2 mt-2 text-white bg-black disabled:opacity-50"
                                    >
                                        {generating ? "Generating..." : "Generate Details"}
                                    </button>
                                </div>

                                {aiLimit !== null && (
                                    <p className="text-sm text-gray-500 mt-2">
                                        AI limit: {aiLimit}
                                    </p>
                                )}
                            </div>

                            <div className="mb-5">
                                <label className="block mb-2 font-light">
                                    Product Images
                                </label>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {images.map((image, index) => (
                                        <label
                                            key={index}
                                            className="border border-dashed border-gray-300 rounded-md h-28 flex flex-col items-center justify-center cursor-pointer overflow-hidden"
                                        >
                                            {image ? (
                                                <img
                                                    src={URL.createObjectURL(image)}
                                                    alt="Preview"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <span className="text-sm text-gray-500">
                                                    + Image {index + 1}
                                                </span>
                                            )}

                                            <input
                                                type="file"
                                                accept="image/*"
                                                hidden
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (!file) return;

                                                    setImages((prev) =>
                                                        prev.map((item, i) =>
                                                            i === index ? file : item
                                                        )
                                                    );
                                                }}
                                            />
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="block mb-2 font-light">
                                    Product Name
                                </label>

                                <input
                                    type="text"
                                    value={name}
                                    placeholder="Enter product name"
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="block mb-2 font-light">
                                    Category
                                </label>

                                <input
                                    type="text"
                                    value={category}
                                    placeholder="Enter category"
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="block mb-2 font-light">
                                    Price
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    value={price}
                                    placeholder="Enter price"
                                    onChange={(e) => setPrice(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="block mb-2 font-light">
                                    Description
                                </label>

                                <textarea
                                    value={description}
                                    placeholder="Enter product description"
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    required
                                />
                            </div>

                            <div className="my-6">
                                <p className="mb-3 text-sm">
                                    SELECT SIZE
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {availableSizes.map((size) => (
                                        <button
                                            type="button"
                                            key={size}
                                            onClick={() => toggleSize(size)}
                                            className={`px-4 py-2 border rounded ${sizes.includes(size)
                                                ? "border-black"
                                                : "bg-gray-100"
                                                }`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <label className="flex items-center gap-2 text-sm mb-5">
                                <input
                                    type="checkbox"
                                    checked={bestSeller}
                                    onChange={(e) => setBestSeller(e.target.checked)}
                                />
                                Add to Best Seller
                            </label>

                            <button
                                type="submit"
                                disabled={saving}
                                className="px-4 py-2 mt-2 text-white bg-black disabled:opacity-60"                            >
                                {saving ? "Adding..." : "Add Product"}
                            </button>
                        </form>
                    )}


                    <div className="border border-gray-200 overflow-x-auto">
                        <table className="w-full min-w-[650px] text-sm text-left">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="p-3">Image</th>
                                    <th className="p-3">Name</th>
                                    <th className="p-3">Category</th>
                                    <th className="p-3">Price</th>
                                    <th className="p-3">Best Seller</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="p-6 text-center">
                                            Loading products...
                                        </td>
                                    </tr>
                                ) : products.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-6 text-center text-gray-500">
                                            No products found.
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product) => (
                                        <tr key={product._id} className="border-b">
                                            <td className="p-3">
                                                <img
                                                    src={product.image[0]}
                                                    alt={product.name}
                                                    className="w-12 h-12 object-cover"
                                                />
                                            </td>
                                            <td className="p-3">{product.name}</td>
                                            <td className="p-3">{product.category}</td>
                                            <td className="p-3">₹{product.price}</td>
                                            <td className="p-3">
                                                {product.bestSeller ? "Yes" : "No"}
                                            </td>
                                            <td className="p-3">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => openEdit(product)}
                                                        className="px-2 py-1 border border-gray-300"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        onClick={() => setSelectedProduct(product)}
                                                        className="px-2 py-1 text-white bg-black"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {editing && (
                        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                            <div className="bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
                                <h3 className="text-xl mb-5">Edit Product</h3>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block mb-2 font-light">
                                            Product Name
                                        </label>
                                        <input
                                            type="text"
                                            value={editing.name}
                                            onChange={(e) =>
                                                updateEditField("name", e.target.value)
                                            }
                                            placeholder="Enter product name"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        />
                                    </div>

                                    <div>
                                        <label className="block mb-2 font-light">
                                            Category
                                        </label>
                                        <input
                                            type="text"
                                            value={editing.category}
                                            onChange={(e) =>
                                                updateEditField("category", e.target.value)
                                            }
                                            placeholder="Enter category"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        />
                                    </div>

                                    <div>
                                        <label className="block mb-2 font-light">
                                            Price
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={editing.price}
                                            onChange={(e) =>
                                                updateEditField("price", Number(e.target.value))
                                            }
                                            placeholder="Enter price"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        />
                                    </div>

                                    <div>
                                        <label className="block mb-2 font-light">
                                            Description
                                        </label>
                                        <textarea
                                            value={editing.description}
                                            onChange={(e) =>
                                                updateEditField("description", e.target.value)
                                            }
                                            placeholder="Enter product description"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        />
                                    </div>

                                    <div>
                                        <p className="mb-2 font-light">Product Images</p>

                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                            {[0, 1, 2, 3].map((index) => (
                                                <div
                                                    key={index}
                                                    className="border border-gray-300 rounded-md p-2"
                                                >
                                                    {editFiles[index] ? (
                                                        <img
                                                            src={URL.createObjectURL(editFiles[index] as File)}
                                                            className="w-full h-20 object-cover rounded"
                                                            alt="New preview"
                                                        />
                                                    ) : editImages[index] ? (
                                                        <img
                                                            src={editImages[index] as string}
                                                            className="w-full h-20 object-cover rounded"
                                                            alt="Current product"
                                                        />
                                                    ) : (
                                                        <div className="h-20 flex items-center justify-center text-xs text-gray-400">
                                                            No image
                                                        </div>
                                                    )}

                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="w-full text-xs mt-2"
                                                        onChange={(e) => {
                                                            const file = e.target.files?.[0];
                                                            if (!file) return;

                                                            setEditFiles((prev) =>
                                                                prev.map((item, i) =>
                                                                    i === index ? file : item
                                                                )
                                                            );
                                                        }}
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditImages((prev) =>
                                                                prev.map((item, i) =>
                                                                    i === index ? null : item
                                                                )
                                                            );

                                                            setEditFiles((prev) =>
                                                                prev.map((item, i) =>
                                                                    i === index ? null : item
                                                                )
                                                            );
                                                        }}
                                                        className="text-xs text-red-600 mt-2"
                                                    >
                                                        Remove image
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <p className="mb-3 text-sm">SELECT SIZE</p>

                                        <div className="flex flex-wrap gap-2">
                                            {availableSizes.map((size) => (
                                                <button
                                                    type="button"
                                                    key={size}
                                                    onClick={() => {
                                                        const current = editing.sizes || [];

                                                        updateEditField(
                                                            "sizes",
                                                            current.includes(size)
                                                                ? current.filter((item) => item !== size)
                                                                : [...current, size]
                                                        );
                                                    }}
                                                    className={`px-4 py-2 border rounded ${editing.sizes?.includes(size)
                                                        ? "border-black"
                                                        : "bg-gray-100"
                                                        }`}
                                                >
                                                    {size}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <label className="flex items-center gap-2 text-sm">
                                        <input
                                            type="checkbox"
                                            checked={editing.bestSeller}
                                            onChange={(e) =>
                                                updateEditField("bestSeller", e.target.checked)
                                            }
                                        />
                                        Best Seller
                                    </label>
                                </div>

                                <div className="flex justify-end gap-3 mt-7">
                                    <button
                                        type="button"
                                        onClick={() => setEditing(null)}
                                        className="px-4 py-2 border border-gray-300 text-sm"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleUpdate}
                                        disabled={saving}
                                        className="px-4 py-2 text-white bg-black disabled:opacity-50"                                    >
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedProduct && (
                        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                            <div className="bg-white w-full max-w-sm p-6">
                                <h3 className="text-lg font-medium mb-3">
                                    Delete Product
                                </h3>

                                <p className="text-sm text-gray-600">
                                    Are you sure you want to delete{" "}
                                    <span className="font-medium text-gray-800">
                                        {selectedProduct.name}
                                    </span>
                                    ?
                                </p>

                                <div className="flex justify-end gap-3 mt-6">
                                    <button
                                        onClick={() => setSelectedProduct(null)}
                                        disabled={saving}
                                        className="px-4 py-2 border border-gray-300 text-sm"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={handleDelete}
                                        disabled={saving}
                                        className="px-4 py-2 text-white bg-black text-sm disabled:opacity-50"

                                    >
                                        {saving ? "Deleting..." : "Delete"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Products;