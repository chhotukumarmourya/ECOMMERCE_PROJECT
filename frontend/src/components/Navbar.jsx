import { Link, useNavigate } from "react-router";
import { useCart } from "../context/CartContext.jsx";
import { clearTokens, getAccessToken } from "../utils/auth.js";

function Navbar() {
  const { cartItems, clearCart } = useCart();
  const navigate = useNavigate();

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const isLoggedIn = !!getAccessToken();

  const handleLogout = () => {
    clearTokens();
    clearCart();
    navigate("/login");
  };

  return (
    <nav className="bg-green-600 shadow-md px-6 py-4 flex justify-between items-center fixed w-full top-0 left-0 z-50">
      <Link to="/" className="text-2xl font-bold text-white">
        Apna Mart
      </Link>

      <div className="flex items-center gap-6">
        {!isLoggedIn ? (
          <>
            <Link to="/login" className="text-white font-medium">
              Login
            </Link>
            <Link to="/signup" className="text-white font-medium">
              Sign up
            </Link>
          </>
        ) : (
          <button
            onClick={handleLogout}
            className="bg-white text-green-700 px-4 py-1.5 rounded-lg font-medium"
          >
            Logout
          </button>
        )}

        <Link to="/cart" className="relative text-2xl">
          🛒
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-3 bg-red-600 text-white text-xs font-bold rounded-full px-2 py-0.5">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;