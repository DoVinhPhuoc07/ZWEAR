"use client"
import { useState, useEffect } from "react"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"

const Account = () => {
  const [user, setUser] = useState(null)
  const [selectedTab, setSelectedTab] = useState("account")
  const [newAvatar, setNewAvatar] = useState(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  })
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [vouchers, setVoucher] = useState([])
  const [isVoucherShared, setIsVoucherShared] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [voucherId, setVoucherId] = useState(null) // Declare voucherId variable

  useEffect(() => {
    const token = document.cookie.split("; ").find((row) => row.startsWith("token="))
    if (token) {
      fetchUser()
      fetchOrderHistory()
      handleShareVoucher()
    }
  }, [])

  // Chia sẻ voucher
  const handleShareVoucher = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]
      if (!token) return

      const response = await axios.get(`${API_URL}/vouchers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      })

      if (response.data && response.data.length > 0) {
        setVoucher(response.data)
        setIsVoucherShared(true)
      }
    } catch (error) {
      console.error("Error sharing voucher:", error)
    }
  }

  // Xóa voucher
  const handleDeleteVoucher = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]
      if (!token) return

      const response = await axios.delete(`${API_URL}/vouchers/${voucherId}`, {
        // Use voucherId in the URL
        headers: {
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      })

      if (response.status === 200) {
        alert("Voucher đã được xóa thành công!")
        setVoucher(vouchers.filter((voucher) => voucher.id !== voucherId))
      }
    } catch (error) {
      console.error("Error deleting voucher:", error)
      alert("Có lỗi khi xóa voucher. Vui lòng thử lại.")
    }
  }

  const fetchUser = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) return

      const payload = JSON.parse(atob(token.split(".")[1]))
      const userId = payload.id

      const response = await axios.get(`${API_URL}/user/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setUser(response.data)
      setFormData({
        name: response.data.name || "",
        email: response.data.email || "",
        phone: response.data.phone || "",
        address: response.data.address || "",
      })
    } catch (error) {
      console.error("Error fetching user:", error)
    }
  }

  const fetchOrderHistory = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) return

      const payload = JSON.parse(atob(token.split(".")[1]))
      const userId = payload.id
      const response = await axios.get(`${API_URL}/orders/${userId}`, { withCredentials: true })
      setOrders(response.data.order.reverse())
    } catch (error) {
      console.error("Error fetching orders:", error)
    }
  }

  const handleChangeAvatar = (e) => {
    const file = e.target.files[0]
    if (file) {
      setNewAvatar(file)
    }
  }

  const handleInputChange = (e) => {
    const { id, value } = e.target
    setFormData((prevData) => ({
      ...prevData,
      [id]: value,
    }))
  }

  const handleUpdateUser = async () => {
    setIsLoading(true)
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]
      const userId = JSON.parse(atob(token.split(".")[1])).id
      const formDataToSend = new FormData()
      formDataToSend.append("name", formData.name)
      formDataToSend.append("email", formData.email)
      formDataToSend.append("phone", formData.phone)
      formDataToSend.append("address", formData.address)
      if (newAvatar) {
        formDataToSend.append("avatar", newAvatar)
      }

      await axios.put(`${API_URL}/user/${userId}`, formDataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      })

      alert("Cập nhật thành công!")
      fetchUser()
    } catch (error) {
      console.error("Error updating user:", error)
      alert("Có lỗi xảy ra khi cập nhật thông tin!")
    } finally {
      setIsLoading(false)
    }
  }

  const cancelOrder = async (orderId) => {
    const order = orders.find((order) => order.orders_id === orderId)
    if (order && order.order_status !== "Chờ xử lý") {
      alert('Chỉ có thể hủy đơn hàng ở trạng thái "Chờ xử lý".')
      return
    }

    const confirmCancel = window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này không?")
    if (!confirmCancel) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/cancel_user`, {
        method: "PUT",
      })
      if (!response.ok) throw new Error("Không thể hủy đơn hàng")
      alert("Đơn hàng đã được hủy thành công!")
      fetchOrderHistory()
    } catch (error) {
      console.error("Lỗi khi hủy đơn hàng:", error)
    }
  }

  const openModal = (order) => {
    setSelectedOrder(order)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setSelectedOrder(null)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "Chờ xử lý":
        return "bg-yellow-100 text-yellow-800"
      case "Đang xử lý":
        return "bg-blue-100 text-blue-800"
      case "Đang giao":
        return "bg-purple-100 text-purple-800"
      case "Đã giao":
        return "bg-green-100 text-green-800"
      case "Đã hủy":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          <div className="flex flex-col lg:flex-row min-h-[600px]">
            {/* Sidebar */}
            <div className="w-full lg:w-1/4 bg-gradient-to-br from-blue-600/10 to-purple-600/10 p-8 border-r border-white/20">
              <div className="flex flex-col items-center mb-8">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleChangeAvatar}
                  className="hidden"
                  id="avatar-upload"
                />
                <label htmlFor="avatar-upload" className="group cursor-pointer">
                  <div className="relative">
                    <img
                      src={
                        user
                          ? `${API_URL}/avatar/${user.avatar || "default-avatar.jpg"}`
                          : `${API_URL}/avatar/default-avatar.jpg`
                      }
                      alt="Avatar"
                      className="w-24 h-24 rounded-full shadow-lg border-4 border-white group-hover:shadow-xl transition-all duration-300"
                    />
                    <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    </div>
                  </div>
                </label>
                <h3 className="text-xl font-bold text-gray-800 mt-4">{user?.name || "Không có tên"}</h3>
                <p className="text-gray-600">{user?.email || "N/A"}</p>
              </div>

              <nav className="space-y-2">
                <button
                  onClick={() => setSelectedTab("account")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    selectedTab === "account"
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                      : "text-gray-600 hover:bg-white/50 hover:text-gray-800"
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  Thông tin tài khoản
                </button>
                <button
                  onClick={() => setSelectedTab("orders")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    selectedTab === "orders"
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                      : "text-gray-600 hover:bg-white/50 hover:text-gray-800"
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                    />
                  </svg>
                  Lịch sử đơn hàng
                </button>
              </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8">
              {/* Account Information Tab */}
              {selectedTab === "account" && (
                <div className="space-y-8">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    </div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      Thông tin cá nhân
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="name" className="block text-sm font-semibold text-gray-700">
                        Họ và tên
                      </label>
                      <input
                        type="text"
                        id="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                        Email
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="phone" className="block text-sm font-semibold text-gray-700">
                        Số điện thoại
                      </label>
                      <input
                        type="text"
                        id="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="address" className="block text-sm font-semibold text-gray-700">
                        Địa chỉ
                      </label>
                      <input
                        type="text"
                        id="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleUpdateUser}
                    disabled={isLoading}
                    className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Cập nhật thông tin
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Order History Tab */}
              {selectedTab === "orders" && (
                <div className="space-y-8">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                        />
                      </svg>
                    </div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      Lịch sử đơn hàng
                    </h2>
                  </div>

                  {orders.length > 0 ? (
                    <div className="space-y-4">
                      {orders.map((order, index) => (
                        <div
                          key={order.orders_id}
                          className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300"
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.order_status)}`}
                                >
                                  {order.order_status}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600">
                                {new Date(order.order_date).toLocaleString("vi-VN", {
                                  timeZone: "UTC",
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  hour12: false,
                                })}
                              </p>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Thanh toán:</span> {order.payment_method}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => openModal(order)}
                                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium"
                              >
                                Xem chi tiết
                              </button>
                              {order.order_status === "Chờ xử lý" ? (
                                <button
                                  onClick={() => cancelOrder(order.orders_id)}
                                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors font-medium"
                                >
                                  Hủy đơn
                                </button>
                              ) : (
                                <button
                                  disabled
                                  className="px-4 py-2 bg-gray-100 text-gray-400 rounded-lg cursor-not-allowed font-medium"
                                >
                                  Hủy đơn
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <svg
                        className="w-16 h-16 text-gray-400 mx-auto mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                        />
                      </svg>
                      <p className="text-gray-500 text-lg">Chưa có đơn hàng nào</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Order Detail Modal */}
      {modalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Chi tiết đơn hàng</h3>
                <button
                  onClick={closeModal}
                  className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Mã SP</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Hình ảnh</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Màu sắc</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Kích cỡ</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Số lượng</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Giá</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.orderDetail.map((detail) => (
                      <tr key={detail.order_detail_id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">{detail.productDetail.product_detail_id}</td>
                        <td className="px-4 py-3">
                          <img
                            src={`${API_URL}/img/${detail.productDetail.productImage.img_url}`}
                            alt="Product"
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                        </td>
                        <td className="px-4 py-3 text-sm">{detail.productDetail.color.color_name}</td>
                        <td className="px-4 py-3 text-sm">{detail.productDetail.size.size_name}</td>
                        <td className="px-4 py-3 text-sm">{detail.quantity}</td>
                        <td className="px-4 py-3 text-sm font-semibold">
                          {detail.total_amount.toLocaleString("vi-VN")} VND
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-50">
                      <td colSpan="5" className="px-4 py-3 text-right font-bold text-gray-900">
                        Tổng thanh toán:
                      </td>
                      <td className="px-4 py-3 font-bold text-lg text-blue-600">
                        {selectedOrder.total_price.toLocaleString("vi-VN")} VND
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


export default Account
