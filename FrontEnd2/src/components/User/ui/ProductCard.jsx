"use client"

import axios from "axios"
import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faCartPlus, faHeart, faEye, faStar, faShoppingBag } from "@fortawesome/free-solid-svg-icons"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { API_URL } from "../../../../configs/varibles"

// Alternative compact version with even more consistent sizing
export default function ProductCard({ shopItems = {}, onRemoveFavorite, variant = "default" }) {
  const { product_id, product_name, price, price_promotion, detail = [] } = shopItems
  const imageUrl = `${API_URL}/img/${detail[0]?.productImage?.img_url || "default-image.jpg"}`
  const [isFavorite, setIsFavorite] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const checkFavoriteStatus = async () => {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) return
      const payload = JSON.parse(atob(token.split(".")[1]))
      const user_id = payload.id
      try {
        const response = await axios.get(`${API_URL}/favorite?user_id=${user_id}`)
        const isProductFavorite = response.data.some((favorite) => favorite.product.product_id === product_id)
        setIsFavorite(isProductFavorite)
      } catch (error) {
        console.error("Error checking favorite status:", error)
      }
    }

    checkFavoriteStatus()
  }, [navigate, product_id])

  const toggleFavorite = async () => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]

    if (!token) return

    const payload = JSON.parse(atob(token.split(".")[1]))
    const user_id = payload.id

    if (!user_id) {
      alert("Không tìm thấy thông tin người dùng!")
      return
    }

    try {
      if (isFavorite) {
        await axios.delete(`${API_URL}/favorite/${product_id}`, {
          data: { user_id, product_id },
        })
        setIsFavorite(false)
        toast.success("Đã xoá sản phẩm khỏi danh sách yêu thích", { autoClose: 500 })
        if (typeof onRemoveFavorite === "function") {
          onRemoveFavorite()
        }
      } else {
        await axios.post(`${API_URL}/favorite`, { user_id, product_id })
        setIsFavorite(true)
        toast.success("Đã thêm sản phẩm vào danh sách yêu thích", { autoClose: 500 })
      }
    } catch (error) {
      toast.error("Có lỗi khi thực hiện hành động yêu thích.", { autoClose: 500 })
      console.error("Error toggling favorite:", error.response?.data || error)
    }
  }

  const handleProductAction = async (action) => {
    const token = document.cookie.split(";").find((cookie) => cookie.trim().startsWith("token="))
    if (!token) {
      toast.error("Bạn cần phải đăng nhập trước khi thực hiện hành động.", { autoClose: 500 })
      navigate("/login")
      return
    }

    try {
      const productDetailResponse = await axios.get(`${API_URL}/product/${product_id}`, { withCredentials: true })
      const productDetail = productDetailResponse.data.detail[0]
      const product = productDetailResponse.data

      if (productDetail?.is_primary !== true) {
        toast.error("Sản phẩm này không phải là sản phẩm chính. Không thể thêm vào giỏ hàng.", { autoClose: 500 })
        return
      }

      const newItem = {
        product_detail_id: productDetail.product_detail_id,
        quantity: 1,
        size: productDetail.size.size_name,
        color: productDetail.color.color_name,
        img_url: productDetail.productImage.img_url,
        price: product.price,
        product_name: product.product_name,
      }

      const response = await axios.post(`${API_URL}/cart/add`, { newItem }, { withCredentials: true })

      if (response.status === 200) {
        if (action === "buyNow") {
          localStorage.setItem("selectedItems", JSON.stringify([newItem]))
          navigate("/checkout")
        } else {
          toast.success(`${product.product_name} đã thêm vào giỏ hàng`, { autoClose: 500 })
        }
      }
    } catch (error) {
      toast.error(`Lỗi khi thực hiện hành động: ${action}`, { autoClose: 500 })
      console.error(`Error during ${action}:`, error)
    }
  }

  const discountPercentage =
    price_promotion > 0 && price > price_promotion ? Math.round(100 - (price_promotion / price) * 100) : 0

  // Compact variant for grid layouts
  if (variant === "compact") {
    return (
      <div
        className="group relative bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 h-[420px] flex flex-col"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Badges */}
        <div className="absolute top-2 left-2 right-2 z-20 flex justify-between items-start">
          {discountPercentage > 0 && (
            <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-2 py-1 rounded-lg text-xs font-bold shadow-md">
              -{discountPercentage}%
            </div>
          )}
          <button
            className="bg-white/90 backdrop-blur-sm hover:bg-white p-2 rounded-lg shadow-md hover:scale-110 transition-all duration-300"
            onClick={toggleFavorite}
            title={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
          >
            <FontAwesomeIcon
              icon={faHeart}
              className={`text-sm transition-all duration-300 ${
                isFavorite ? "text-red-500" : "text-gray-400 hover:text-red-400"
              }`}
            />
          </button>
        </div>

        {/* Image */}
        <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 h-[240px] flex-shrink-0">
          <Link to={`/product/${product_id}`} className="block h-full">
            <img
              src={imageUrl || "/placeholder.svg"}
              alt={product_name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                e.target.src = "/placeholder.svg?height=240&width=200"
              }}
            />
          </Link>

          {/* Quick Actions */}
          <div
            className={`absolute inset-0 bg-black/30 flex items-center justify-center gap-2 transition-all duration-300 ${
              isHovered ? "opacity-100" : "opacity-0"
            }`}
          >
            <button
              className="bg-white text-gray-900 hover:bg-gray-100 p-2 rounded-lg shadow-md transform hover:scale-110 transition-all duration-300"
              onClick={() => navigate(`/product/${product_id}`)}
            >
              <FontAwesomeIcon icon={faEye} className="text-sm" />
            </button>
            <button
              className="bg-blue-600 text-white hover:bg-blue-700 p-2 rounded-lg shadow-md transform hover:scale-110 transition-all duration-300"
              onClick={() => handleProductAction("addToCart")}
            >
              <FontAwesomeIcon icon={faShoppingBag} className="text-sm" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-3 flex flex-col justify-between flex-grow">
          {/* Name */}
          <Link to={`/product/${product_id}`}>
            <h3
              className="font-semibold text-sm text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300 h-10 overflow-hidden leading-tight"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
              title={product_name}
            >
              {product_name}
            </h3>
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-2 h-4">
            {[...Array(5)].map((_, i) => (
              <FontAwesomeIcon
                key={i}
                icon={faStar}
                className={`text-xs ${i < 4 ? "text-yellow-400" : "text-gray-300"}`}
              />
            ))}
            <span className="text-xs text-gray-500 ml-1">(4.0)</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mb-3 h-6">
            {price_promotion > 0 ? (
              <>
                <span className="text-lg font-bold text-red-500">{price_promotion.toLocaleString("vi-VN")}đ</span>
                <span className="text-xs text-gray-400 line-through">{price.toLocaleString("vi-VN")}đ</span>
              </>
            ) : (
              <span className="text-lg font-bold text-gray-900">{price.toLocaleString("vi-VN")}đ</span>
            )}
          </div>

          {/* Button */}
          <button
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 text-sm h-10 flex items-center justify-center"
            onClick={() => handleProductAction("addToCart")}
          >
            <FontAwesomeIcon icon={faCartPlus} className="mr-1.5 text-sm" />
            Thêm vào giỏ
          </button>
        </div>
      </div>
    )
  }

  // Default variant
  return (
    <div
      className="group relative bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:border-blue-200 h-[480px] flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Discount Badge */}
      {discountPercentage > 0 && (
        <div className="absolute top-3 left-3 z-20 bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-pulse">
          -{discountPercentage}%
        </div>
      )}

      {/* Favorite Button */}
      <button
        className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-sm hover:bg-white p-2.5 rounded-full shadow-lg hover:scale-110 transition-all duration-300 group/fav"
        onClick={toggleFavorite}
        title={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
      >
        <FontAwesomeIcon
          icon={faHeart}
          className={`text-base transition-all duration-300 ${
            isFavorite ? "text-red-500 scale-110" : "text-gray-400 group-hover/fav:text-red-400"
          }`}
        />
      </button>

      {/* Product Image Container - Fixed Height */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 h-[280px] flex-shrink-0">
        <Link to={`/product/${product_id}`} className="block h-full">
          <div className="h-full flex items-center justify-center p-4">
            <img
              src={imageUrl || "/placeholder.svg"}
              alt={product_name}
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
          <button
            className="bg-white text-gray-900 hover:bg-gray-100 p-2.5 rounded-full shadow-lg transform hover:scale-110 transition-all duration-300"
            onClick={() => navigate(`/product/${product_id}`)}
            title="Xem chi tiết"
          >
            <FontAwesomeIcon icon={faEye} className="text-base" />
          </button>
          <button
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 p-2.5 rounded-full shadow-lg transform hover:scale-110 transition-all duration-300"
            onClick={() => handleProductAction("addToCart")}
            title="Thêm vào giỏ hàng"
          >
            <FontAwesomeIcon icon={faCartPlus} className="text-base" />
          </button>
        </div>
      </div>

      {/* Product Info - Fixed Height with Flex Layout */}
      <div className="p-4 flex flex-col justify-between flex-grow">
        {/* Top Section: Name + Rating */}
        <div className="flex-grow">
          {/* Product Name - Fixed Height with Line Clamp */}
          <Link to={`/product/${product_id}`}>
            <h3
              className="font-bold text-base text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300 leading-tight h-12 overflow-hidden"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                lineHeight: "1.5rem",
              }}
              title={product_name}
            >
              {product_name}
            </h3>
          </Link>

          {/* Rating - Fixed Height */}
          <div className="flex items-center gap-1 mb-3 h-5">
            {[...Array(5)].map((_, i) => (
              <FontAwesomeIcon
                key={i}
                icon={faStar}
                className={`text-xs ${i < 4 ? "text-yellow-400" : "text-gray-300"}`}
              />
            ))}
            <span className="text-xs text-gray-500 ml-1">(4.0)</span>
          </div>
        </div>

        {/* Bottom Section: Price + Button */}
        <div>
          {/* Price - Fixed Height */}
          <div className="flex items-center gap-2 mb-4 h-8">
            {price_promotion > 0 ? (
              <>
                <span className="text-xl font-bold text-red-500">{price_promotion.toLocaleString("vi-VN")}đ</span>
                <span className="text-sm text-gray-400 line-through">{price.toLocaleString("vi-VN")}đ</span>
              </>
            ) : (
              <span className="text-xl font-bold text-gray-900">{price.toLocaleString("vi-VN")}đ</span>
            )}
          </div>

          {/* Add to Cart Button - Fixed Height */}
          <button
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 text-sm h-12 flex items-center justify-center"
            onClick={() => handleProductAction("addToCart")}
          >
            <FontAwesomeIcon icon={faCartPlus} className="mr-2 text-sm" />
            Thêm vào giỏ
          </button>
        </div>
      </div>
    </div>
  )
}
