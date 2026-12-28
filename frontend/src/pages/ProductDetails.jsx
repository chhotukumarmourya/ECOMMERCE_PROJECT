import { useParams, Link } from "react-router";
import { useEffect, useState } from "react";
import {useCart} from "../context/CartContext";

function ProductDetails() {
  const { id } = useParams();
  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const {addToCart}=useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`${BASEURL}/api/products/${id}/`);
        if (!response.ok) throw new Error("Product load nahi hua");
        const data = await response.json();
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [BASEURL, id]);

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (error) return <p className="text-center mt-10 text-red-600">{error}</p>;

  const handleAddToCart=()=>{
    if(!localStorage.getItem('access_token')){
      window.location.href='/login';
      return;
    }
    addToCart(product.id);
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center p-4 py-10">
      <div className="bg-white shadow-lg rounded-2xl p-8 max-w-3xl w-full">
        <Link to="/" className="inline-block text-blue-600 mb-4">
          ← Back
        </Link>
        <div className="flex flex-col md:flex-row gap-8">
          {product.image && (
            <img
              src={new URL(product.image, `${BASEURL}/media/`).href}
              alt={product.name}
              className="w-full md:w-1/2 h-auto object-cover rounded-lg"
            />
          )}
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{product.name}</h1>
            <p className="text-gray-600 mb-4">{product.description}</p>
            <p className="text-2xl font-semibold text-green-600 mb-6">
              ₹{product.price}
            </p>
            <button  onClick={handleAddToCart} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
              Add to Cart 🛒
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;