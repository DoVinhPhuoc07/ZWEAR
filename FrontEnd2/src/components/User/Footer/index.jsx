"use client"

import { useState } from "react"

const Footer = () => {
  const [email, setEmail] = useState("")
  const [isSubscribed, setIsSubscribed] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (email) {
      setIsSubscribed(true)
      setEmail("")
      setTimeout(() => setIsSubscribed(false), 3000)
    }
  }

  return (
    <>
      {/* Newsletter Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
          <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-white/5 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2"></div>
        </div>

        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Đăng Ký Nhận Tin</h2>
            <p className="text-white/90 text-lg mb-8">
              Nhận thông tin về sản phẩm mới, ưu đãi đặc biệt và xu hướng thời trang mới nhất
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <div className="flex-1 relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập email của bạn..."
                  className="w-full px-6 py-4 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent transition-all duration-300"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-8 py-4 bg-white text-purple-600 font-semibold rounded-full hover:bg-white/90 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                {isSubscribed ? "✓ Đã Đăng Ký!" : "Đăng Ký"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <footer className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
          <div className="absolute top-20 left-20 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl"></div>
          <div className="absolute bottom-20 right-20 w-40 h-40 bg-purple-500/5 rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 py-16 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <div className="mb-6">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
                  Zwear
                </h1>
                <p className="text-gray-300 leading-relaxed mb-6">
                  Thế giới thời trang dành cho bạn. Chúng tôi cam kết mang đến những sản phẩm chất lượng, phong cách, và
                  dịch vụ tốt nhất.
                </p>
              </div>

              {/* App Download */}
              <div className="space-y-3 mb-8">
                <p className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Tải Ứng Dụng</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href="#"
                    className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 hover:bg-white/20 transition-all duration-300 group"
                  >
                    <div className="text-2xl">📱</div>
                    <div>
                      <div className="text-xs text-gray-400">Tải trên</div>
                      <div className="text-sm font-semibold">Google Play</div>
                    </div>
                  </a>
                  <a
                    href="#"
                    className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 hover:bg-white/20 transition-all duration-300 group"
                  >
                    <div className="text-2xl">🍎</div>
                    <div>
                      <div className="text-xs text-gray-400">Tải trên</div>
                      <div className="text-sm font-semibold">App Store</div>
                    </div>
                  </a>
                </div>
              </div>

              {/* Social Media */}
              <div>
                <p className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">
                  Kết Nối Với Chúng Tôi
                </p>
                <div className="flex space-x-4">
                  {[
                    { icon: "📘", name: "Facebook", color: "hover:text-blue-400" },
                    { icon: "📷", name: "Instagram", color: "hover:text-pink-400" },
                    { icon: "🐦", name: "Twitter", color: "hover:text-blue-300" },
                    { icon: "💼", name: "LinkedIn", color: "hover:text-blue-500" },
                    { icon: "📺", name: "YouTube", color: "hover:text-red-400" },
                  ].map((social, index) => (
                    <a
                      key={index}
                      href="#"
                      className={`w-12 h-12 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full flex items-center justify-center text-xl ${social.color} hover:bg-white/20 hover:scale-110 transition-all duration-300`}
                      title={social.name}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* About Us */}
            <div>
              <h3 className="text-xl font-bold mb-6 text-white flex items-center">
                <span className="w-1 h-6 bg-gradient-to-b from-blue-400 to-purple-400 rounded-full mr-3"></span>
                Về Chúng Tôi
              </h3>
              <ul className="space-y-3">
                {[
                  "Cơ hội nghề nghiệp",
                  "Hệ thống cửa hàng",
                  "Chính sách của chúng tôi",
                  "Điều khoản & Điều kiện",
                  "Chính sách bảo mật",
                ].map((item, index) => (
                  <li key={index}>
                    <a
                      href="#"
                      className="text-gray-300 hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center group"
                    >
                      <span className="w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full mr-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Support */}
            <div>
              <h3 className="text-xl font-bold mb-6 text-white flex items-center">
                <span className="w-1 h-6 bg-gradient-to-b from-purple-400 to-pink-400 rounded-full mr-3"></span>
                Hỗ Trợ Khách Hàng
              </h3>
              <ul className="space-y-3">
                {[
                  "Trung tâm trợ giúp",
                  "Hướng dẫn mua hàng",
                  "Theo dõi đơn hàng",
                  "Mua hàng doanh nghiệp",
                  "Chính sách đổi trả",
                ].map((item, index) => (
                  <li key={index}>
                    <a
                      href="#"
                      className="text-gray-300 hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center group"
                    >
                      <span className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mr-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="text-xl font-bold mb-6 text-white flex items-center">
                <span className="w-1 h-6 bg-gradient-to-b from-pink-400 to-red-400 rounded-full mr-3"></span>
                Liên Hệ
              </h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3 group">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    📍
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Địa chỉ</p>
                    <p className="text-white">123 Quang Trung, P.10, Q. Gò Vấp, TP Hồ Chí Minh</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 group">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    ✉️
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Email</p>
                    <a
                      href="mailto:zwear.support@gmail.com"
                      className="text-white hover:text-purple-400 transition-colors duration-300"
                    >
                      zwear.support@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-3 group">
                  <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-red-500 rounded-lg flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    📞
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Điện thoại</p>
                    <a
                      href="tel:+02873031234"
                      className="text-white hover:text-pink-400 transition-colors duration-300"
                    >
                      +028 7303 1234
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-3 group">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    🕒
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Giờ làm việc</p>
                    <p className="text-white">8:00 - 22:00 (Thứ 2 - Chủ nhật)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="border-t border-white/10 mt-16 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-center md:text-left">
                <p className="text-gray-400">
                  © 2024 <span className="text-white font-semibold">Zwear</span>. Tất cả quyền được bảo lưu.
                </p>
                <p className="text-sm text-gray-500 mt-1"></p>
              </div>

              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2 text-gray-400">
                  <span className="text-green-400">🔒</span>
                  <span className="text-sm">Thanh toán an toàn</span>
                </div>
                <div className="flex space-x-2">
                  {["💳", "🏦", "📱", "💰"].map((icon, index) => (
                    <div
                      key={index}
                      className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-sm hover:bg-white/20 transition-colors duration-300"
                    >
                      {icon}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll to Top Button */}
        {/* <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 z-50 flex items-center justify-center text-xl"
          title="Lên đầu trang"
        >
          ⬆️
        </button> */}
      </footer>
    </>
  )
}

export default Footer
