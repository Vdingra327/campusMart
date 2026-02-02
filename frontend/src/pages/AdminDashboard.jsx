import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { toast } from 'react-toastify';
import { FiUsers, FiPackage, FiAlertCircle, FiCheck, FiX } from 'react-icons/fi';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingProducts, setPendingProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('products');
  const [rejectReason, setRejectReason] = useState('');
  const [rejectingProduct, setRejectingProduct] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchPendingProducts();
    fetchUsers();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getStats();
      setStats(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch stats');
    }
  };

  const fetchPendingProducts = async () => {
    try {
      const response = await adminAPI.getPendingProducts();
      setPendingProducts(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch products');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await adminAPI.getAllUsers();
      setUsers(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch users');
    }
  };

  const handleApprove = async (id) => {
    try {
      await adminAPI.approveProduct(id);
      toast.success('Product approved');
      fetchPendingProducts();
      fetchStats();
    } catch (error) {
      toast.error('Failed to approve');
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    try {
      await adminAPI.rejectProduct(rejectingProduct, rejectReason);
      toast.success('Product rejected');
      setRejectingProduct(null);
      setRejectReason('');
      fetchPendingProducts();
      fetchStats();
    } catch (error) {
      toast.error('Failed to reject');
    }
  };

  const handleToggleBlock = async (userId) => {
    try {
      await adminAPI.toggleBlockUser(userId);
      toast.success('User status updated');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await adminAPI.deleteProduct(id);
      toast.success('Product deleted');
      fetchPendingProducts();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <FiUsers className="text-primary-600 text-3xl mb-2" />
              <h3 className="text-gray-600 text-sm">Total Users</h3>
              <p className="text-2xl font-bold">{stats.users.total}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <FiPackage className="text-green-600 text-3xl mb-2" />
              <h3 className="text-gray-600 text-sm">Total Products</h3>
              <p className="text-2xl font-bold">{stats.products.total}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <FiAlertCircle className="text-yellow-600 text-3xl mb-2" />
              <h3 className="text-gray-600 text-sm">Pending Approval</h3>
              <p className="text-2xl font-bold">{stats.products.pending}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <FiAlertCircle className="text-red-600 text-3xl mb-2" />
              <h3 className="text-gray-600 text-sm">Blocked Users</h3>
              <p className="text-2xl font-bold">{stats.users.blocked}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('products')}
              className={`px-6 py-3 font-medium ${activeTab === 'products' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-600'}`}
            >
              Pending Products ({pendingProducts.length})
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-6 py-3 font-medium ${activeTab === 'users' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-600'}`}
            >
              Users ({users.length})
            </button>
          </div>
        </div>

        {/* Pending Products */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {pendingProducts.length === 0 ? (
              <p className="p-8 text-center text-gray-500">No pending products</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Seller</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {pendingProducts.map(product => (
                      <tr key={product._id}>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <img src={`http://localhost:5000${product.images[0]}`} alt={product.title} className="h-12 w-12 rounded object-cover" />
                            <div className="ml-4">
                              <p className="font-medium">{product.title}</p>
                              <p className="text-sm text-gray-500">{product.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">{product.sellerId?.name}</td>
                        <td className="px-6 py-4">₹{product.price}</td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(product._id)}
                              className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 flex items-center gap-1"
                            >
                              <FiCheck /> Approve
                            </button>
                            <button
                              onClick={() => setRejectingProduct(product._id)}
                              className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 flex items-center gap-1"
                            >
                              <FiX /> Reject
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product._id)}
                              className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map(user => (
                    <tr key={user._id}>
                      <td className="px-6 py-4">{user.name}</td>
                      <td className="px-6 py-4">{user.email}</td>
                      <td className="px-6 py-4">{user.phone}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${user.isBlocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                          {user.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggleBlock(user._id)}
                          className={`px-3 py-1 rounded text-white ${user.isBlocked ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
                        >
                          {user.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reject Modal */}
        {rejectingProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-bold mb-4">Reject Product</h3>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Reason for rejection..."
                className="w-full border border-gray-300 rounded-lg p-3 mb-4"
                rows="4"
              />
              <div className="flex gap-3">
                <button onClick={handleReject} className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700">
                  Reject
                </button>
                <button onClick={() => setRejectingProduct(null)} className="flex-1 bg-gray-300 py-2 rounded hover:bg-gray-400">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;