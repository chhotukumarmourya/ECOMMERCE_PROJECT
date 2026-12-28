import { Link } from "react-router";
function ProductCard({ product }) {
  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

  return (
    <Link to={`/product/${product.id}`}>
        <div className="bg-white rounded-xl shadow-md hover:shadow-lg hover:scale-[1.02] transition-transform p-4 cursor-pointer">
        {product.image && (
            <img
            src={new URL(product.image, `${BASEURL}/media/`).href}
            alt={product.name}
            className="w-full h-56 object-contain rounded-lg mb-4"
            />
        )}
        <h2 className="text-lg font-semibold text-gray-800 truncate">{product.name}</h2>
        <p className="text-gray-600 font-medium">₹{Number(product.price).toFixed(2)}</p>
        </div>
    </Link>
  );
}

export default ProductCard;