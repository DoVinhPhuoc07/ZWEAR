"use client"

import { useEffect, useState } from "react"
import { useSearchParams, Link } from "react-router-dom"
import axios from "axios"

export default function ConfirmAccount() {
  const [searchParams] = useSearchParams()
  const [message, setMessage] = useState("Đang xác nhận tài khoản...")
  const [status, setStatus] = useState("loading") // loading, success, error
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const email = searchParams.get("email")
    const token = searchParams.get("token")

    if (email && token) {
      axios
        .get(`http://localhost:8000/auth/confirm-account?email=${email}&token=${token}`)
        .then((res) => {
          setMessage(res.data.message || "Tài khoản đã được xác nhận thành công!")
          setStatus("success")
        })
        .catch((err) => {
          console.error("Lỗi xác nhận:", err)
          setMessage(err.response?.data?.message || "Xác nhận thất bại, vui lòng thử lại.")
          setStatus("error")
        })
        .finally(() => {
          setIsLoading(false)
        })
    } else {
      setMessage("Liên kết xác nhận không hợp lệ.")
      setStatus("error")
      setIsLoading(false)
    }
  }, [searchParams])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-pink-400/10 to-yellow-400/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
          {/* Header */}
          <div
            className={`p-8 text-center ${
              status === "success"
                ? "bg-gradient-to-r from-green-600 to-emerald-600"
                : status === "error"
                  ? "bg-gradient-to-r from-red-600 to-pink-600"
                  : "bg-gradient-to-r from-blue-600 to-purple-600"
            } text-white`}
          >
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              {isLoading ? (
                <div className="w-8 h-8 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : status === "success" ? (
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>
            <h1 className="text-2xl font-bold mb-2">
              {isLoading ? "Đang xử lý..." : status === "success" ? "Thành công!" : "Có lỗi xảy ra"}
            </h1>
            <p className="text-white/90 text-sm">{isLoading ? "Vui lòng chờ trong giây lát" : "Xác nhận tài khoản"}</p>
          </div>

          {/* Content */}
          <div className="p-8">
            <div className="text-center mb-8">
              <div
                className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium mb-4 ${
                  status === "success"
                    ? "bg-green-100 text-green-800"
                    : status === "error"
                      ? "bg-red-100 text-red-800"
                      : "bg-blue-100 text-blue-800"
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full mr-2 ${
                    status === "success" ? "bg-green-500" : status === "error" ? "bg-red-500" : "bg-blue-500"
                  } ${isLoading ? "animate-pulse" : ""}`}
                ></div>
                {status === "success" ? "Xác nhận thành công" : status === "error" ? "Xác nhận thất bại" : "Đang xử lý"}
              </div>

              <p className="text-gray-700 text-lg leading-relaxed">{message}</p>
            </div>

            {/* Additional Info */}
            {!isLoading && (
              <div
                className={`border-l-4 p-4 rounded-r-lg mb-6 ${
                  status === "success" ? "border-green-400 bg-green-50" : "border-red-400 bg-red-50"
                }`}
              >
                <div className="flex">
                  <svg
                    className={`w-5 h-5 mt-0.5 ${status === "success" ? "text-green-400" : "text-red-400"}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d={
                        status === "success"
                          ? "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          : "M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      }
                    />
                  </svg>
                  <div className="ml-3">
                    <p className={`text-sm ${status === "success" ? "text-green-700" : "text-red-700"}`}>
                      {status === "success"
                        ? "Bạn có thể đăng nhập vào tài khoản của mình ngay bây giờ."
                        : "Vui lòng kiểm tra lại liên kết xác nhận hoặc liên hệ hỗ trợ."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              {status === "success" ? (
                <>
                  <Link
                    to="/login"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-center"
                  >
                    Đăng nhập ngay
                  </Link>
                  <Link
                    to="/"
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300 text-center"
                  >
                    Về trang chủ
                  </Link>
                </>
              ) : status === "error" ? (
                <>
                  <Link
                    to="/signup"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-center"
                  >
                    Đăng ký lại
                  </Link>
                  <Link
                    to="/"
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300 text-center"
                  >
                    Về trang chủ
                  </Link>
                </>
              ) : (
                <div className="flex-1 px-6 py-3 bg-gray-100 text-gray-400 font-semibold rounded-xl text-center cursor-not-allowed">
                  Đang xử lý...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-gray-500 text-sm">
            Cần hỗ trợ?{" "}
            <Link to="/contact" className="text-blue-600 hover:text-blue-800 font-medium">
              Liên hệ với chúng tôi
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
