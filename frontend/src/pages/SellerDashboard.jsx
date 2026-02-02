import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../services/api';
import { toast } from 'react-toastify';
import { FiEdit, FiTrash2, FiEye, FiUsers } from 'react-icons/fi';

const SellerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [interests, setInterests] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productAPI.getSellerProducts();
      setProducts(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await productAPI.delete(id);
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const handleMarkAsSold = async (id) => {
    try {
      await productAPI.markAsSold(id);
      toast.success('Product marked as sold');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to update product');
    }
  };

  const viewInterests = async (productId) => {
    try {
      const response = await productAPI.getInterests(productId);
      setInterests(response.data.data);
      setSelectedProduct(productId);
    } catch (error) {
      toast.error('Failed to fetch interests');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      sold: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const stats = {
    total: products.length,
    pending: products.filter(p => p.status === 'pending').length,
    approved: products.filter(p => p.status === 'approved').length,
    sold: products.filter(p => p.status === 'sold').length,
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Products</h1>
          <Link
            to="/add-product"
            className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700"
          >
            + Add New Product
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-600 text-sm">Total Products</h3>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-600 text-sm">Pending Approval</h3>
            <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-600 text-sm">Approved</h3>
            <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-600 text-sm">Sold</h3>
            <p className="text-3xl font-bold text-gray-600">{stats.sold}</p>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">Loading...</div>
          ) : products.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No products yet. Start selling!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.map(product => (
                    <tr key={product._id}>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <img
                            src={`http://localhost:5000${product.images[0]}`}
                            alt={product.title}
                            className="h-12 w-12 rounded object-cover"
                          />
                          <div className="ml-4">
                            <p className="font-medium">{product.title}</p>
                            <p className="text-sm text-gray-500">{product.condition}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">₹{product.price}</td>
                      <td className="px-6 py-4">{product.category}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(product.status)}`}>
                          {product.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Link to={`/product/${product._id}`} className="text-blue-600 hover:text-blue-800">
                            <FiEye />
                          </Link>
                          {product.status !== 'sold' && (
                            <>
                              <Link to={`/edit-product/${product._id}`} className="text-green-600 hover:text-green-800">
                                <FiEdit />
                              </Link>
                              <button onClick={() => handleDelete(product._id)} className="text-red-600 hover:text-red-800">
                                <FiTrash2 />
                              </button>
                              {product.status === 'approved' && (
                                <>
                                  <button onClick={() => viewInterests(product._id)} className="text-purple-600 hover:text-purple-800">
                                    <FiUsers />
                                  </button>
                                  <button
                                    onClick={() => handleMarkAsSold(product._id)}
                                    className="text-xs bg-gray-600 text-white px-2 py-1 rounded hover:bg-gray-700"
                                  >
                                    Mark Sold
                                  </button>
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Interests Modal */}
        {selectedProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-auto">
              <h3 className="text-xl font-bold mb-4">Interested Buyers</h3>
              {interests.length === 0 ? (
                <p className="text-gray-500">No interests yet</p>
              ) : (
                <div className="space-y-4">
                  {interests.map(interest => (
                    <div key={interest._id} className="border rounded p-4">
                      <p className="font-semibold">{interest.buyerId.name}</p>
                      <p className="text-sm text-gray-600">{interest.buyerId.email}</p>
                      <p className="text-sm text-gray-600">{interest.buyerId.phone}</p>
                      {interest.message && <p className="mt-2 text-sm italic">"{interest.message}"</p>}
                    </div>
                  ))}
                </div>
              )}
              <button
                onClick={() => setSelectedProduct(null)}
                className="mt-4 w-full bg-gray-300 py-2 rounded hover:bg-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerDashboard;