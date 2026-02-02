import { Link } from 'react-router-dom';
import { FiMapPin, FiClock } from 'react-icons/fi';

const ProductCard = ({ product }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    let interval = Math.floor(seconds / 31536000);

    if (interval >= 1) return `${interval} year${interval > 1 ? 's' : ''} ago`;
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return `${interval} month${interval > 1 ? 's' : ''} ago`;
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return `${interval} day${interval > 1 ? 's' : ''} ago`;
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return `${interval} hour${interval > 1 ? 's' : ''} ago`;
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return `${interval} min${interval > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/placeholder-product.png';
    if (imagePath.startsWith('http')) return imagePath;
    return `http://localhost:5000${imagePath}`;
  };

  const getConditionColor = (condition) => {
    const colors = {
      New: 'bg-green-100 text-green-800',
      'Like New': 'bg-blue-100 text-blue-800',
      Good: 'bg-yellow-100 text-yellow-800',
      Fair: 'bg-orange-100 text-orange-800',
      Poor: 'bg-red-100 text-red-800',
    };
    return colors[condition] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Link
      to={`/product/${product._id}`}
      className="block bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden"
    >
      {/* Product Image */}
      <div className="relative h-48 bg-gray-200">
        <img
          src={getImageUrl(product.images[0])}
          alt={product.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = '/placeholder-product.png';
          }}
        />
        {product.status === 'sold' && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold text-lg">
              SOLD
            </span>
          </div>
        )}
        <div className="absolute top-2 right-2">
          <span
            className={`px-2 py-1 rounded-full text-xs font-semibold ${getConditionColor(
              product.condition
            )}`}
          >
            {product.condition}
          </span>
        </div>
      </div>

      {/* Product Details */}
      <div className="p-4">
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {product.title}
        </h3>

        {/* Price */}
        <p className="text-2xl font-bold text-primary-600 mb-2">
          {formatPrice(product.price)}
        </p>

        {/* Category & Age */}
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
            {product.category}
          </span>
          <span className="text-xs text-gray-500">{product.age}</span>
        </div>

        {/* Description Preview */}
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {product.description}
        </p>

        {/* Seller Info & Time */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t">
          <span className="flex items-center">
            <FiMapPin className="mr-1" />
            {product.sellerId?.name || 'Seller'}
          </span>
          <span className="flex items-center">
            <FiClock className="mr-1" />
            {getTimeAgo(product.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;