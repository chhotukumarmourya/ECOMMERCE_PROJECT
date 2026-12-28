import { Link } from "react-router";
import { useCart } from "../context/CartContext";


function CartPage() {
  const { cartItems, total, removeFromCart, updateQuantity } = useCart();
  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Your Cart</h1>

      {cartItems.length === 0 ? (
        <p className="text-center text-gray-500">
          Cart khali hai. <Link to="/" className="text-blue-600">Shopping karo</Link>
        </p>
      ) : (
        <div className="max-w-3xl mx-auto space-y-4">
          {cartItems.map((item) => (
            <div key={item.id} className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
              {item.image && (
                <img
                  src={new URL(item.image, `${BASEURL}/media/`).href}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded"
                />
              )}
              <div className="flex-1">
                <h2 className="font-semibold">{item.name}</h2>
                <p className="text-gray-600">₹{item.price}</p>
              </div>

              <div className="flex items-center gap-3">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="bg-gray-200 px-3 py-1 rounded">-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="bg-gray-200 px-3 py-1 rounded">+</button>
              </div>

              <button onClick={() => removeFromCart(item.id)} className="text-red-600">
                Remove
              </button>
            </div>
          ))}

          <div className="border-t pt-4 mt-4 flex justify-between items-center">
            <h2 className="text-xl font-bold">Total:</h2>
            <p className="text-right text-2xl font-bold">${total.toFixed(2)}</p>
            <Link to="/checkout" className="bg-blue-600 text-white px-6 rounded-lg hover:bg-blue-700 transition duration-300 ">
               Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;