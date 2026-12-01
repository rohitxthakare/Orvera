import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import type { ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";

import { updateCart } from "../../redux/cartSlice";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import CartTotal from "../../components/CartTotal";

interface CartDataItem {
  _id: string;
  size: string;
  quantity: number;
}

const Cart = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const products = useAppSelector((state) => state.products.products);
  const currency = useAppSelector((state) => state.cart.currency);
  const cartItems = useAppSelector((state) => state.cart.cartItems);
  const userInfo = useAppSelector((state) => state.auth.userInfo);

  const [cartData, setCartData] = useState<CartDataItem[]>([]);

  useEffect(() => {
    if (products.length > 0) {
      const tempData: CartDataItem[] = [];

      for (const itemId in cartItems) {
        for (const size in cartItems[itemId]) {
          if (cartItems[itemId][size] > 0) {
            tempData.push({
              _id: itemId,
              size: size,
              quantity: cartItems[itemId][size],
            });
          }
        }
      }

      setCartData(tempData);
    } else {
      setCartData([]);
    }
  }, [cartItems, products]);

  const updateQuantity = (
    itemId: string,
    size: string,
    quantity: number
  ) => {
    dispatch(
      updateCart({
        itemId,
        size,
        quantity,
        token: userInfo.token,
      })
    );
  };

  const isCartEmpty = cartData.length === 0;

  return (
    <div className="w-full">
      <Navbar />

      <div className="px-4 sm:px-8 md:px-12 lg:px-16">
        <div className="my-12">

          <div className="text-center mb-8">
            <h2 className="text-gray-500 text-xl">
              YOUR CART
            </h2>

            <p className="text-sm text-gray-600 mt-2">
              Review your selected products before checkout.
            </p>
          </div>

          {!isCartEmpty ? (
            <div className="max-w-5xl mx-auto">

              {cartData.map((item) => {
                const productData = products.find(
                  (product) => product._id === item._id
                );

                if (!productData) return null;

                return (
                  <div
                    key={`${item._id}-${item.size}`}
                    className="flex items-center justify-between gap-4 py-5 border-b border-gray-200"
                  >

                    <div className="flex items-center gap-4 flex-1">

                      <img
                        className="w-16 sm:w-20"
                        src={productData.image[0]}
                        alt={productData.name}
                      />

                      <div>
                        <p className="text-sm sm:text-base">
                          {productData.name}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-600">

                          <p>
                            {currency} {productData.price}
                          </p>

                          <p className="px-2 py-1 border bg-gray-50">
                            {item.size}
                          </p>

                        </div>
                      </div>

                    </div>

                    <select
                      value={item.quantity}
                      onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                        updateQuantity(
                          item._id,
                          item.size,
                          Number(e.target.value)
                        )
                      }
                      className="px-2 py-1 text-sm border border-gray-300"
                    >
                      {[1, 2, 3, 4, 5, 6, 7].map((quantity) => (
                        <option key={quantity} value={quantity}>
                          {quantity}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() =>
                        updateQuantity(item._id, item.size, 0)
                      }
                      className="px-2 py-1 text-sm text-white bg-black"
                    >
                      REMOVE
                    </button>

                  </div>
                );
              })}

              <div className="flex justify-end my-16">
                <div className="w-full sm:w-96">

                  <CartTotal />

                  <div className="text-end">
                    <button
                      onClick={() => navigate("/place-order")}
                      disabled={isCartEmpty}
                      className="px-4 py-2 mt-2 text-white bg-black disabled:opacity-50"                    >
                      PROCEED TO CHECKOUT
                    </button>
                  </div>

                </div>
              </div>

            </div>
          ) : (
            <p className="py-10 text-center text-gray-500">
              Your cart is empty.
            </p>
          )}

        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Cart;