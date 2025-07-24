"use client"

import { useState, useEffect } from "react"
import { useDispatch } from "react-redux"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"
import { clearSelectedItems } from "../../../../redux/slices/orderslice"
import {
  faCheckCircle,
  faShoppingBag,
  faHome,
  faReceipt,
  faHeart,
  faStar,
  faGift,
  faArrowRight,
} from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { Link } from "react-router-dom"

const SuccessPage = () => {
  const [showConfetti, setShowConfetti] = useState(true)
  const [animationStep, setAnimationStep] = useState(0)
  const dispatch = useDispatch()

  useEffect(() => {
    // Animation sequence
    const timer1 = setTimeout(() => setAnimationStep(1), 500)
    const timer2 = setTimeout(() => setAnimationStep(2), 1000)
    const timer3 = setTimeout(() => setAnimationStep(3), 1500)
    const timer4 = setTimeout(() => setShowConfetti(false), 3000)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
      clearTimeout(timer4)
    }
  }, [])

  // Xử lý Stripe: tạo đơn và xóa giỏ hàng trên DB khi thanh toán thành công
  useEffect(() => {
    const formData = JSON.parse(localStorage.getItem("checkoutFormData"))
    const selectedCityId = localStorage.getItem("selectedCityId")
    const cartItems = JSON.parse(localStorage.getItem("cartItems"))
    const totalPrice = Number(localStorage.getItem("totalPrice"))
    const discount = Number(localStorage.getItem("discount"))
    const shippingFee = Number(localStorage.getItem("shippingFee"))

    if (formData && cartItems && cartItems.length > 0) {
      const code = "F" + Math.floor(Math.random() * 1000000)
      const orderData = {
        total_price: totalPrice,
        code: code,
        payment_method: "stripe",
        shipping_address: formData.address,
        order_status: "Chờ xử lý", // Sửa lại cho đúng ENUM DB
        order_details: cartItems.map((item) => ({
          product_detail_id: item.product_detail_id,
          quantity: item.quantity,
          payment_date: new Date(),
          total_amount: item.price * item.quantity,
        })),
        city_id: Number(selectedCityId),
        discount,
        shipping_fee: shippingFee,
      }

      axios.post(`${API_URL}/orders`, orderData, { withCredentials: true })
        .then(() => {
          // XÓA GIỎ HÀNG TRÊN DB
          return Promise.all(
            cartItems.map((item) =>
              axios.delete(`${API_URL}/cart/${item.product_detail_id}`, { withCredentials: true }),
            ),
          )
        })
        .then(() => {
          dispatch(clearSelectedItems())
          // Xóa localStorage để tránh tạo lại đơn khi reload
          localStorage.removeItem("checkoutFormData")
          localStorage.removeItem("selectedCityId")
          localStorage.removeItem("cartItems")
          localStorage.removeItem("totalPrice")
          localStorage.removeItem("discount")
          localStorage.removeItem("shippingFee")
        })
        .catch((err) => {
          // Nếu lỗi, có thể chuyển hướng về trang lỗi hoặc thông báo
          console.error("Lỗi tạo đơn/xóa giỏ hàng sau Stripe:", err)
        })
    }
  }, [dispatch])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 relative overflow-hidden">
      {/* Confetti Animation */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: ["#3B82F6", "#8B5CF6", "#EC4899", "#10B981", "#F59E0B"][
                    Math.floor(Math.random() * 5)
                  ],
                }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="max-w-2xl w-full">
          {/* Main Success Card */}
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden transform transition-all duration-1000">
            {/* Header with Gradient */}
            <div className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 p-8 text-center relative">
              <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
              <div className="relative z-10">
                {/* Success Icon */}
                <div
                  className={`inline-flex items-center justify-center w-24 h-24 bg-white rounded-full shadow-lg mb-6 transform transition-all duration-1000 ${
                    animationStep >= 1 ? "scale-100 rotate-0" : "scale-0 rotate-180"
                  }`}
                >
                  <FontAwesomeIcon icon={faCheckCircle} className="text-5xl text-green-500" />
                </div>

                {/* Success Message */}
                <div
                  className={`transform transition-all duration-1000 delay-300 ${
                    animationStep >= 2 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                  }`}
                >
                  <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                    Đặt hàng thành công!
                  </h1>
                  <p className="text-xl text-green-100">
                    Cảm ơn bạn đã tin tưởng và mua sắm tại cửa hàng của chúng tôi
                  </p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-8">
              {/* Order Status */}
              <div
                className={`text-center mb-8 transform transition-all duration-1000 delay-500 ${
                  animationStep >= 3 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                }`}
              >
                <div className="inline-flex items-center gap-3 bg-green-50 text-green-700 px-6 py-3 rounded-full border border-green-200 mb-6">
                  <FontAwesomeIcon icon={faReceipt} className="text-lg" />
                  <span className="font-semibold">Đơn hàng đang được xử lý</span>
                </div>

                <p className="text-lg text-gray-600 mb-2">
                  Chúng tôi sẽ gửi email xác nhận và thông tin theo dõi đơn hàng đến bạn sớm nhất.
                </p>
                <p className="text-gray-500">
                  Thời gian giao hàng dự kiến: <span className="font-semibold text-blue-600">2-3 ngày làm việc</span>
                </p>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="text-center p-6 bg-blue-50 rounded-2xl border border-blue-100">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FontAwesomeIcon icon={faShoppingBag} className="text-white text-xl" />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">Đóng gói cẩn thận</h3>
                  <p className="text-sm text-gray-600">Sản phẩm được đóng gói an toàn và chuyên nghiệp</p>
                </div>

                <div className="text-center p-6 bg-purple-50 rounded-2xl border border-purple-100">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FontAwesomeIcon icon={faHeart} className="text-white text-xl" />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">Hỗ trợ 24/7</h3>
                  <p className="text-sm text-gray-600">Đội ngũ hỗ trợ luôn sẵn sàng giúp đỡ bạn</p>
                </div>

                <div className="text-center p-6 bg-yellow-50 rounded-2xl border border-yellow-100">
                  <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FontAwesomeIcon icon={faStar} className="text-white text-xl" />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">Chất lượng đảm bảo</h3>
                  <p className="text-sm text-gray-600">Cam kết chất lượng sản phẩm tốt nhất</p>
                </div>
              </div>

              {/* Special Offer */}
              <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-2xl p-6 mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                    <FontAwesomeIcon icon={faGift} className="text-white text-xl" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 mb-1">Ưu đãi đặc biệt cho lần mua tiếp theo!</h3>
                    <p className="text-sm text-gray-600">
                      Nhận mã giảm giá <span className="font-bold text-purple-600">15%</span> cho đơn hàng tiếp theo
                    </p>
                  </div>
                  <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 rounded-full font-bold">
                    ahihidongu
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/"
                  className="flex-1 inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  <FontAwesomeIcon icon={faHome} />
                  <span>Về trang chủ</span>
                </Link>

                <Link
                  to="/products"
                  className="flex-1 inline-flex items-center justify-center gap-3 px-8 py-4 border-2 border-gray-300 text-gray-700 hover:border-blue-500 hover:text-blue-600 font-bold rounded-xl transition-all duration-300 transform hover:scale-105"
                >
                  <FontAwesomeIcon icon={faShoppingBag} />
                  <span>Tiếp tục mua sắm</span>
                  <FontAwesomeIcon icon={faArrowRight} className="text-sm" />
                </Link>
              </div>

              {/* Footer Message */}
              <div className="text-center mt-8 pt-6 border-t border-gray-100">
                <p className="text-gray-500 mb-2">
                  <FontAwesomeIcon icon={faHeart} className="text-red-500 mr-2" />
                  Cảm ơn bạn đã lựa chọn chúng tôi!
                </p>
                <p className="text-sm text-gray-400">Chúc bạn có một ngày tuyệt vời! 🎉</p>
              </div>
            </div>
          </div>

          {/* Social Proof */}
          <div className="mt-8 text-center">
            <p className="text-gray-500 mb-4">Hơn 10,000+ khách hàng đã tin tưởng chúng tôi</p>
            <div className="flex justify-center gap-2">
              {[...Array(5)].map((_, i) => (
                <FontAwesomeIcon key={i} icon={faStar} className="text-yellow-400 text-xl" />
              ))}
              <span className="ml-2 text-gray-600 font-semibold">4.9/5 đánh giá</span>
            </div>
          </div>
        </div>
      </div>

      {/* Background Decorations */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-blue-200 rounded-full opacity-20 animate-pulse"></div>
      <div className="absolute top-1/3 right-10 w-16 h-16 bg-purple-200 rounded-full opacity-20 animate-pulse delay-1000"></div>
      <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-pink-200 rounded-full opacity-20 animate-pulse delay-2000"></div>
      <div className="absolute bottom-1/3 right-1/4 w-14 h-14 bg-green-200 rounded-full opacity-20 animate-pulse delay-500"></div>

      {/* Custom Styles */}
      <style>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}

export default SuccessPage
