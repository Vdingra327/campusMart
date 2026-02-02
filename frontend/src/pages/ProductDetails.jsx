import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiPhone, FiMail, FiMapPin, FiClock, FiHeart } from 'react-icons/fi';

const ProductDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showInterestModal, setShowInterestModal] = useState(false);
  const [interestMessage, setInterestMessage] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await productAPI.getById(id);
      setProduct(response.data.data);
    } catch (error) {
      toast.error('Failed to load product');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleExpressInterest = async () => {
    if (!user) {
      toast.info('Please login to express interest');
      navigate('/login');
      return;
    }

    try {
      await productAPI.expressInterest(id, interestMessage);
      toast.success('Interest expressed! Seller will contact you soon.');
      setShowInterestModal(false);
      setInterestMessage('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to express interest');
    }
  };

  const getImageUrl = (imagePath) => {
    return imagePath?.startsWith('http') ? imagePath : `http://localhost:5000${imagePath}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!product) return null;

  const isSeller = user?._id === product.sellerId?._id;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
            {/* Images Section */}
            <div>
              <div className="mb-4">
                <img
                  src={getImageUrl(product.images[selectedImage])}
                  alt={product.title}
                  className="w-full h-96 object-cover rounded-lg"
                />
              </div>
              <div className="grid grid-cols-5 gap-2">
                {product.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={getImageUrl(img)}
                    alt={`${product.title} ${idx + 1}`}
                    onClick={() => setSelectedImage(idx)}
                    className={`h-20 object-cover rounded cursor-pointer border-2 ${
                      selectedImage === idx ? 'border-primary-600' : 'border-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Details Section */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.title}</h1>
              <p className="text-3xl font-bold text-primary-600 mb-4">
                ₹{product.price.toLocaleString('en-IN')}
              </p>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Category:</span>
                  <span className="px-3 py-1 bg-gray-100 rounded">{product.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Condition:</span>
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded">
                    {product.condition}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Age:</span>
                  <span>{product.age}</span>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-2">Description</h2>
                <p className="text-gray-700">{product.description}</p>
              </div>

              {/* Seller Info */}
              <div className="border-t pt-6 mb-6">
                <h3 className="text-lg font-semibold mb-3">Seller Information</h3>
                <div className="space-y-2">
                  <p className="flex items-center gap-2">
                    <FiMapPin className="text-gray-500" />
                    <span>{product.sellerId?.name}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <FiMail className="text-gray-500" />
                    <span>{product.sellerId?.email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <FiPhone className="text-gray-500" />
                    <span>{product.sellerId?.phone}</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              {!isSeller && product.status === 'approved' && (
                <button
                  onClick={() => setShowInterestModal(true)}
                  className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
                >
                  <FiHeart className="inline mr-2" />
                  I'm Interested
                </button>
              )}

              {isSeller && (
                <Link
                  to={`/edit-product/${product._id}`}
                  className="block w-full bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition text-center"
                >
                  Edit Product
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Interest Modal */}
      {showInterestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Express Interest</h3>
            <textarea
              value={interestMessage}
              onChange={(e) => setInterestMessage(e.target.value)}
              placeholder="Add a message (optional)"
              className="w-full border border-gray-300 rounded-lg p-3 mb-4"
              rows="4"
            />
            <div className="flex gap-3">
              <button
                onClick={handleExpressInterest}
                className="flex-1 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700"
              >
                Send
              </button>
              <button
                onClick={() => setShowInterestModal(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;