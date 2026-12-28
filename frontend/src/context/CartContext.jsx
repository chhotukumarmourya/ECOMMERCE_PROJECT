import { createContext, useContext, useState, useEffect } from "react";
import { authFetch,getAccessToken } from "../utils/auth";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
  const [cartItems, setCartItems] = useState([]);

  const fetchCart = async () => {
    if (!getAccessToken()) {
      setCartItems([]);
      return;
    }
    try {
      const res = await  authFetch(`${BASEURL}/api/cart/`);

      const data = await res.json();
      console.log("Cart data:", data);
      setCartItems(
        (data.items || []).map((item) => ({
          ...item,
          name: item.product_name,
          price: item.product_price,
          image: item.product_image,
        }))
      );
    } catch (error) {
      console.error("Error fetching cart:", error);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const addToCart = async (product) => {
    const productId = typeof product === "object" ? product.id : product;
    console.log("Add clicked:", product);

    if (!getAccessToken()) {
      alert("Pehle login karo");
      return;
    }

    try {
      const res = await authFetch(`${BASEURL}/api/cart/add/`, {
        method: "POST",
        body: JSON.stringify({ product_id: productId }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Add failed:", res.status, text);
        alert(`Add to cart failed: ${res.status}`);
        return;
      }

      await fetchCart();
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      await  authFetch(`${BASEURL}/api/cart/remove/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item_id: itemId,
        }),
      });
      await fetchCart();
    } catch (error) {
      console.error("Error removing from cart:", error);
    }
  };

  const updateQuantity = async (id, quantity) => {
    if (quantity < 1) {
      await removeFromCart(id);
      return;
    }

    try {
      await  authFetch(`${BASEURL}/api/cart/update/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item_id: id,
          quantity: quantity,
        }),
      });
      await fetchCart();
    } catch (error) {
      console.error("Error updating cart:", error);
    }
  };

  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const clearCart = () => {
    setCartItems([]);
  }
  return (
    <CartContext.Provider
      value={{ cartItems, total, fetchCart, addToCart, removeFromCart, updateQuantity, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);