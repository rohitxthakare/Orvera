import { Link } from "react-router-dom";
import { useAppSelector } from "../redux/hooks";

const Footer = () => {
  const userInfo = useAppSelector((state) => state.auth.userInfo);
  const isAdmin = userInfo.role === "admin";

  return (
    <footer className="w-full mt-16 border-t border-gray-200">

      <div className="flex flex-col sm:flex-row justify-between gap-10 px-6 sm:px-10 py-10">

        <div className="sm:w-1/2">
          <h3 className="text-lg mb-4">Orvera</h3>

          <p className="text-sm text-gray-600 max-w-lg leading-6">
            Thank you for choosing Orvera! We bring you the latest
            trends and quality products. Explore our collection
            and discover products that match your style.
          </p>
        </div>

        <div>
          <h3 className="text-lg mb-4">Quick Links</h3>

          <ul className="flex flex-col gap-2 text-sm text-gray-600">

            {isAdmin ? (
              <>
                <li><Link to="/admin">Dashboard</Link></li>
                <li><Link to="/admin/products">Products</Link></li>
                <li><Link to="/admin/orders">Orders</Link></li>
                <li><Link to="/admin/users">Users</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/collection">Collection</Link></li>
                <li><Link to="/cart">Cart</Link></li>

                {userInfo.token && (
                  <>
                    <li><Link to="/profile">Profile</Link></li>
                    <li><Link to="/orders">My Orders</Link></li>
                  </>
                )}
              </>
            )}

          </ul>
        </div>

        <div>
          <h3 className="text-lg mb-4">Connect</h3>

          <ul className="flex flex-col gap-2 text-sm text-gray-600">
            <li>
              <a
                href="https://github.com/rohitxthakare/Orvera/"
                target="_blank"
              >
                GitHub
              </a>
            </li>

            <li>
              <a
                href="mailto:rohitthakare032@gmail.com"
              >
                rohitthakare032@gmail.com
              </a>
            </li>

            <li>
              <span>Maharashtra, India</span>
            </li>
          </ul>
        </div>

      </div>

      <div className="py-4 px-4 border-t border-gray-200">
        <p className="text-sm text-center text-gray-500">
          &copy; {new Date().getFullYear()} Orvera. All rights reserved.
        </p>
      </div>

    </footer>
  );
};

export default Footer;