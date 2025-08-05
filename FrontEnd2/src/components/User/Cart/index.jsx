"use client"

import axios from "axios"
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { setSelectedItems } from "../../../../redux/slices/orderslice"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faTrash,
  faShoppingCart,
  faArrowLeft,
  faPlus,
  faMinus,
  faGift,
  faShoppingBag,
  faCheckCircle,
  faTimesCircle,
} from "@fortawesome/free-solid-svg-icons"
import { toast, Toaster } from "react-hot-toast"
import { API_URL } from "../../../../configs/varibles"

// Enhanced Loading Component
const CartLoading = () => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
    <div className="text-center">
      <div className="relative mb-8">
        <div className="w-20 h-20 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600"></div>
        <div
          className="absolute inset-2 w-12 h-12 border-4 border-purple-200 rounded-full animate-spin border-t-purple-600"
          style={{ animationDirection: "reverse", animationDuration: "1s" }}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <FontAwesomeIcon icon={faShoppingCart} className="text-2xl text-blue-500 animate-pulse" />
        </div>
      </div>
      <h3 className="text-xl font-bold text-gray-700 mb-2">Đang tải giỏ hàng...</h3>
      <p className="text-gray-500">Vui lòng chờ trong giây lát</p>
      <div className="flex gap-1 mt-4 justify-center">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-bounce"
            style={{ animationDelay: `${i * 0.2}s` }}
          ></div>
        ))}
      </div>
    </div>
  </div>
)

// Enhanced Empty Cart Component
const EmptyCart = ({ onContinueShopping }) => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
    <div className="text-center max-w-md mx-auto px-6">
      <div className="relative mb-8">
        <div className="w-32 h-32 mx-auto bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center shadow-lg">
          <FontAwesomeIcon icon={faShoppingCart} className="text-5xl text-blue-400" />
        </div>
        <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center animate-bounce">
          <span className="text-white text-xs">0</span>
        </div>
      </div>

      <h2 className="text-3xl font-bold text-gray-800 mb-4">Giỏ hàng trống</h2>
      <p className="text-lg text-gray-600 mb-8">Hãy thêm một số sản phẩm tuyệt vời vào giỏ hàng của bạn!</p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={onContinueShopping}
          className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
        >
          <FontAwesomeIcon icon={faShoppingBag} />
          <span>Tiếp tục mua sắm</span>
        </button>
        <button
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-3 px-8 py-4 border-2 border-gray-300 text-gray-700 hover:border-blue-500 hover:text-blue-600 font-bold rounded-full transition-all duration-300 transform hover:scale-105"
        >
          <FontAwesomeIcon icon={faArrowLeft} />
          <span>Quay lại</span>
        </button>
      </div>
    </div>
  </div>
)

