"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"
import { toast } from "react-toastify"
import { Link } from "react-router-dom"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faHeart,
  faHeartBroken,
  faShoppingBag,
  faArrowLeft,
  faTrash,
  faEye,
  faShare,
  faShoppingCart,
  faStar,
  faSpinner,
  faExclamationTriangle,
} from "@fortawesome/free-solid-svg-icons"

// Enhanced Loading Component
const EnhancedLoading = () => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="relative">
      <div className="w-20 h-20 border-4 border-pink-200 rounded-full animate-spin border-t-pink-600"></div>
      <div
        className="absolute inset-2 w-12 h-12 border-4 border-purple-200 rounded-full animate-spin border-t-purple-600"
        style={{ animationDirection: "reverse", animationDuration: "1s" }}
      ></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <FontAwesomeIcon icon={faHeart} className="text-2xl text-pink-500 animate-pulse" />
      </div>
    </div>
    <div className="mt-6 text-center">
      <h3 className="text-xl font-bold text-gray-700 mb-2">Đang tải danh sách yêu thích...</h3>
      <p className="text-gray-500">Vui lòng chờ trong giây lát</p>
    </div>
    <div className="flex gap-1 mt-4">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-3 h-3 bg-gradient-to-r from-pink-500 to-red-500 rounded-full animate-bounce"
          style={{ animationDelay: `${i * 0.2}s` }}
        ></div>
      ))}
    </div>
  </div>
)

