"use client"

import { Link } from "react-router-dom"
import { useState, useEffect } from "react"

const NotFound = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-pink-400/20 to-yellow-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-green-400/10 to-blue-400/10 rounded-full blur-3xl animate-spin-slow"></div>
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-30 animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
            }}
          ></div>
        ))}
      </div>

      {/* Mouse Follower */}
      <div
        className="fixed w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full pointer-events-none opacity-20 blur-sm transition-all duration-100 ease-out z-10"
        style={{
          left: mousePosition.x - 12,
          top: mousePosition.y - 12,
        }}
      ></div>

      <div className="relative z-20 flex items-center justify-center min-h-screen px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            {/* Left Content */}
            <div className="flex-1 text-center lg:text-left">
              {/* 404 Number */}
              <div className="relative mb-8">
                <h1 className="text-8xl md:text-9xl lg:text-[12rem] font-black bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent leading-none select-none">
                  404
                </h1>
                <div className="absolute inset-0 text-8xl md:text-9xl lg:text-[12rem] font-black text-gray-200 -z-10 transform translate-x-2 translate-y-2">
                  404
                </div>
              </div>

              {/* Error Message */}
              <div className="mb-8 space-y-4">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">Oops! Trang không tồn tại</h2>
                <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl">
                  Có vẻ như bạn đã đi lạc vào vùng đất chưa được khám phá. Trang bạn đang tìm kiếm có thể đã được di
                  chuyển, xóa hoặc không bao giờ tồn tại.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8">
                <Link
                  to="/"
                  className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 overflow-hidden"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <svg
                      className="w-5 h-5 transition-transform group-hover:-translate-x-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 19l-7-7m0 0l7-7m-7 7h18"
                      />
                    </svg>
                    Về trang chủ
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Link>

                <button
                  onClick={() => window.history.back()}
                  className="px-8 py-4 border-2 border-gray-300 hover:border-blue-500 text-gray-700 hover:text-blue-600 font-semibold rounded-full transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                >
                  Quay lại
                </button>
              </div>

              {/* Quick Links */}
              <div className="space-y-4">
                <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">
                  Hoặc thử những liên kết này:
                </p>
                <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
                  {[
                    { name: "Sản phẩm", path: "/products" },
                    { name: "Giỏ hàng", path: "/cart" },
                    { name: "Liên hệ", path: "/contact" },
                    { name: "Hỗ trợ", path: "/support" },
                  ].map((link) => (
                    <Link
                      key={link.name}
                      to={link.path}
                      className="px-4 py-2 text-sm text-gray-600 hover:text-blue-600 bg-white/80 hover:bg-white border border-gray-200 hover:border-blue-300 rounded-full transition-all duration-300 hover:shadow-md backdrop-blur-sm"
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Illustration */}
            <div className="flex-1 max-w-lg">
              <div className="relative">
                {/* Main Illustration Container */}
                <div className="relative bg-gradient-to-br from-white/80 to-white/40 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/50">
                  {/* Floating Elements Around Illustration */}
                  <div className="absolute -top-4 -left-4 w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full animate-bounce delay-100"></div>
                  <div className="absolute -top-2 -right-6 w-6 h-6 bg-gradient-to-r from-green-400 to-blue-400 rounded-full animate-bounce delay-300"></div>
                  <div className="absolute -bottom-4 -right-2 w-10 h-10 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full animate-bounce delay-500"></div>
                  <div className="absolute -bottom-2 -left-6 w-4 h-4 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full animate-bounce delay-700"></div>

                  {/* Astronaut/Robot Illustration */}
                  <div className="text-center space-y-6">
                    <div className="relative mx-auto w-48 h-48 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                      <div className="text-6xl animate-float">🚀</div>
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full animate-pulse"></div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-gray-800">Đang khám phá vũ trụ...</h3>
                      <p className="text-gray-600">Có vẻ như chúng ta đã đi quá xa!</p>
                    </div>

                    {/* Decorative Stars */}
                    <div className="flex justify-center space-x-4 text-2xl">
                      <span className="animate-pulse delay-100">⭐</span>
                      <span className="animate-pulse delay-300">✨</span>
                      <span className="animate-pulse delay-500">🌟</span>
                      <span className="animate-pulse delay-700">💫</span>
                    </div>
                  </div>
                </div>

                {/* Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-3xl blur-xl -z-10 animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Bottom Decorative Element */}
          <div className="mt-16 text-center">
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-white/60 backdrop-blur-sm rounded-full border border-white/50 shadow-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600 font-medium">Hệ thống đang hoạt động bình thường</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }
      `}</style>
    </div>
  )
}

export default NotFound