// Enhanced Cart Item Component
const CartItem = ({ item, isSelected, onSelect, onQuantityChange, onRemove }) => {
  const [isRemoving, setIsRemoving] = useState(false)

  const handleRemove = async () => {
    setIsRemoving(true)
    try {
      await onRemove(item.ProductDetail.product_detail_id)
    } finally {
      setIsRemoving(false)
    }
  }

  return (
    <div
      className={`group relative bg-white border-2 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 ${
        isSelected ? "border-blue-500 bg-blue-50/30" : "border-gray-100 hover:border-blue-200"
      } ${isRemoving ? "opacity-50 pointer-events-none" : ""}`}
    >
      {/* Selection Badge */}
      {isSelected && (
        <div className="absolute top-3 right-3 z-10 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg">
          <FontAwesomeIcon icon={faCheckCircle} className="mr-1" />
          ĐÃ CHỌN
        </div>
      )}

      <div className="p-6">
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <div className="flex-shrink-0 pt-2">
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={isSelected} onChange={() => onSelect(item)} className="sr-only" />
              <div
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300 ${
                  isSelected
                    ? "bg-gradient-to-r from-blue-500 to-purple-500 border-blue-500"
                    : "border-gray-300 hover:border-blue-400"
                }`}
              >
                {isSelected && <FontAwesomeIcon icon={faCheckCircle} className="text-white text-sm" />}
              </div>
            </label>
          </div>

          {/* Product Image */}
          <div className="flex-shrink-0">
            <div className="relative overflow-hidden rounded-xl shadow-md">
              <img
                src={`${API_URL}/img/${item.ProductDetail.productImage?.img_url}`}
                alt={item.ProductDetail.product.product_name}
                className="w-20 h-20 object-cover transition-transform duration-300 group-hover:scale-110"
                onError={(e) => {
                  e.target.src = "/placeholder.svg?height=80&width=80"
                }}
              />
            </div>
          </div>

          {/* Product Details */}
          <div className="flex-grow min-w-0">
            <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
              {item.ProductDetail.product.product_name}
            </h3>

            <div className="flex flex-wrap gap-2 mb-3">
              <span className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                <div
                  className="w-3 h-3 rounded-full mr-1"
                  style={{ backgroundColor: item.ProductDetail.color.color_name.toLowerCase() }}
                ></div>
                {item.ProductDetail.color.color_name}
              </span>
              <span className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                Size: {item.ProductDetail.size.size_name}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-blue-600">
                {item.ProductDetail.product.price.toLocaleString("vi-VN")}đ
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden">
                  <button
                    onClick={() => onQuantityChange(item.ProductDetail.product_detail_id, "decrease")}
                    disabled={item.quantity <= 1}
                    className="w-10 h-10 flex items-center justify-center hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FontAwesomeIcon icon={faMinus} className="text-sm" />
                  </button>
                  <span className="w-12 h-10 flex items-center justify-center font-bold text-gray-800">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => onQuantityChange(item.ProductDetail.product_detail_id, "increase")}
                    disabled={item.quantity >= (item.ProductDetail.quantity || 0)}
                    className="w-10 h-10 flex items-center justify-center hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FontAwesomeIcon icon={faPlus} className="text-sm" />
                  </button>
                </div>

                <button
                  onClick={handleRemove}
                  disabled={isRemoving}
                  className="w-10 h-10 flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all duration-300 disabled:opacity-50"
                  title="Xóa sản phẩm"
                >
                  {isRemoving ? (
                    <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FontAwesomeIcon icon={faTrash} />
                  )}
                </button>
              </div>
            </div>

            {/* Total Price */}
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Tổng cộng:</span>
                <span className="text-xl font-bold text-green-600">
                  {(item.ProductDetail.product.price * item.quantity).toLocaleString("vi-VN")}đ
                </span>
              </div>
            </div>

            {/* Stock Info (Optional) */}
            {/* <div className="text-xs text-gray-500 mt-1">
              Còn lại: {item.ProductDetail.quantity || 0} sản phẩm
            </div> */}
          </div>
        </div>
      </div>
    </div>
  )
}

// Enhanced Order Summary Component
const OrderSummary = ({ selectedProducts, totalPrice, onCheckout }) => {
  const itemCount = selectedProducts.length
  const totalQuantity = selectedProducts.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden sticky top-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <FontAwesomeIcon icon={faShoppingCart} className="text-2xl" />
          <h2 className="text-xl font-bold">Tóm tắt đơn hàng</h2>
        </div>
        <p className="text-blue-100">
          {itemCount} sản phẩm • {totalQuantity} món
        </p>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="space-y-4">
          {/* Selected Items Preview */}
          {selectedProducts.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Sản phẩm đã chọn</h3>
              <div className="max-h-32 overflow-y-auto space-y-2">
                {selectedProducts.map((item) => (
                  <div key={item.cart_detail_id} className="flex justify-between items-center text-sm">
                    <span className="text-gray-600 truncate flex-1 mr-2">{item.product_name}</span>
                    <span className="font-medium text-gray-800">x{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Price Breakdown */}
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Tạm tính</span>
              <span className="font-medium">{totalPrice.toLocaleString("vi-VN")}đ</span>
            </div>
            {/* <div className="flex justify-between items-center">
              <span className="text-gray-600">Phí vận chuyển</span>
              <span className="text-green-600 font-medium">Miễn phí</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Voucher giảm giá</span>
              <span className="text-gray-400">0đ</span>
            </div> */}
          </div>

          {/* Total */}
          <div className="pt-4 border-t-2 border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-bold text-gray-800">Tổng cộng</span>
              <span className="text-2xl font-bold text-blue-600">{totalPrice.toLocaleString("vi-VN")}đ</span>
            </div>

            {/* Checkout Button */}
            <button
              onClick={onCheckout}
              disabled={selectedProducts.length === 0}
              className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all duration-300 transform ${
                selectedProducts.length === 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105 hover:shadow-xl"
              }`}
            >
              {selectedProducts.length === 0 ? (
                <>
                  <FontAwesomeIcon icon={faTimesCircle} className="mr-2" />
                  Chọn sản phẩm để thanh toán
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faCheckCircle} className="mr-2" />
                  Thanh toán ngay
                </>
              )}
            </button>

            {/* Additional Info */}
            <div className="mt-4 p-3 bg-blue-50 rounded-xl">
              <div className="flex items-center gap-2 text-blue-700 text-sm">
                <FontAwesomeIcon icon={faGift} />
                <span>Miễn phí vận chuyển cho đơn hàng trên 500.000đ</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const Cart = () => {
  const [cart, setCart] = useState({ cartDetail: [] })
  const [selectedProducts, setSelectedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const reduxSelectedProducts = useSelector((state) => state.order.selectedItems)

  useEffect(() => {
    setSelectedProducts(reduxSelectedProducts || [])
  }, [reduxSelectedProducts])

  useEffect(() => {
    const getCart = async () => {
      try {
        const response = await axios.get(`${API_URL}/cart`, { withCredentials: true })
        setCart(response.data.cart || { cartDetail: [] })
      } catch (error) {
        // toast.error(error.response?.data?.message || "Không thể tải giỏ hàng!")
      } finally {
        setLoading(false)
      }
    }
    getCart()
  }, [])

  const handleCheckboxChange = (cartDetail) => {
    setSelectedProducts((prevSelected) => {
      const isAlreadySelected = prevSelected.some((product) => product.cart_detail_id === cartDetail.cart_detail_id)
      const updatedSelectedProducts = isAlreadySelected
        ? prevSelected.filter((product) => product.cart_detail_id !== cartDetail.cart_detail_id)
        : [
            ...prevSelected,
            {
              cart_detail_id: cartDetail.cart_detail_id,
              product_detail_id: cartDetail.product_detail_id,
              product_name: cartDetail.ProductDetail?.product?.product_name || "",
              price: cartDetail.ProductDetail?.product?.price || 0,
              quantity: cartDetail.quantity || 1,
              size: cartDetail.ProductDetail?.size?.size_name,
              color: cartDetail.ProductDetail?.color?.color_name,
              img_url: cartDetail.ProductDetail?.productImage?.img_url || "",
            },
          ]
      dispatch(setSelectedItems(updatedSelectedProducts))
      return updatedSelectedProducts
    })
  }

  const handleSelectAll = () => {
    const isAllSelected = cart.cartDetail.length > 0 && selectedProducts.length === cart.cartDetail.length
    const updatedSelectedProducts = isAllSelected
      ? []
      : cart.cartDetail.map((cartDetail) => ({
          cart_detail_id: cartDetail.cart_detail_id,
          product_detail_id: cartDetail.product_detail_id,
          product_name: cartDetail.ProductDetail?.product?.product_name || "",
          price: cartDetail.ProductDetail?.product?.price || 0,
          quantity: cartDetail.quantity || 1,
          size: cartDetail.ProductDetail?.size?.size_name || "",
          color: cartDetail.ProductDetail?.color?.color_name || "",
          img_url: cartDetail.ProductDetail?.productImage?.img_url || "",
        }))
    setSelectedProducts(updatedSelectedProducts)
    dispatch(setSelectedItems(updatedSelectedProducts))
  }

  const handleQuantityChange = async (product_detail_id, action) => {
    // Lấy item trong cart để kiểm tra tồn kho
    const cartItem = cart.cartDetail.find(
      (item) => item.ProductDetail.product_detail_id === product_detail_id
    )
    const stock = cartItem?.ProductDetail?.quantity || 0
    const currentQuantity = cartItem?.quantity || 1

    if (action === "increase") {
      if (currentQuantity >= stock) {
        toast.error(`Chỉ còn ${stock} sản phẩm trong kho`)
        return
      }
    }
    if (action === "decrease") {
      if (currentQuantity <= 1) {
        return
      }
    }

    try {
      const endpoint = action === "increase" ? "increase" : "decrease"
      await axios.put(`${API_URL}/cart/${endpoint}`, { product_detail_id }, { withCredentials: true })
      setCart((prevCart) => ({
        ...prevCart,
        cartDetail: prevCart.cartDetail.map((item) =>
          item.ProductDetail.product_detail_id === product_detail_id
            ? {
                ...item,
                quantity: action === "increase" ? item.quantity + 1 : Math.max(1, item.quantity - 1),
              }
            : item,
        ),
      }))
      setSelectedProducts((prev) =>
        prev.map((product) =>
          product.product_detail_id === product_detail_id
            ? {
                ...product,
                quantity: action === "increase" ? product.quantity + 1 : Math.max(1, product.quantity - 1),
              }
            : product,
        ),
      )
      // toast.success("Đã cập nhật số lượng!")
    } catch (error) {
      toast.error("Lỗi cập nhật số lượng!")
    }
  }

  const handleRemove = async (product_detail_id) => {
    try {
      await axios.delete(`${API_URL}/cart/${product_detail_id}`, {
        data: { product_detail_id },
        withCredentials: true,
      })
      setCart((prevCart) => ({
        ...prevCart,
        cartDetail: prevCart.cartDetail.filter((item) => item.ProductDetail.product_detail_id !== product_detail_id),
      }))
      setSelectedProducts((prev) => prev.filter((product) => product.product_detail_id !== product_detail_id))
      // toast.success("Đã xóa sản phẩm khỏi giỏ hàng!")
    } catch (error) {
      // toast.error("Lỗi khi xóa sản phẩm!")
    }
  }

  const totalPrice = selectedProducts.reduce((sum, item) => sum + item.price * item.quantity, 0)

  if (loading) {
    return <CartLoading />
  }

  if (cart.cartDetail.length === 0) {
    return <EmptyCart onContinueShopping={() => navigate("/")} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors duration-300"
            >
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>Tiếp tục mua sắm</span>
            </button>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-3 mb-6 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full shadow-lg">
              <FontAwesomeIcon icon={faShoppingCart} className="text-blue-500 text-xl" />
              <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
                {cart.cartDetail.length} sản phẩm trong giỏ
              </span>
              <FontAwesomeIcon icon={faShoppingCart} className="text-purple-500 text-xl" />
            </div>

            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Giỏ Hàng Của Bạn
              </span>
            </h1>

            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
              Xem lại các sản phẩm bạn đã chọn và tiến hành thanh toán
            </p>

            <div className="flex items-center justify-center gap-2">
              <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" />
              <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
              <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
            </div>
          </div>
        </div>

        {/* Select All */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  onChange={handleSelectAll}
                  checked={cart.cartDetail.length > 0 && selectedProducts.length === cart.cartDetail.length}
                  className="sr-only"
                />
                <div
                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300 ${
                    cart.cartDetail.length > 0 && selectedProducts.length === cart.cartDetail.length
                      ? "bg-gradient-to-r from-blue-500 to-purple-500 border-blue-500"
                      : "border-gray-300 hover:border-blue-400"
                  }`}
                >
                  {cart.cartDetail.length > 0 && selectedProducts.length === cart.cartDetail.length && (
                    <FontAwesomeIcon icon={faCheckCircle} className="text-white text-sm" />
                  )}
                </div>
              </div>
              <span className="font-semibold text-gray-800">
                Chọn tất cả ({selectedProducts.length}/{cart.cartDetail.length})
              </span>
            </label>

            <div className="text-sm text-gray-600">
              Tổng: <span className="font-bold text-blue-600">{totalPrice.toLocaleString("vi-VN")}đ</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="lg:w-2/3">
            <div className="space-y-6">
              {cart.cartDetail.map((item, index) => (
                <div
                  key={item.cart_detail_id}
                  className="transform transition-all duration-500"
                  style={{
                    animationDelay: `${index * 100}ms`,
                    animation: "fadeInUp 0.6s ease-out forwards",
                  }}
                >
                  <CartItem
                    item={item}
                    isSelected={selectedProducts.some((product) => product.cart_detail_id === item.cart_detail_id)}
                    onSelect={handleCheckboxChange}
                    onQuantityChange={handleQuantityChange}
                    onRemove={handleRemove}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:w-1/3">
            <OrderSummary
              selectedProducts={selectedProducts}
              totalPrice={totalPrice}
              onCheckout={() => navigate("/checkout")}
            />
          </div>
        </div>
      </div>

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

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}

export default Cart