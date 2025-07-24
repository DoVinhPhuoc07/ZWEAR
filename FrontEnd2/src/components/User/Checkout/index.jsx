"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"
import { useSelector, useDispatch } from "react-redux"
import { clearSelectedItems } from "../../../../redux/slices/orderslice"
import { Link, useNavigate } from "react-router-dom"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowLeft,
  faShoppingCart,
  faUser,
  faCreditCard,
  faMapMarkerAlt,
  faTag,
  faCheckCircle,
  faTimesCircle,
  faSpinner,
  faGift,
  faTruck,
  faShield,
  faPhone,
  faEnvelope,
  faHome,
  faStickyNote,
  faTimes,
  faExclamationTriangle,
} from "@fortawesome/free-solid-svg-icons"
import { toast, Toaster } from "react-hot-toast"
import { loadStripe } from "@stripe/stripe-js"

// Confirmation Modal Component
const ConfirmationModal = ({ isOpen, onClose, onConfirm, orderData, isSubmitting }) => {
  if (!isOpen) return null

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FontAwesomeIcon icon={faExclamationTriangle} className="text-2xl" />
              <h2 className="text-xl font-bold">Xác nhận đặt hàng</h2>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
              disabled={isSubmitting}
            >
              <FontAwesomeIcon icon={faTimes} className="text-xl" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FontAwesomeIcon icon={faExclamationTriangle} className="text-yellow-600 text-2xl" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Bạn có chắc chắn muốn đặt hàng không?</h3>
            <p className="text-gray-600">Vui lòng kiểm tra lại thông tin đơn hàng trước khi xác nhận.</p>
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <FontAwesomeIcon icon={faShoppingCart} className="text-blue-500" />
              Thông tin đơn hàng
            </h4>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Số lượng sản phẩm:</span>
                <span className="font-medium">{orderData?.itemCount || 0} sản phẩm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tổng tiền:</span>
                <span className="font-bold text-blue-600">{formatCurrency(orderData?.total || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phương thức thanh toán:</span>
                <span className="font-medium">
                  {orderData?.paymentMethod === "cash" ? "Thanh toán khi nhận hàng" : "VNPAY"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Địa chỉ giao hàng:</span>
                <span className="font-medium text-right max-w-[200px] truncate" title={orderData?.address}>
                  {orderData?.address}
                </span>
              </div>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <FontAwesomeIcon icon={faExclamationTriangle} className="text-yellow-600 mt-1" />
              <div className="text-sm">
                <p className="font-medium text-yellow-800 mb-1">Lưu ý quan trọng:</p>
                <ul className="text-yellow-700 space-y-1">
                  <li>• Đơn hàng sẽ được xử lý ngay sau khi xác nhận</li>
                  <li>• Vui lòng kiểm tra kỹ thông tin trước khi xác nhận</li>
                  <li>• Bạn có thể liên hệ với chúng tôi để thay đổi đơn hàng</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Hủy bỏ
            </button>
            <button
              onClick={onConfirm}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-medium transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} className="animate-spin mr-2" />
                  Đang xử lý...
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faCheckCircle} className="mr-2" />
                  Xác nhận đặt hàng
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Sử dụng key Stripe từ biến môi trường FE
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)

const Checkout = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [errorMessage, setErrorMessage] = useState("")
  const [voucherCode, setVoucherCode] = useState("")
  const [discount, setDiscount] = useState(0)
  const [isApplyingVoucher, setIsApplyingVoucher] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const cartItems = useSelector((state) => state.order.selectedItems)
  const totalPrice = useSelector((state) => state.order.totalPrice)
  const [cities, setCities] = useState([])
  const [selectedCityId, setSelectedCityId] = useState("")
  const [shippingFee, setShippingFee] = useState(0)
  const [formData, setFormData] = useState({
    email: "",
    fullName: "",
    code: "",
    phoneNumber: "",
    address: "",
    city: "",
    notes: "",
    paymentMethod: "stripe", // hoặc "stripe"
  })

  const [orderSuccess, setOrderSuccess] = useState(false)
  const [user, setUser] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const total = subtotal + shippingFee - discount

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) {
      toast.error("Vui lòng nhập mã voucher!")
      return
    }

    setIsApplyingVoucher(true)
    try {
      const response = await axios.get(`${API_URL}/vouchers`)
      const vouchers = response.data

      const matchedVoucher = vouchers.find((voucher) => voucher.code === voucherCode.trim())

      if (matchedVoucher) {
        const currentDate = new Date()
        const expirationDate = new Date(matchedVoucher.expiration_date)

        if (expirationDate > currentDate) {
          const discountAmount = (subtotal * matchedVoucher.discount_amount) / 100
          setDiscount(discountAmount)
          toast.success(`Áp dụng mã giảm giá thành công! Giảm ${matchedVoucher.discount_amount}%`)
        } else {
          toast.error("Mã giảm giá đã hết hạn!")
          setDiscount(0)
        }
      } else {
        toast.error("Mã giảm giá không hợp lệ!")
        setDiscount(0)
      }
      setVoucherCode("")
    } catch (error) {
      console.error("Error applying voucher:", error)
      toast.error("Có lỗi xảy ra khi áp dụng mã giảm giá")
    } finally {
      setIsApplyingVoucher(false)
    }
  }

  const handleRemoveVoucher = () => {
    setDiscount(0)
    setVoucherCode("")
    toast.success("Đã xóa mã giảm giá")
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchUserData()
        await fetchCities()
      } catch (error) {
        console.error("Error fetching data:", error)
        setErrorMessage("Không thể lấy thông tin người dùng hoặc thành phố.")
      }
    }

    fetchData()
  }, [])

  useEffect(() => {
    if (orderSuccess) {
      const timer = setTimeout(() => {
        setOrderSuccess(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [orderSuccess])

  const fetchUserData = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) return

      const payload = JSON.parse(atob(token.split(".")[1]))
      const userId = payload.id

      const response = await axios.get(`${API_URL}/user/${userId}`, { withCredentials: true })
      setUser(response.data)
      setFormData((prev) => ({
        ...prev,
        email: response.data.email,
        fullName: response.data.name,
        phoneNumber: response.data.phone,
        address: response.data.address || "",
        city: response.data.city || "",
      }))
    } catch (error) {
      console.error("Error fetching user data:", error)
      setErrorMessage("Không thể lấy thông tin người dùng.")
    }
  }

  const fetchCities = async () => {
    try {
      const response = await axios.get(`${API_URL}/cities`)
      setCities(response.data)
    } catch (error) {
      console.error("Error fetching cities:", error)
    }
  }

  const handleCityChange = (e) => {
    const selectedId = e.target.value
    setSelectedCityId(selectedId)

    const selectedCity = cities.find((city) => city.city_id === Number.parseInt(selectedId))
    if (selectedCity) {
      setShippingFee(selectedCity.shipping_fee)
    } else {
      setShippingFee(0)
    }
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  function generateRandomCode() {
    const randomNumber = Math.floor(Math.random() * 1000000)
    const randomCode = "F" + randomNumber
    return randomCode
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    // Show confirmation modal instead of window.confirm
    setShowConfirmModal(true)
  }

  const handleConfirmOrder = async () => {
    setIsSubmitting(true)

    if (formData.paymentMethod === "stripe") {
      await handleStripePayment()
      return
    }

    try {
      const code = generateRandomCode()
      const orderData = {
        total_price: total,
        code: code,
        payment_method: formData.paymentMethod,
        shipping_address: formData.address,
        order_status: "Chờ xử lý",
        order_details: cartItems.map((item) => ({
          product_detail_id: item.product_detail_id,
          quantity: item.quantity,
          payment_date: null,
          total_amount: item.price * item.quantity,
        })),
        city_id: selectedCityId,
      }

      const response = await axios.post(`${API_URL}/orders`, orderData, {
        withCredentials: true,
      })

      setOrderSuccess(true)
      setErrorMessage("")
      setFormData({
        email: "",
        code: "",
        fullName: "",
        phoneNumber: "",
        address: "",
        city_id: "",
        notes: "",
        paymentMethod: "Tiền mặt",
        payment_date: "",
      })

      await Promise.all(
        cartItems.map((item) =>
          axios.delete(`${API_URL}/cart/${item.product_detail_id}`, {
            withCredentials: true,
          }),
        ),
      )

      dispatch(clearSelectedItems())
      setShowConfirmModal(false)
      navigate("/successpage")
    } catch (error) {
      console.error("Error creating order:", error)
      setErrorMessage("Đã có lỗi xảy ra khi đặt hàng. Vui lòng thử lại.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Thêm hàm thanh toán Stripe
  const handleStripePayment = async () => {
    try {
      // Lưu thông tin cần thiết vào localStorage
      localStorage.setItem("checkoutFormData", JSON.stringify(formData))
      localStorage.setItem("selectedCityId", selectedCityId)
      localStorage.setItem("cartItems", JSON.stringify(cartItems))
      localStorage.setItem("totalPrice", total)
      localStorage.setItem("discount", discount)
      localStorage.setItem("shippingFee", shippingFee)

      // Chuẩn bị dữ liệu cho Stripe
      const items = cartItems.map((item) => ({
        name: item.product_name,
        amount: item.price,
        quantity: item.quantity,
      }))

      const paymentResponse = await axios.post(`${API_URL}/payment/create-checkout-session`, {
        items,
        successUrl: window.location.origin + "/successpage",
        cancelUrl: window.location.origin + "/failurepage",
      })

      const stripe = await stripePromise
      window.location.href = paymentResponse.data.url
    } catch (error) {
      console.error("Error tạo session Stripe:", error)
      setErrorMessage("Có lỗi xảy ra khi thực hiện thanh toán qua Stripe.")
    } finally {
      setIsSubmitting(false)
      setShowConfirmModal(false)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount)
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="w-32 h-32 mx-auto bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center shadow-lg mb-8">
            <FontAwesomeIcon icon={faShoppingCart} className="text-5xl text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Không có sản phẩm để thanh toán</h2>
          <p className="text-lg text-gray-600 mb-8">Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán.</p>
          <Link
            to="/cart"
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Quay về giỏ hàng</span>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link
              to="/cart"
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors duration-300"
            >
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>Quay về giỏ hàng</span>
            </Link>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-3 mb-6 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full shadow-lg">
              <FontAwesomeIcon icon={faShoppingCart} className="text-blue-500 text-xl" />
              <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Thanh toán đơn hàng</span>
              <FontAwesomeIcon icon={faShoppingCart} className="text-purple-500 text-xl" />
            </div>

            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Thanh Toán
              </span>
            </h1>

            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
              Hoàn tất thông tin để đặt hàng thành công
            </p>

            <div className="flex items-center justify-center gap-2">
              <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" />
              <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
              <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
            </div>
          </div>
        </div>

        {/* Alerts */}
        {orderSuccess && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3">
              <FontAwesomeIcon icon={faCheckCircle} className="text-green-500 text-xl" />
              <p className="font-medium">Đặt hàng thành công! Cảm ơn bạn đã mua sắm.</p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3">
              <FontAwesomeIcon icon={faTimesCircle} className="text-red-500 text-xl" />
              <p className="font-medium">{errorMessage}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
          {/* Left Column - Customer Information */}
          <div className="lg:w-2/3 space-y-8">
            {/* Shipping Information */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                <div className="flex items-center gap-3">
                  <FontAwesomeIcon icon={faUser} className="text-2xl" />
                  <h2 className="text-xl font-bold">Thông tin nhận hàng</h2>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        <FontAwesomeIcon icon={faEnvelope} className="mr-2 text-blue-500" />
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        placeholder="your@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        <FontAwesomeIcon icon={faUser} className="mr-2 text-blue-500" />
                        Họ và tên
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                        className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        placeholder="Nguyễn Văn A"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <FontAwesomeIcon icon={faPhone} className="mr-2 text-blue-500" />
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      required
                      className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                      placeholder="0123456789"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <FontAwesomeIcon icon={faMapMarkerAlt} className="mr-2 text-blue-500" />
                      Chọn thành phố
                    </label>
                    <select
                      value={selectedCityId}
                      onChange={handleCityChange}
                      className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                      required
                    >
                      <option value="">Chọn thành phố</option>
                      {cities.map((city) => (
                        <option key={city.city_id} value={city.city_id}>
                          {city.city_name} - {formatCurrency(city.shipping_fee)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <FontAwesomeIcon icon={faHome} className="mr-2 text-blue-500" />
                      Địa chỉ cụ thể
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      required
                      className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                      placeholder="Số nhà, tên đường, phường/xã"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <FontAwesomeIcon icon={faStickyNote} className="mr-2 text-blue-500" />
                      Ghi chú (tùy chọn)
                    </label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows={3}
                      className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                      placeholder="Ghi chú thêm cho đơn hàng..."
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-6 text-white">
                <div className="flex items-center gap-3">
                  <FontAwesomeIcon icon={faCreditCard} className="text-2xl" />
                  <h2 className="text-xl font-bold">Phương thức thanh toán</h2>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <label className="flex items-center space-x-4 p-6 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-blue-300 hover:bg-blue-50 transition-all duration-300">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cash"
                      checked={formData.paymentMethod === "cash"}
                      onChange={handleChange}
                      className="w-5 h-5 text-blue-600"
                    />
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <FontAwesomeIcon icon={faTruck} className="text-green-600 text-xl" />
                      </div>
                      <div>
                        <span className="font-semibold text-gray-900">Thanh toán khi nhận hàng (COD)</span>
                        <p className="text-sm text-gray-500">Thanh toán bằng tiền mặt khi nhận hàng</p>
                      </div>
                    </div>
                  </label>

                  <label className="flex items-center space-x-4 p-6 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-blue-300 hover:bg-blue-50 transition-all duration-300">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="stripe"
                      checked={formData.paymentMethod === "stripe"}
                      onChange={handleChange}
                      className="w-5 h-5 text-blue-600"
                    />
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <FontAwesomeIcon icon={faShield} className="text-blue-600 text-xl" />
                      </div>
                      <div>
                        <span className="font-semibold text-gray-900">Thanh toán qua Stripe</span>
                        <p className="text-sm text-gray-500">Thanh toán online an toàn bằng thẻ quốc tế</p>
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden sticky top-6">
              {/* Header */}
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
                <div className="flex items-center gap-3">
                  <FontAwesomeIcon icon={faShoppingCart} className="text-2xl" />
                  <h2 className="text-xl font-bold">Đơn hàng của bạn</h2>
                </div>
                <p className="text-purple-100 mt-2">{cartItems.length} sản phẩm</p>
              </div>

              <div className="p-6">
                {/* Order Items */}
                <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                  {cartItems.map((item) => (
                    <div key={item.product_detail_id} className="flex gap-4 p-4 bg-gray-50 rounded-xl">
                      <img
                        src={`${API_URL}/img/${item.img_url}`}
                        alt={item.product_name}
                        className="w-16 h-16 object-cover rounded-lg shadow-md"
                        onError={(e) => {
                          e.target.src = "/placeholder.svg?height=64&width=64"
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">{item.product_name}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          Size: {item.size} | Màu: {item.color}
                        </p>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-sm font-medium text-blue-600">{formatCurrency(item.price)}</span>
                          <span className="text-sm text-gray-500">x{item.quantity}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Voucher Section */}
                <div className="space-y-3 mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                  <h3 className="font-semibold text-gray-800 text-sm uppercase tracking-wide flex items-center gap-2">
                    <FontAwesomeIcon icon={faTag} className="text-green-500" />
                    Mã giảm giá
                  </h3>

                  {discount > 0 ? (
                    <div className="bg-white border border-green-300 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                            <span className="font-medium text-green-700">Đã áp dụng voucher</span>
                          </div>
                          <p className="text-sm text-green-600 mt-1">Tiết kiệm {formatCurrency(discount)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveVoucher}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Xóa voucher"
                        >
                          <FontAwesomeIcon icon={faTimesCircle} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Nhập mã voucher"
                        value={voucherCode}
                        onChange={(e) => setVoucherCode(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                        onKeyPress={(e) => e.key === "Enter" && handleApplyVoucher()}
                      />
                      <button
                        type="button"
                        onClick={handleApplyVoucher}
                        disabled={isApplyingVoucher}
                        className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-lg font-medium text-sm transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
                      >
                        {isApplyingVoucher ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : "Áp dụng"}
                      </button>
                    </div>
                  )}

                  <div className="text-xs text-gray-500">
                    <FontAwesomeIcon icon={faGift} className="mr-1" />
                    Nhập mã để được giảm giá
                  </div>
                </div>

                {/* Price Summary */}
                <div className="border-t border-gray-200 pt-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Tạm tính</span>
                    <span className="font-medium">{formatCurrency(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Giảm giá</span>
                      <span className="text-green-600 font-medium">-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Phí vận chuyển</span>
                    <span className="font-medium">{shippingFee > 0 ? formatCurrency(shippingFee) : "Miễn phí"}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-900">Tổng cộng</span>
                      <span className="text-2xl font-bold text-blue-600">{formatCurrency(total)}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 space-y-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FontAwesomeIcon icon={faCheckCircle} className="mr-2" />
                    Đặt hàng ngay
                  </button>
                  <Link
                    to="/cart"
                    className="block w-full text-center py-3 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-300"
                  >
                    ← Quay về giỏ hàng
                  </Link>
                </div>

                {/* Security Info */}
                <div className="mt-6 p-4 bg-blue-50 rounded-xl">
                  <div className="flex items-center gap-2 text-blue-700 text-sm">
                    <FontAwesomeIcon icon={faShield} />
                    <span>Thông tin của bạn được bảo mật 100%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmOrder}
        orderData={{
          itemCount: cartItems.length,
          total: total,
          paymentMethod: formData.paymentMethod,
          address: formData.address,
        }}
        isSubmitting={isSubmitting}
      />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#fff",
            color: "#333",
            borderRadius: "12px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
          },
        }}
      />
    </div>
  )
}

export default Checkout