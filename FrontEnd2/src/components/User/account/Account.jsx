"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../../../../configs/varibles";

const Account = () => {
  const [user, setUser] = useState(null);
  const [selectedTab, setSelectedTab] = useState("account");
  const [newAvatar, setNewAvatar] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [orders, setOrders] = useState([]);
  const [pageInfo, setPageInfo] = useState({ current: 1, totalPages: 1, pageSize: 5 });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);

  const getToken = () =>
    document.cookie.split("; ").find((row) => row.startsWith("token="))?.split("=")[1];

  useEffect(() => {
    const token = getToken();
    if (token) {
      fetchUser(token);
      fetchOrderHistory(token, 1);
    }
  }, []);

  const fetchUser = async (token) => {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.id;
      const res = await axios.get(`${API_URL}/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      setFormData({
        name: res.data.name || "",
        email: res.data.email || "",
        phone: res.data.phone || "",
        address: res.data.address || "",
      });
    } catch (err) {
      console.error("Error fetching user:", err);
    }
  };

  const fetchOrderHistory = async (token, page) => {
    setOrderLoading(true);
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.id;
      const res = await axios.get(`${API_URL}/orders?page=${page}&limit=${pageInfo.pageSize}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data.orders);
      setPageInfo({
        current: page,
        totalPages: res.data.pagination.totalPages,
        pageSize: res.data.pagination.pageSize,
      });
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setOrderLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    const token = getToken();
    if (token && newPage >= 1 && newPage <= pageInfo.totalPages) {
      fetchOrderHistory(token, newPage);
    }
  };

  const handleChangeAvatar = (e) => {
    if (e.target.files[0]) setNewAvatar(e.target.files[0]);
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleUpdateUser = async () => {
    setIsLoading(true);
    try {
      const token = getToken();
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.id;
      const fd = new FormData();
      Object.entries(formData).forEach(([k, v]) => fd.append(k, v));
      if (newAvatar) fd.append("avatar", newAvatar);

      await axios.put(`${API_URL}/user/${userId}`, fd, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
      });
      alert("Cập nhật thành công!");
      fetchUser(token);
    } catch (err) {
      console.error("Error updating user:", err);
      alert("Có lỗi khi cập nhật thông tin!");
    } finally {
      setIsLoading(false);
    }
  };

  const cancelOrder = async (orderId) => {
    const order = orders.find((o) => o.orders_id === orderId);
    if (!order || order.order_status !== "Chờ xử lý") {
      alert('Chỉ có thể hủy đơn hàng ở trạng thái "Chờ xử lý".');
      return;
    }
    if (cancelLoading) return;
    if (!window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này không?")) return;

    setCancelLoading(true);
    try {
      const token = getToken();
      await axios.put(`${API_URL}/orders/${orderId}/cancel_user`, null, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Đơn hàng đã được hủy!");
      fetchOrderHistory(token, pageInfo.current);
    } catch (err) {
      console.error(err);
      alert("Lỗi khi hủy đơn hàng.");
    } finally {
      setCancelLoading(false);
    }
  };

  const openModal = (order) => {
    setSelectedOrder(order);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedOrder(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Chờ xử lý":
        return "bg-yellow-100 text-yellow-800";
      case "Đang xử lý":
        return "bg-blue-100 text-blue-800";
      case "Đang giao":
        return "bg-purple-100 text-purple-800";
      case "Đã giao":
        return "bg-green-100 text-green-800";
      case "Đã hủy bởi khách hàng":
      case "Đã hủy bởi cửa hàng":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-8 px-4">
      <div className="max-w-7xl mx-auto bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border overflow-hidden">
        <div className="lg:flex min-h-[600px]">
          {/* Sidebar */}
          <div className="w-full lg:w-1/4 bg-gradient-to-br from-blue-600/10 to-purple-600/10 p-8 border-r">
            <div className="flex flex-col items-center mb-8">
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleChangeAvatar}
                className="hidden"
              />
              <label htmlFor="avatar-upload" className="group cursor-pointer">
                <div className="relative">
                  <img
                    src={user ? `${API_URL}/avatar/${user.avatar || "default-avatar.jpg"}` : `${API_URL}/avatar/default-avatar.jpg`}
                    alt="Avatar"
                    className="w-24 h-24 rounded-full shadow-lg border-4 border-white group-hover:shadow-xl transition"
                  />
                  <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                      />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                </div>
              </label>
              <h3 className="text-xl font-bold mt-4">{user?.name || "Không có tên"}</h3>
              <p className="text-gray-600">{user?.email || "N/A"}</p>
            </div>
            <nav className="space-y-2">
              <button
                onClick={() => setSelectedTab("account")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-colors ${
                  selectedTab === "account" ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg" : "text-gray-600 hover:bg-white/50"
                }`}
              >
                {/* icon */}
                Thông tin tài khoản
              </button>
              <button
                onClick={() => setSelectedTab("orders")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-colors ${
                  selectedTab === "orders" ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg" : "text-gray-600 hover:bg-white/50"
                }`}
              >
                {/* icon */}
                Lịch sử đơn hàng
              </button>
            </nav>
          </div>

          {/* Main */}
          <div className="flex-1 p-8">
            {selectedTab === "account" && (
              <div className="space-y-8">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Thông tin cá nhân
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {["name", "email", "phone", "address"].map((key) => (
                    <div key={key}>
                      <label htmlFor={key} className="block text-sm font-semibold text-gray-700">
                        {key === "name" ? "Họ và tên" :
                         key === "address" ? "Địa chỉ" :
                         key === "phone" ? "Số điện thoại" : "Email"}
                      </label>
                      <input
                        type={key === "email" ? "email" : "text"}
                        id={key}
                        value={formData[key]}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-blue-500 transition"
                      />
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleUpdateUser}
                  disabled={isLoading}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "Cập nhật thông tin"}
                </button>
              </div>
            )}

            {selectedTab === "orders" && (
              <div className="space-y-8">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Lịch sử đơn hàng
                </h2>

                {orderLoading ? (
                  <p className="text-center text-gray-500 py-12">Đang tải đơn hàng...</p>
                ) : orders.length > 0 ? (
                  <>
                    <div className="space-y-4">
                      {orders.map((order, idx) => (
                        <div
                          key={order.orders_id}
                          className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border"
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-gray-500">#{(pageInfo.current - 1) * pageInfo.pageSize + idx + 1}</span>
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.order_status)}`}>
                                  {order.order_status}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600">
                                {new Date(order.order_date).toLocaleString("vi-VN")}
                              </p>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Thanh toán:</span> {order.payment_method}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => openModal(order)}
                                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 font-medium"
                              >
                                Xem chi tiết
                              </button>
                              <button
                                onClick={() => cancelOrder(order.orders_id)}
                                disabled={order.order_status !== "Chờ xử lý" || cancelLoading}
                                className={`px-4 py-2 rounded-lg font-medium ${
                                  order.order_status === "Chờ xử lý"
                                    ? "bg-red-100 text-red-700 hover:bg-red-200"
                                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                }`}
                              >
                                Hủy đơn
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pagination Controls */}
                    <div className="flex justify-center items-center space-x-4 mt-6">
                      <button
                        onClick={() => handlePageChange(pageInfo.current - 1)}
                        disabled={pageInfo.current === 1}
                        className="px-4 py-2 bg-gray-200 rounded-xl disabled:opacity-50"
                      >
                        Trước
                      </button>
                      <span>Trang {pageInfo.current} / {pageInfo.totalPages}</span>
                      <button
                        onClick={() => handlePageChange(pageInfo.current + 1)}
                        disabled={pageInfo.current === pageInfo.totalPages}
                        className="px-4 py-2 bg-gray-200 rounded-xl disabled:opacity-50"
                      >
                        Tiếp
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="text-center text-gray-500 py-12">Chưa có đơn hàng nào</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal hiển thị chi tiết đơn hàng */}
      {modalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-xl font-bold">Chi tiết đơn hàng #{selectedOrder.orders_id}</h3>
              <button onClick={closeModal} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200">
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    {["Mã SP", "Hình ảnh", "Màu sắc", "Kích cỡ", "Số lượng", "Giá"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.orderDetail?.length > 0 ? (
                    selectedOrder.orderDetail.map((d) => (
                      <tr key={d.order_detail_id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">{d.productDetail.product_detail_id}</td>
                        <td className="px-4 py-3"><img src={`${API_URL}/img/${d.productDetail.productImage.img_url}`} alt="Product" className="w-12 h-12 object-cover rounded-lg" /></td>
                        <td className="px-4 py-3 text-sm">{d.productDetail.color.color_name}</td>
                        <td className="px-4 py-3 text-sm">{d.productDetail.size.size_name}</td>
                        <td className="px-4 py-3 text-sm">{d.quantity}</td>
                        <td className="px-4 py-3 text-sm font-semibold">{d.total_amount.toLocaleString("vi-VN")} VND</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="6" className="text-center py-4 text-gray-500">Không có sản phẩm trong đơn hàng.</td></tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-50">
                    <td colSpan="5" className="px-4 py-3 text-right font-bold text-gray-900">Tổng thanh toán:</td>
                    <td className="px-4 py-3 font-bold text-lg text-blue-600">{selectedOrder.total_price.toLocaleString("vi-VN")} VND</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Account;
