"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { API_URL } from "../../../../configs/varibles"
import axios from "axios"
import { useDispatch } from "react-redux"
import { addCartDetail } from "../../../../redux/slices/cartslice"
import { setSelectedItems } from "../../../../redux/slices/orderslice"
import { toast, Toaster } from "react-hot-toast"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faShoppingCart,
  faBolt,
  faStar,
  faPlus,
  faMinus,
  faTrash,
  faTruck,
  faShield,
  faRotateLeft,
  faHeadset,
  faSearchPlus,
  faExclamationTriangle,
} from "@fortawesome/free-solid-svg-icons"
import RelateProduct from "./RelateProduct" // Đảm bảo đường dẫn đúng

// Define a mapping for common Vietnamese color names to hex codes
const colorNameToHex = {
  đen: "#000000",
  trắng: "#FFFFFF",
  "xanh dương": "#0000FF",
  đỏ: "#FF0000",
  vàng: "#FFFF00",
  "xanh lá": "#00FF00",
  hồng: "#FFC0CB",
  tím: "#800080",
  cam: "#FFA500",
  nâu: "#A52A2A",
  xám: "#808080",
  // Add more common colors as needed
}

// Helper function to get the display color
const getDisplayColor = (colorName, colorCode) => {
  // Prioritize color_code if it's a valid hex string
  if (colorCode && typeof colorCode === "string" && colorCode.startsWith("#") && colorCode.length >= 4) {
    return colorCode
  }
  // Fallback to colorNameToHex mapping
  const normalizedName = colorName?.toLowerCase().trim()
  return colorNameToHex[normalizedName] || "#ccc" // Default to light gray if no match
}

const ProductDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [product, setProduct] = useState({})
  const [selectedDetailId, setSelectedDetailId] = useState(null) // Changed initial state to null
  const [quantity, setQuantity] = useState(1)
  const [maxQuantity, setMaxQuantity] = useState(0)
  const [stockStatus, setStockStatus] = useState({ inStock: true, quantity: 0 })
  const [reviews, setReviews] = useState([])
  const [comment, setComment] = useState("")
  const [renderComment, setRenderComment] = useState(true)
  const [userId, setUserId] = useState(null)
  const [purchasedProductsId, setPurchasedProductsId] = useState([])
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [isImageZoomed, setIsImageZoomed] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false) // This state is not used in the provided code, keeping it as is.
  const dispatch = useDispatch()

  // New state variables for size and color selection
  const [selectedSizeId, setSelectedSizeId] = useState(null)
  const [selectedColorId, setSelectedColorId] = useState(null)
  const [groupedProductDetails, setGroupedProductDetails] = useState({}) // To store details grouped by size

  const updateStockFromSelectedDetail = (productDetailId, productData) => {
    const selectedDetail = productData.detail?.find((detail) => detail.product_detail_id === productDetailId)
    if (selectedDetail) {
      const availableQuantity = selectedDetail.quantity || 0
      console.log("Selected detail stock:", availableQuantity)
      setStockStatus({
        inStock: availableQuantity > 0,
        quantity: availableQuantity,
      })
      setMaxQuantity(availableQuantity)
      if (availableQuantity > 0) {
        setQuantity(1)
      } else {
        setQuantity(0)
      }
    } else {
      // If no detail is selected or found, set stock to 0
      setStockStatus({ inStock: false, quantity: 0 })
      setMaxQuantity(0)
      setQuantity(0)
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
      const filteredData = response.data.order
        .filter((order) => order.order_status === "Đã giao")
        .flatMap((order) => order.orderDetail.map((detail) => detail.productDetail.product_id))
      setPurchasedProductsId(filteredData)
    } catch (error) {
      console.error("Error fetching orders:", error)
    }
  }

  useEffect(() => {
    fetchOrderHistory()
  }, [])

  useEffect(() => {
    if (!renderComment) return

    fetch(`${API_URL}/product/${id}`)
      .then((response) => response.json())
      .then((data) => {
        console.log("Product data:", data)
        setProduct(data)

        // Group details by size
        const grouped = {}
        data.detail?.forEach((detail) => {
          const sizeId = detail.size.size_id
          if (!grouped[sizeId]) {
            grouped[sizeId] = {
              size_name: detail.size.size_name,
              size_id: sizeId,
              colors: [], // This will store the full detail objects for each color
            }
          }
          grouped[sizeId].colors.push(detail)
        })
        setGroupedProductDetails(grouped)

        // Set initial selection: first size, then first available color for that size
        if (data.detail && data.detail.length > 0) {
          const firstDetail = data.detail[0]
          setSelectedSizeId(firstDetail.size.size_id)
          // Find the first available color for the initially selected size
          const initialSizeGroup = grouped[firstDetail.size.size_id]
          if (initialSizeGroup && initialSizeGroup.colors.length > 0) {
            const firstAvailableColorDetail = initialSizeGroup.colors.find((detail) => detail.quantity > 0)
            if (firstAvailableColorDetail) {
              setSelectedColorId(firstAvailableColorDetail.color.color_id)
              setSelectedDetailId(firstAvailableColorDetail.product_detail_id) // Set initial selectedDetailId
              updateStockFromSelectedDetail(firstAvailableColorDetail.product_detail_id, data)
            } else {
              // If no colors are in stock for the first size, clear selections
              setSelectedColorId(null)
              setSelectedDetailId(null)
              updateStockFromSelectedDetail(null, data) // Update stock to 0
            }
          }
        }
      })
      .catch((error) => {
        console.error("Error fetching product:", error)
      })
      .finally(() => {
        setLoading(false)
      })

    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]
    if (token) {
      const payload = JSON.parse(atob(token.split(".")[1]))
      setUserId(payload.id)
    }

    fetch(`${API_URL}/review/${id}`)
      .then((response) => response.json())
      .then((data) => {
        setReviews(data.reverse())
      })
      .catch((error) => {
        console.error("Error fetching reviews:", error)
      })
    setRenderComment(false)
  }, [id, renderComment])

  // Effect to update selectedDetailId and stock when size or color changes
  useEffect(() => {
    if (product.detail && selectedSizeId !== null && selectedColorId !== null) {
      const foundDetail = product.detail.find(
        (detail) => detail.size.size_id === selectedSizeId && detail.color.color_id === selectedColorId,
      )
      if (foundDetail) {
        setSelectedDetailId(foundDetail.product_detail_id)
        updateStockFromSelectedDetail(foundDetail.product_detail_id, product)
      } else {
        // If the combination is not found (e.g., out of stock or invalid), reset stock
        setSelectedDetailId(null)
        updateStockFromSelectedDetail(null, product) // Pass null to reset stock
      }
    } else {
      // If either size or color is not selected, clear detail and stock
      setSelectedDetailId(null)
      updateStockFromSelectedDetail(null, product) // Pass null to reset stock
    }
  }, [selectedSizeId, selectedColorId, product])

  const handleSizeSelect = (sizeId) => {
    setSelectedSizeId(sizeId)
    // Automatically select the first available color for this size
    const sizeGroup = groupedProductDetails[sizeId]
    if (sizeGroup && sizeGroup.colors.length > 0) {
      const firstAvailableColorDetail = sizeGroup.colors.find((detail) => detail.quantity > 0)
      if (firstAvailableColorDetail) {
        setSelectedColorId(firstAvailableColorDetail.color.color_id)
      } else {
        // All colors for this size are out of stock, clear color selection
        setSelectedColorId(null)
      }
    } else {
      setSelectedColorId(null)
    }
  }

  const handleColorSelect = (colorId) => {
    setSelectedColorId(colorId)
  }

  const incrementQuantity = () => {
    if (quantity < maxQuantity) {
      setQuantity(quantity + 1)
    } else {
      toast.error(`Chỉ còn ${maxQuantity} sản phẩm trong kho`)
    }
  }

  const decrementQuantity = () => {
    if (quantity > 1) setQuantity(quantity - 1)
  }

  const validateQuantity = () => {
    if (stockStatus.quantity === 0) {
      toast.error("Sản phẩm hiện đã hết hàng")
      return false
    }
    if (quantity > stockStatus.quantity) {
      toast.error(`Chỉ còn ${stockStatus.quantity} sản phẩm trong kho`)
      return false
    }
    if (quantity <= 0) {
      toast.error("Số lượng phải lớn hơn 0")
      return false
    }
    return true
  }

  const addToCart = async () => {
    const token = document.cookie.split(";").find((cookie) => cookie.trim().startsWith("token="))
    if (!token) {
      toast.error("Bạn cần phải đăng nhập trước khi thêm sản phẩm vào giỏ hàng.")
      navigate("/login")
      return
    }
    const selectedDetail = product.detail.find((detail) => detail.product_detail_id == selectedDetailId)
    if (!selectedDetail) {
      toast.error("Vui lòng chọn kích thước và màu sắc trước khi thêm vào giỏ hàng.")
      return
    }
    if (!validateQuantity()) {
      return
    }
    try {
      const newItem = {
        product_detail_id: selectedDetail.product_detail_id,
        quantity,
        size: selectedDetail.size.size_name,
        color: selectedDetail.color.color_name,
        img_url: selectedDetail.productImage.img_url,
        price: product.price,
        name: product.product_name,
      }
      const response = await axios.post(`${API_URL}/cart/add`, { newItem }, { withCredentials: true })
      if (response.status === 200) {
        dispatch(addCartDetail(newItem))
        toast.success(`${product.product_name} đã được thêm vào giỏ hàng.`)
      }
    } catch (error) {
      console.error("Error adding to cart:", error)
      if (error.response?.data?.message) {
        toast.error(error.response.data.message)
      } else {
        toast.error("Đã xảy ra lỗi khi thêm sản phẩm vào giỏ hàng.")
      }
    }
  }

  const handleBuyNow = async () => {
    const selectedDetail = product.detail.find((detail) => detail.product_detail_id === selectedDetailId)
    if (!selectedDetail) {
      toast.error("Vui lòng chọn kích thước và màu sắc trước khi mua hàng.")
      return
    }
    const token = document.cookie.split(";").find((cookie) => cookie.trim().startsWith("token="))
    if (!token) {
      toast.error("Bạn cần phải đăng nhập trước khi mua sản phẩm.")
      navigate("/login")
      return
    }
    if (!validateQuantity()) {
      return
    }
    try {
      const reserveResponse = await axios.post(
        `${API_URL}/product/reserve-stock`,
        {
          items: [
            {
              productDetailId: selectedDetail.product_detail_id,
              quantity: quantity,
            },
          ],
        },
        { withCredentials: true },
      )
      if (reserveResponse.status === 200) {
        const newItem = {
          product_detail_id: selectedDetail.product_detail_id,
          quantity,
          size: selectedDetail.size.size_name,
          color: selectedDetail.color.color_name,
          img_url: selectedDetail.productImage.img_url,
          price: product.price,
          product_name: product.product_name,
        }
        dispatch(setSelectedItems([newItem]))
        navigate("/checkout")
      }
    } catch (error) {
      console.error("Error buying now:", error)
      if (error.response?.data?.message) {
        toast.error(error.response.data.message)
      } else {
        toast.error("Đã xảy ra lỗi khi mua sản phẩm.")
      }
    }
  }

  const handleSendComment = async () => {
    if (!comment.trim()) {
      toast.error("Bình luận không được để trống!")
      return
    }
    if (comment.length > 25) {
      toast.error("Bình luận không được vượt quá 25 ký tự!")
      return
    }
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]
    if (!token) {
      toast.error("Bạn cần đăng nhập để bình luận!")
      navigate("/login")
      return
    }
    const payload = JSON.parse(atob(token.split(".")[1]))
    const userId = payload.id
    if (!userId) {
      toast.error("Không tìm thấy thông tin người dùng!")
      return
    }
    if (!purchasedProductsId.includes(Number(id))) {
      toast.error("Bạn phải mua sản phẩm mới được bình luận!")
      return
    }
    try {
      const newReview = {
        content: comment,
        date: new Date().toISOString(),
        product_detail_id: id,
        user_id: userId,
      }
      const response = await axios.post(`${API_URL}/review`, newReview, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.status === 201) {
        setComment("")
        setRenderComment(true)
        toast.success("Gửi bình luận thành công!")
      }
    } catch (error) {
      console.error("Error sending comment:", error)
      toast.error("Gửi bình luận thất bại!")
    }
  }

  const handleDeleteComment = async (reviewId) => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]
    if (!token) {
      toast.error("Bạn cần đăng nhập để xóa bình luận!")
      navigate("/login")
      return
    }
    try {
      const response = await axios.delete(`${API_URL}/review/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.status === 200) {
        toast.success("Xóa bình luận thành công!")
        setReviews((prevReviews) => prevReviews.filter((review) => review.review_id !== reviewId))
      }
    } catch (error) {
      console.error("Error deleting comment:", error)
      if (error.response && error.response.data) {
        toast.error(error.response.data.message || "Xóa bình luận thất bại!")
      } else {
        toast.error("Đã xảy ra lỗi khi xóa bình luận!")
      }
    }
  }

  const selectedDetail = product.detail?.find((detail) => detail.product_detail_id === selectedDetailId)
  const currentVariantStock = selectedDetail?.quantity || 0
  const isCurrentVariantInStock = currentVariantStock > 0

  // Logic to get unique image URLs for thumbnails based on selected size
  const uniqueThumbnailsForSelectedSize = []
  const seenImageUrlsForSelectedSize = new Set()

  if (selectedSizeId) {
    const detailsForSelectedSize = product.detail?.filter((detail) => detail.size.size_id === selectedSizeId)

    detailsForSelectedSize?.forEach((detail) => {
      const imageUrl = detail.productImage?.img_url
      if (imageUrl && !seenImageUrlsForSelectedSize.has(imageUrl)) {
        uniqueThumbnailsForSelectedSize.push(detail) // Store the whole detail object for easy access to size/color
        seenImageUrlsForSelectedSize.add(imageUrl)
      }
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="flex justify-center items-center min-h-screen">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200"></div>
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent absolute top-0"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-8">
          <span className="hover:text-blue-600 cursor-pointer">Trang chủ</span>
          <span>/</span>
          <span className="hover:text-blue-600 cursor-pointer">Sản phẩm</span>
          <span>/</span>
          <span className="text-gray-900 font-medium">{product.product_name}</span>
        </nav>

        {/* Product Detail Section */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-12">
          <div className="flex flex-col lg:flex-row">
            {/* Product Images */}
            <div className="lg:w-1/2 p-8">
              <div className="relative">
                {/* Main Image */}
                <div
                  className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 mb-4 cursor-zoom-in relative group"
                  onClick={() => setIsImageZoomed(!isImageZoomed)}
                >
                  <img
                    src={`${API_URL}/img/${selectedDetail?.productImage?.img_url || "default_image.png"}`}
                    alt={product.product_name}
                    className={`w-full h-full object-cover transition-transform duration-500 ${
                      isImageZoomed ? "scale-150" : "group-hover:scale-110"
                    }`}
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <FontAwesomeIcon icon={faSearchPlus} className="text-gray-600" />
                  </div>
                </div>
                {/* Thumbnail Images - Modified to show unique images */}
                <div className="flex gap-2 overflow-x-auto">
                  {uniqueThumbnailsForSelectedSize.slice(0, 4).map((detail, index) => (
                    <div
                      key={detail.productImage?.img_url || index}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                        selectedDetail?.productImage?.img_url === detail.productImage?.img_url
                          ? "border-blue-500 shadow-lg"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => {
                        // When a thumbnail is clicked, set the size and color of that specific detail
                        setSelectedSizeId(detail.size.size_id)
                        setSelectedColorId(detail.color.color_id)
                      }}
                    >
                      <img
                        src={`${API_URL}/img/${detail.productImage?.img_url}`}
                        alt={`${product.product_name} ${detail.color.color_name} ${detail.size.size_name}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Product Info */}
            <div className="lg:w-1/2 p-8 space-y-6">
              {/* Product Title & Actions */}
              <div className="flex justify-between items-start">
                <h1 className="text-3xl font-bold text-gray-900 leading-tight">{product.product_name}</h1>
                <span className="text-gray-500 text-sm flex items-center gap-1">
                  <i className="fas fa-eye mr-1"></i>
                  {product.views}
                </span>
              </div>

              {/* Stock Status */}
              <div
                className={`p-4 rounded-xl ${
                  stockStatus.quantity > 0 ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
                }`}
              >
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={stockStatus.quantity > 0 ? faShield : faExclamationTriangle}
                    className={stockStatus.quantity > 0 ? "text-green-600" : "text-red-600"}
                  />
                  <span className={`font-semibold ${stockStatus.quantity > 0 ? "text-green-800" : "text-red-800"}`}>
                    {stockStatus.quantity > 0 ? `Còn ${stockStatus.quantity} sản phẩm` : "Hết hàng"}
                  </span>
                </div>
                {stockStatus.quantity <= 5 && stockStatus.quantity > 0 && (
                  <p className="text-orange-600 text-sm mt-1">⚠️ Chỉ còn ít sản phẩm!</p>
                )}
              </div>

              {/* Price */}
              <div className="bg-gradient-to-r from-red-50 to-pink-50 p-6 rounded-2xl">
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {new Intl.NumberFormat("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  }).format(product.price)}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="line-through">
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(product.price * 1.2)}
                  </span>
                  <span className="bg-red-100 text-red-600 px-2 py-1 rounded-full text-xs font-semibold">-17%</span>
                </div>
              </div>

              {/* Product Options - Modified to group by size and then color */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Tùy chọn sản phẩm:</h4>
                {/* Size Selection */}
                <div className="space-y-3">
                  <h5 className="font-medium text-gray-800">Kích thước:</h5>
                  <div className="flex flex-wrap gap-3">
                    {Object.values(groupedProductDetails).map((sizeGroup) => {
                      // Check if any color for this size is in stock
                      const isSizeAvailable = sizeGroup.colors.some((detail) => detail.quantity > 0)
                      return (
                        <label
                          key={sizeGroup.size_id}
                          className={`flex items-center px-5 py-2 border-2 rounded-xl cursor-pointer transition-all duration-200 text-lg font-semibold ${
                            selectedSizeId === sizeGroup.size_id
                              ? "border-blue-500 bg-blue-50 text-blue-700 shadow-md"
                              : "border-gray-200 hover:border-gray-300 text-gray-700"
                          } ${!isSizeAvailable ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400" : ""}`}
                        >
                          <input
                            type="radio"
                            name="productSize"
                            value={sizeGroup.size_id}
                            checked={selectedSizeId === sizeGroup.size_id}
                            onChange={() => handleSizeSelect(sizeGroup.size_id)}
                            className="sr-only"
                            disabled={!isSizeAvailable}
                          />
                          <span>{sizeGroup.size_name}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>

                {/* Color Selection (conditionally rendered based on selected size) */}
                {selectedSizeId && groupedProductDetails[selectedSizeId] && (
                  <div className="space-y-3">
                    <h5 className="font-medium text-gray-800">
                      Màu sắc:{" "}
                      {selectedColorId &&
                        product.detail?.find((d) => d.color.color_id === selectedColorId)?.color?.color_name && (
                          <span className="font-semibold text-gray-900">
                            {product.detail.find((d) => d.color.color_id === selectedColorId).color.color_name}
                          </span>
                        )}
                    </h5>
                    <div className="flex flex-wrap gap-3">
                      {groupedProductDetails[selectedSizeId].colors.map((detail) => {
                        const detailStock = detail.quantity || 0
                        const isDetailInStock = detailStock > 0
                        return (
                          <label
                            key={detail.product_detail_id} // Use product_detail_id as key for uniqueness
                            className={`relative w-10 h-10 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all duration-200 ${
                              selectedColorId === detail.color.color_id
                                ? "border-blue-500 ring-2 ring-blue-500 ring-offset-2" // Add ring for better selection visual
                                : "border-gray-200 hover:border-gray-300"
                            } ${!isDetailInStock ? "opacity-50 cursor-not-allowed" : ""}`}
                            style={{
                              backgroundColor: getDisplayColor(detail.color.color_name, detail.color.color_code),
                            }}
                            title={`Màu ${detail.color.color_name} (${detailStock === 0 ? "Hết hàng" : `Còn ${detailStock}`})`}
                          >
                            <input
                              type="radio"
                              name="productColor"
                              value={detail.color.color_id}
                              checked={selectedColorId === detail.color.color_id}
                              onChange={() => handleColorSelect(detail.color.color_id)}
                              className="sr-only"
                              disabled={!isDetailInStock}
                            />
                            <span className="sr-only">Màu {detail.color.color_name}</span>
                            {selectedColorId === detail.color.color_id && (
                              <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center">
                                {/* Checkmark or dot for selected color */}
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                              </div>
                            )}
                          </label>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Số lượng:</h4>
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden">
                    <button
                      onClick={decrementQuantity}
                      className="p-3 hover:bg-gray-200 transition-colors"
                      disabled={quantity <= 1 || stockStatus.quantity === 0}
                    >
                      <FontAwesomeIcon icon={faMinus} className="text-gray-600" />
                    </button>
                    <span className="px-6 py-3 font-semibold min-w-[60px] text-center">
                      {stockStatus.quantity === 0 ? 0 : quantity}
                    </span>
                    <button
                      onClick={incrementQuantity}
                      className="p-3 hover:bg-gray-200 transition-colors"
                      disabled={quantity >= maxQuantity || stockStatus.quantity === 0}
                    >
                      <FontAwesomeIcon icon={faPlus} className="text-gray-600" />
                    </button>
                  </div>
                  <span className="text-gray-600">
                    {stockStatus.quantity > 0 ? `Còn lại: ${stockStatus.quantity} sản phẩm` : "Hết hàng"}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={handleBuyNow}
                  disabled={stockStatus.quantity === 0 || selectedDetailId === null}
                  className={`flex-1 py-4 rounded-xl font-semibold shadow-lg transition-all duration-300 transform flex items-center justify-center gap-2 ${
                    stockStatus.quantity > 0 && selectedDetailId !== null
                      ? "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white hover:shadow-xl hover:scale-105"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  <FontAwesomeIcon icon={faBolt} />
                  {stockStatus.quantity > 0 && selectedDetailId !== null ? "Mua Ngay" : "Hết hàng"}
                </button>
                <button
                  onClick={addToCart}
                  disabled={stockStatus.quantity === 0 || selectedDetailId === null}
                  className={`flex-1 py-4 rounded-xl font-semibold shadow-lg transition-all duration-300 transform flex items-center justify-center gap-2 ${
                    stockStatus.quantity > 0 && selectedDetailId !== null
                      ? "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white hover:shadow-xl hover:scale-105"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  <FontAwesomeIcon icon={faShoppingCart} />
                  {stockStatus.quantity > 0 && selectedDetailId !== null ? "Thêm vào giỏ hàng" : "Hết hàng"}
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-4 pt-6 border-t">
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-xl">
                  <FontAwesomeIcon icon={faTruck} className="text-green-600" />
                  <div>
                    <div className="font-semibold text-sm">Miễn phí vận chuyển</div>
                    <div className="text-xs text-gray-600">Đơn hàng từ 500k</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                  <FontAwesomeIcon icon={faShield} className="text-blue-600" />
                  <div>
                    <div className="font-semibold text-sm">Bảo hành chính hãng</div>
                    <div className="text-xs text-gray-600">12 tháng</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl">
                  <FontAwesomeIcon icon={faRotateLeft} className="text-orange-600" />
                  <div>
                    <div className="font-semibold text-sm">Đổi trả dễ dàng</div>
                    <div className="text-xs text-gray-600">Trong 7 ngày</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-xl">
                  <FontAwesomeIcon icon={faHeadset} className="text-purple-600" />
                  <div>
                    <div className="font-semibold text-sm">Hỗ trợ 24/7</div>
                    <div className="text-xs text-gray-600">0123456789</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Description */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-12">
          <h3 className="text-2xl font-bold mb-6 text-gray-900">Thông tin sản phẩm</h3>
          <div className="prose max-w-none">
            <p className="text-gray-700 leading-relaxed text-lg">
              {product.detail?.[0]?.description || "Chưa có mô tả chi tiết cho sản phẩm này."}
            </p>
          </div>
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-12">
          <h3 className="text-2xl font-bold mb-8 text-gray-900">Đánh giá sản phẩm</h3>
          {/* Comment Form */}
          <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl">
            <h4 className="font-semibold mb-4 text-gray-900">Viết đánh giá của bạn</h4>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này... (tối đa 25 ký tự)"
              className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors min-h-[120px] resize-none"
              maxLength={25}
            />
            <div className="flex justify-between items-center mt-4">
              <span className="text-sm text-gray-500">{comment.length}/25 ký tự</span>
              <button
                onClick={handleSendComment}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                Gửi đánh giá
              </button>
            </div>
          </div>
          {/* Comments List */}
          <div className="space-y-6">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <div key={review.review_id} className="p-6 bg-gray-50 rounded-2xl">
                  <div className="flex items-start gap-4">
                    <img
                      src={`${API_URL}/avatar/${review?.user.avatar}`}
                      alt="User Avatar"
                      className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-semibold text-gray-900">{review.user.name}</p>
                          <p className="text-sm text-gray-500">{new Date(review?.date).toLocaleString("vi-VN")}</p>
                        </div>
                        {review.user_id === userId && (
                          <button
                            onClick={() => handleDeleteComment(review.review_id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Xóa bình luận"
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mb-3">
                        {[...Array(5)].map((_, i) => (
                          <FontAwesomeIcon
                            key={i}
                            icon={faStar}
                            className={`text-sm ${i < 5 ? "text-yellow-400" : "text-gray-300"}`}
                          />
                        ))}
                      </div>
                      <p className="text-gray-700 leading-relaxed">{review.content}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">📦</div>
                <p className="text-gray-500 text-lg">Chưa có đánh giá nào cho sản phẩm này</p>
                <p className="text-gray-400">Hãy là người đầu tiên đánh giá!</p>
              </div>
            )}
          </div>
        </div>
        <Toaster
          position="top-center"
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
        {/* ✅ SỬA: Truyền category_id và id của sản phẩm hiện tại xuống RelateProduct */}
        <RelateProduct categoryId={product.category_id} currentProductId={id} />
      </div>
    </div>
  )
}

export default ProductDetails
