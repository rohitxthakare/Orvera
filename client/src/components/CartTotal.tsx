import { useAppSelector } from "../redux/hooks";
import { selectCartAmount } from "../redux/cartSlice";

const CartTotal = () => {
  const currency = useAppSelector((state) => state.cart.currency);
  const delivery_fee = useAppSelector((state) => state.cart.delivery_fee);
  const subtotal = useAppSelector(selectCartAmount);

  const total = subtotal === 0 ? 0 : subtotal + delivery_fee;

  return (
    <div className="w-full">

      <h2 className="text-xl text-gray-600 mb-5">
        CART TOTAL
      </h2>

      <div className="flex justify-between py-2 text-sm">
        <p>Subtotal</p>
        <p>{currency} {subtotal.toFixed(2)}</p>
      </div>

      <div className="flex justify-between py-2 text-sm">
        <p>Delivery Fee</p>
        <p>{currency} {delivery_fee.toFixed(2)}</p>
      </div>

      <hr className="my-2 border-gray-300" />

      <div className="flex justify-between py-2 font-medium">
        <p>Total</p>
        <p>{currency} {total.toFixed(2)}</p>
      </div>

    </div>
  );
};

export default CartTotal;