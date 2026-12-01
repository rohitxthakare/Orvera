import { useState, useEffect } from "react";
import menu_icon from "../assets/menu_icon.png";
import dropdown_icon from "../assets/dropdown_icon.png";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../redux/hooks";

import { logoutUser } from "../redux/authSlice";
import { clearCart, selectCartCount, fetchCart } from "../redux/cartSlice";
import { fetchProducts } from "../redux/productSlice";
import { fetchOrders, clearOrders } from "../redux/orderSlice";

const Navbar = () => {
  const [visible, setVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const userInfo = useAppSelector((state) => state.auth.userInfo);
  const cartCount = useAppSelector(selectCartCount);

  const isAdmin = userInfo.role === "admin";

  useEffect(() => {
    dispatch(fetchProducts());

    if (userInfo.token && !isAdmin) {
      dispatch(fetchCart(userInfo.token));

      dispatch(
        fetchOrders({
          token: userInfo.token,
          userId: userInfo.userId,
        })
      );
    }
  }, [dispatch, userInfo.token, userInfo.userId, isAdmin]);

  const logout = () => {
    dispatch(logoutUser());
    dispatch(clearCart());
    dispatch(clearOrders());

    setMenuOpen(false);
    setVisible(false);

    navigate("/login");
  };

  const handleProfileClick = () => {
    if (userInfo.token) {
      setMenuOpen((prev) => !prev);
    } else {
      navigate("/login");
    }
  };

  const closeMenus = () => {
    setVisible(false);
    setMenuOpen(false);
  };

  return (
    <nav className="w-full bg-slate-900 text-white shadow-md relative z-40">
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-[68px]">

          <div className="flex items-center text-xl">
            Orvera
          </div>

          <div className="hidden md:flex items-center gap-6">

            {isAdmin ? (
              <>
                <Link to="/admin" className="text-sm hover:text-gray-300 transition">
                  Dashboard
                </Link>

                <Link to="/admin/products" className="text-sm hover:text-gray-300 transition">
                  Products
                </Link>

                <Link to="/admin/orders" className="text-sm hover:text-gray-300 transition">
                  Orders
                </Link>

                <Link to="/admin/users" className="text-sm hover:text-gray-300 transition">
                  Users
                </Link>
              </>
            ) : (
              <>
                <Link to="/" className="text-sm hover:text-gray-300 transition">
                  Home
                </Link>

                <Link to="/collection" className="text-sm hover:text-gray-300 transition">
                  Collection
                </Link>

                <Link to="/cart" className="flex items-center gap-2 text-sm hover:text-gray-300 transition">
                  Cart
                  {cartCount > 0 && (
                    <span className="bg-white text-gray-800 text-xs font-semibold px-2 py-0.5 rounded-full border border-gray-300">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {userInfo.token ? (
              <div className="relative">
                <button
                  onClick={handleProfileClick}
                  className="text-sm hover:text-gray-300 transition"
                >
                  Hello, {userInfo.name}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-full mt-3 w-44 bg-white text-gray-700 rounded-md shadow-lg overflow-hidden z-50">

                    {isAdmin ? (
                      <button
                        onClick={() => {
                          navigate("/admin");
                          setMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-100"
                      >
                        Admin Dashboard
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            navigate("/profile");
                            setMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-100"
                        >
                          Profile
                        </button>

                        <button
                          onClick={() => {
                            navigate("/orders");
                            setMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-100"
                        >
                          Orders
                        </button>
                      </>
                    )}

                    <button
                      onClick={logout}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-100"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="text-sm hover:text-gray-300 transition">
                Login
              </Link>
            )}
          </div>

          <button onClick={() => setVisible(true)} className="md:hidden">
            <img src={menu_icon} className="w-6 invert" alt="Menu" />
          </button>
        </div>
      </div>

      <div
        className={`fixed inset-0 bg-white text-gray-700 z-50 transition-transform duration-300 ${visible ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex flex-col h-full">

          <button
            onClick={() => setVisible(false)}
            className="flex items-center gap-3 p-4 border-b text-left"
          >
            <img src={dropdown_icon} className="h-4 rotate-180" alt="Back" />
            Back
          </button>

          {isAdmin ? (
            <>
              <Link to="/admin" onClick={closeMenus} className="py-3 px-6 border-b hover:bg-gray-100">
                Dashboard
              </Link>

              <Link to="/admin/products" onClick={closeMenus} className="py-3 px-6 border-b hover:bg-gray-100">
                Products
              </Link>

              <Link to="/admin/orders" onClick={closeMenus} className="py-3 px-6 border-b hover:bg-gray-100">
                Orders
              </Link>

              <Link to="/admin/users" onClick={closeMenus} className="py-3 px-6 border-b hover:bg-gray-100">
                Users
              </Link>
            </>
          ) : (
            <>
              <Link to="/" onClick={closeMenus} className="py-3 px-6 border-b hover:bg-gray-100">
                Home
              </Link>

              <Link to="/collection" onClick={closeMenus} className="py-3 px-6 border-b hover:bg-gray-100">
                Collection
              </Link>

              <Link to="/cart" onClick={closeMenus} className="py-3 px-6 border-b hover:bg-gray-100">
                Cart ({cartCount})
              </Link>
            </>
          )}

          {userInfo.token ? (
            <div className="flex flex-col">
              {!isAdmin && (
                <>
                  <Link to="/profile" onClick={closeMenus} className="py-3 px-6 border-b hover:bg-gray-100">
                    Profile
                  </Link>

                  <Link to="/orders" onClick={closeMenus} className="py-3 px-6 border-b hover:bg-gray-100">
                    My Orders
                  </Link>
                </>
              )}

              <button
                onClick={logout}
                className="py-3 px-6 border-b text-left hover:bg-gray-100"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" onClick={closeMenus} className="py-3 px-6 border-b hover:bg-gray-100">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;