// Enhanced Product Card Component with Fixed Layout - No Description
const EnhancedProductCard = ({ favorite, onRemove, isRemoving }) => {
  const [isHovered, setIsHovered] = useState(false)
  const product = favorite.product
  const primaryImage = product?.detail?.find((item) => item.is_primary)?.productImage?.img_url
  const imageUrl = primaryImage ? `${API_URL}/img/${primaryImage}` : "/placeholder.svg"

  const discountPercentage =
    product.price_promotion > 0 && product.price > product.price_promotion
      ? Math.round(100 - (product.price_promotion / product.price) * 100)
      : 0

  return (
    <div
      className={`group relative bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:border-pink-200 w-full ${
        isRemoving ? "opacity-50 scale-95 pointer-events-none" : ""
      }`}
      style={{ height: "480px" }} // Giảm height từ 560px xuống 480px
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Discount Badge */}
      {discountPercentage > 0 && (
        <div className="absolute top-3 left-3 z-20 bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-pulse">
          -{discountPercentage}%
        </div>
      )}

      {/* Favorite Badge */}
      <div className="absolute top-3 right-3 z-20 bg-gradient-to-r from-pink-500 to-red-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg">
        <FontAwesomeIcon icon={faHeart} className="mr-1" />
        YÊU THÍCH
      </div>

      {/* Product Image Container - Fixed Height */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100" style={{ height: "280px" }}>
        <Link to={`/product/${product.product_id}`} className="block h-full">
          <div className="h-full flex items-center justify-center p-4">
            <img
              src={imageUrl || "/placeholder.svg"}
              alt={product.product_name}
              className="w-full h-full object-cover rounded-xl shadow-md transition-transform duration-700 group-hover:scale-110"
              onError={(e) => {
                e.target.src = "/placeholder.svg?height=280&width=240"
              }}
            />
          </div>
        </Link>

        {/* Overlay Actions */}
        <div
          className={`absolute inset-0 bg-black/40 flex items-center justify-center gap-3 transition-all duration-300 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <Link
            to={`/product/${product.product_id}`}
            className="bg-white text-gray-900 hover:bg-gray-100 p-2.5 rounded-full shadow-lg transform hover:scale-110 transition-all duration-300"
            title="Xem chi tiết"
          >
            <FontAwesomeIcon icon={faEye} className="text-base" />
          </Link>
          <button
            onClick={onRemove}
            disabled={isRemoving}
            className="bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-full shadow-lg transform hover:scale-110 transition-all duration-300 disabled:opacity-50"
            title="Xóa khỏi yêu thích"
          >
            {isRemoving ? (
              <FontAwesomeIcon icon={faSpinner} className="text-base animate-spin" />
            ) : (
              <FontAwesomeIcon icon={faTrash} className="text-base" />
            )}
          </button>
        </div>
      </div>

      {/* Product Info - Simplified Layout without Description */}
      <div className="p-4 flex flex-col" style={{ height: "200px" }}>
        {/* Product Name - Fixed Height */}
        <Link to={`/product/${product.product_id}`}>
          <h2
            className="font-bold text-base text-gray-900 mb-4 group-hover:text-pink-600 transition-colors duration-300 leading-tight overflow-hidden"
            style={{
              height: "48px",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              lineHeight: "1.5rem",
            }}
            title={product.product_name}
          >
            {product.product_name}
          </h2>
        </Link>

        {/* Price - Fixed Height */}
        <div className="flex items-center gap-2 mb-6" style={{ height: "40px" }}>
          {product.price_promotion > 0 ? (
            <>
              <span className="text-xl font-bold text-red-500">{product.price_promotion.toLocaleString("vi-VN")}đ</span>
              <span className="text-base text-gray-400 line-through">{product.price.toLocaleString("vi-VN")}đ</span>
            </>
          ) : (
            <span className="text-xl font-bold text-gray-900">{product.price.toLocaleString("vi-VN")}đ</span>
          )}
        </div>

        {/* Action Buttons - Fixed at Bottom */}
        <div className="mt-auto">
          <div className="flex gap-3">
            <Link
              to={`/product/${product.product_id}`}
              className="flex-1 bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-700 hover:to-red-700 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-center text-sm"
              style={{ height: "48px", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              Xem chi tiết
            </Link>
            <button
              onClick={onRemove}
              disabled={isRemoving}
              className="px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ height: "48px", width: "48px", display: "flex", alignItems: "center", justifyContent: "center" }}
              title="Xóa khỏi yêu thích"
            >
              {isRemoving ? (
                <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
              ) : (
                <FontAwesomeIcon icon={faTrash} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [removingItems, setRemovingItems] = useState(new Set())
  const [showClearAllModal, setShowClearAllModal] = useState(false)

  useEffect(() => {
    const fetchFavorites = async () => {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) {
        toast.error("Bạn cần phải đăng nhập để xem danh sách yêu thích!", { autoClose: 3000 })
        setLoading(false)
        return
      }

      try {
        const payload = JSON.parse(atob(token.split(".")[1]))
        const userId = payload.id

        if (!userId) {
          toast.error("Không tìm thấy thông tin người dùng!", { autoClose: 3000 })
          setLoading(false)
          return
        }

        const response = await axios.get(`${API_URL}/favorite`, {
          params: { user_id: userId },
          timeout: 10000,
        })

        if (response.data && response.data.map) {
          setFavorites(response.data)
        } else {
          toast.error("Dữ liệu yêu thích không hợp lệ.", { autoClose: 3000 })
        }
      } catch (error) {
        console.error("Error fetching favorites:", error)
        if (error.code === "ECONNABORTED") {
          toast.error("Kết nối quá chậm, vui lòng thử lại!", { autoClose: 3000 })
        } else {
          toast.error("Có lỗi khi tải danh sách yêu thích", { autoClose: 3000 })
        }
      } finally {
        setLoading(false)
      }
    }

    fetchFavorites()
  }, [])

  const handleRemoveFavorite = async (productId) => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]

    if (!token) {
      toast.error("Bạn cần phải đăng nhập để xóa sản phẩm yêu thích!", { autoClose: 3000 })
      return
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]))
      const userId = payload.id

      if (!userId) {
        toast.error("Không tìm thấy thông tin người dùng!", { autoClose: 3000 })
        return
      }

      // Add to removing set
      setRemovingItems((prev) => new Set([...prev, productId]))

      await axios.delete(`${API_URL}/favorite/${productId}`, {
        data: { user_id: userId, product_id: productId },
        timeout: 5000,
      })

      // toast.success("Đã xóa sản phẩm khỏi danh sách yêu thích", { autoClose: 2000 })
      setFavorites(favorites.filter((item) => item.product.product_id !== productId))
    } catch (error) {
      console.error("Error removing favorite:", error)
      toast.error("Có lỗi khi xóa sản phẩm yêu thích", { autoClose: 3000 })
    } finally {
      // Remove from removing set
      setRemovingItems((prev) => {
        const newSet = new Set(prev)
        newSet.delete(productId)
        return newSet
      })
    }
  }

  const handleClearAll = async () => {
    setShowClearAllModal(true)
  }

  const confirmClearAll = async () => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]

    if (!token) return

    try {
      const payload = JSON.parse(atob(token.split(".")[1]))
      const userId = payload.id

      await Promise.all(
        favorites.map((favorite) =>
          axios.delete(`${API_URL}/favorite/${favorite.product.product_id}`, {
            data: { user_id: userId, product_id: favorite.product.product_id },
          }),
        ),
      )

      setFavorites([])
      setShowClearAllModal(false)
      toast.success("Đã xóa tất cả sản phẩm yêu thích", { autoClose: 2000 })
    } catch (error) {
      toast.error("Có lỗi khi xóa danh sách yêu thích", { autoClose: 3000 })
    }
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "Danh sách yêu thích của tôi",
        text: `Tôi có ${favorites.length} sản phẩm trong danh sách yêu thích!`,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success("Đã copy link danh sách yêu thích!")
    }
  }

  // Calculate stats
  const totalValue = favorites.reduce((sum, fav) => {
    const price = fav.product.price_promotion > 0 ? fav.product.price_promotion : fav.product.price
    return sum + price
  }, 0)

  const discountedItems = favorites.filter((fav) => fav.product.price_promotion > 0).length
  const totalSavings = favorites.reduce((sum, fav) => {
    if (fav.product.price_promotion > 0) {
      return sum + (fav.product.price - fav.product.price_promotion)
    }
    return sum
  }, 0)

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-12">
            <div className="h-8 bg-gray-200 rounded-lg w-64 mb-4 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded-lg w-96 animate-pulse"></div>
          </div>
          <EnhancedLoading />
        </div>
      </div>
    )
  }

  // Empty State
  if (favorites.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Link
                to="/"
                className="flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-colors duration-300"
              >
                <FontAwesomeIcon icon={faArrowLeft} />
                <span>Quay lại trang chủ</span>
              </Link>
            </div>

            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent mb-4">
                Danh Sách Yêu Thích
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Lưu trữ những sản phẩm bạn yêu thích để mua sắm sau
              </p>
            </div>
          </div>

          {/* Empty State */}
          <div className="text-center py-20">
            <div className="relative mb-8">
              <div className="w-32 h-32 mx-auto bg-gradient-to-br from-pink-100 to-red-100 rounded-full flex items-center justify-center shadow-lg">
                <FontAwesomeIcon icon={faHeartBroken} className="text-5xl text-pink-400" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center animate-bounce">
                <span className="text-white text-xs">0</span>
              </div>
            </div>

            <h2 className="text-3xl font-bold text-gray-800 mb-4">Chưa có sản phẩm yêu thích</h2>
            <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
              Hãy khám phá và thêm những sản phẩm bạn yêu thích vào danh sách này!
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/products"
                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-700 hover:to-red-700 text-white font-bold rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
              >
                <FontAwesomeIcon icon={faShoppingBag} />
                <span>Khám phá sản phẩm</span>
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-3 px-8 py-4 border-2 border-gray-300 text-gray-700 hover:border-pink-500 hover:text-pink-600 font-bold rounded-full transition-all duration-300 transform hover:scale-105"
              >
                <FontAwesomeIcon icon={faArrowLeft} />
                <span>Về trang chủ</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Clear All Confirmation Modal
  const ClearAllModal = () => {
    if (!showClearAllModal) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-pink-600 p-6 text-white rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FontAwesomeIcon icon={faTrash} className="text-xl" />
                <h2 className="text-xl font-bold">Xóa tất cả yêu thích</h2>
              </div>
              <button
                onClick={() => setShowClearAllModal(false)}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FontAwesomeIcon icon={faHeartBroken} className="text-3xl text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Bạn có chắc chắn muốn xóa tất cả?</h3>
              <p className="text-gray-600">
                Bạn sắp xóa <span className="font-semibold text-red-600">{favorites.length} sản phẩm</span> khỏi danh
                sách yêu thích. Hành động này không thể hoàn tác.
              </p>
            </div>

            {/* Stats */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center">
                  <p className="text-gray-500">Số sản phẩm</p>
                  <p className="font-semibold text-lg">{favorites.length}</p>
                </div>
                <div className="text-center">
                  <p className="text-gray-500">Tổng giá trị</p>
                  <p className="font-semibold text-lg">{totalValue.toLocaleString("vi-VN")}đ</p>
                </div>
              </div>
            </div>

            {/* Warning */}
            <div className="border-l-4 border-red-400 bg-red-50 p-4 mb-6">
              <div className="flex">
                <FontAwesomeIcon icon={faExclamationTriangle} className="text-red-400 mt-0.5" />
                <div className="ml-3">
                  <p className="text-sm text-red-700">
                    Sau khi xóa, bạn sẽ phải thêm lại từng sản phẩm vào danh sách yêu thích.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearAllModal(false)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                onClick={confirmClearAll}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white rounded-xl font-medium transition-all duration-300 transform hover:scale-105"
              >
                Xóa tất cả
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Main Content
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-6">
            <Link
              to="/"
              className="flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-colors duration-300"
            >
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>Quay lại trang chủ</span>
            </Link>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-3 mb-6 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full shadow-lg">
              <FontAwesomeIcon icon={faHeart} className="text-pink-500 text-xl" />
              <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
                {favorites.length} sản phẩm yêu thích
              </span>
              <FontAwesomeIcon icon={faHeart} className="text-red-500 text-xl" />
            </div>

            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-pink-600 via-red-600 to-purple-600 bg-clip-text text-transparent">
                Danh Sách Yêu Thích
              </span>
            </h1>

            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
              Những sản phẩm bạn đã lưu lại để mua sắm sau. Đừng để chúng chờ đợi quá lâu nhé!
            </p>

            <div className="flex items-center justify-center gap-2">
              <div className="w-16 h-1 bg-gradient-to-r from-pink-500 to-red-500 rounded-full" />
              <div className="w-3 h-3 bg-gradient-to-r from-red-500 to-purple-500 rounded-full" />
              <div className="w-16 h-1 bg-gradient-to-r from-red-500 to-purple-500 rounded-full" />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {[
            {
              icon: faHeart,
              number: favorites.length,
              label: "Sản phẩm yêu thích",
              color: "from-pink-500 to-red-500",
            },
            {
              icon: faShoppingBag,
              number: `${totalValue.toLocaleString("vi-VN")}đ`,
              label: "Tổng giá trị",
              color: "from-blue-500 to-purple-500",
            },
            {
              icon: faStar,
              number: discountedItems,
              label: "Đang giảm giá",
              color: "from-yellow-500 to-orange-500",
            },
            {
              icon: faShoppingCart,
              number: `${totalSavings.toLocaleString("vi-VN")}đ`,
              label: "Tiết kiệm được",
              color: "from-green-500 to-emerald-500",
            },
          ].map((stat, index) => (
            <div
              key={index}
              className="relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5`} />
              <div className="relative p-6 text-center">
                <div
                  className={`w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-r ${stat.color} flex items-center justify-center shadow-lg`}
                >
                  <FontAwesomeIcon icon={stat.icon} className="text-white text-lg" />
                </div>
                <div className="text-2xl font-bold text-gray-800 mb-1">{stat.number}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-12">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Thao tác nhanh</h3>
            <p className="text-gray-600">Quản lý danh sách yêu thích của bạn</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link
              to="/products"
              className="group flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 rounded-2xl transition-all duration-300 transform hover:scale-105"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                <FontAwesomeIcon icon={faShoppingBag} className="text-white" />
              </div>
              <span className="font-semibold text-gray-800">Tiếp tục mua sắm</span>
            </Link>

            <button
              onClick={handleShare}
              className="group flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-pink-50 to-red-50 hover:from-pink-100 hover:to-red-100 rounded-2xl transition-all duration-300 transform hover:scale-105"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                <FontAwesomeIcon icon={faShare} className="text-white" />
              </div>
              <span className="font-semibold text-gray-800">Chia sẻ danh sách</span>
            </button>

            <button
              onClick={handleClearAll}
              disabled={favorites.length === 0}
              className="group flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-red-50 to-pink-50 hover:from-red-100 hover:to-pink-100 rounded-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                <FontAwesomeIcon icon={faTrash} className="text-white" />
              </div>
              <span className="font-semibold text-gray-800">Xóa tất cả</span>
            </button>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 auto-rows-fr">
          {favorites.map((favorite, index) => (
            <div
              key={favorite.product.product_id}
              className="flex transform transition-all duration-500"
              style={{
                animationDelay: `${index * 100}ms`,
                animation: "fadeInUp 0.6s ease-out forwards",
              }}
            >
              <EnhancedProductCard
                favorite={favorite}
                onRemove={() => handleRemoveFavorite(favorite.product.product_id)}
                isRemoving={removingItems.has(favorite.product.product_id)}
              />
            </div>
          ))}
        </div>

        {/* Bottom Actions */}
        <div className="mt-16 text-center">
          <div className="inline-flex flex-col sm:flex-row gap-4">
            <Link
              to="/products"
              className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-700 hover:to-red-700 text-white font-bold rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
            >
              <FontAwesomeIcon icon={faShoppingBag} />
              <span>Tiếp tục mua sắm</span>
              <FontAwesomeIcon
                icon={faArrowLeft}
                className="group-hover:translate-x-1 transition-transform duration-300 rotate-180"
              />
            </Link>
          </div>
        </div>
      </div>

      {/* Clear All Modal */}
      <ClearAllModal />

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

export default FavoritesPage
// import React, { useState, useEffect, useRef } from "react"
