"use client"

import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"

function ProductDetailList() {
  const [detail, setDetail] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [sortOrder, setSortOrder] = useState("asc")
  const [loading, setLoading] = useState(true)
  const [productInfo, setProductInfo] = useState(null)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [selectedDetail, setSelectedDetail] = useState(null)
  const productsPerPage = 10
  const { id } = useParams()

  const fetchProductDetail = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/product/${id}`)
      const productData = response.data
      setProductInfo(productData)
      const productDetailArray = productData.detail || []
      setDetail(productDetailArray)
    } catch (error) {
      console.error("Lỗi khi lấy chi tiết sản phẩm:", error)
      setDetail([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProductDetail()
  }, [id])

  const sortedProducts = [...detail].sort((a, b) => {
    if (sortOrder === "asc") {
      return a.product_detail_id - b.product_detail_id
    } else {
      return b.product_detail_id - a.product_detail_id
    }
  })

  const indexOfLastProduct = currentPage * productsPerPage
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage
  const currentProducts = sortedProducts.slice(indexOfFirstProduct, indexOfLastProduct)
  const totalPages = Math.ceil(sortedProducts.length / productsPerPage)

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prevPage) => prevPage + 1)
    }
  }

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prevPage) => prevPage - 1)
    }
  }

  const handleSortById = () => {
    setSortOrder(sortOrder === "asc" ? "desc" : "asc")
  }

  const handleToggleVisibilityClick = (detailItem) => {
    setSelectedDetail(detailItem)
    setShowConfirmModal(true)
  }

  const handleConfirmToggleVisibility = async () => {
    if (!selectedDetail) return

    const action = selectedDetail.is_hidden ? "show" : "hide"

    try {
      const response = await axios.patch(
        `${API_URL}/detail/${action}/${selectedDetail.product_detail_id}`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      )

      if (response.status === 200) {
        console.log(`Chi tiết sản phẩm đã được ${selectedDetail.is_hidden ? "hiển thị" : "ẩn"} thành công`)
        // Refresh data after successful update
        fetchProductDetail()
        setShowConfirmModal(false)
        setSelectedDetail(null)
      } else {
        console.error("Lỗi khi thay đổi trạng thái chi tiết sản phẩm")
        alert("Có lỗi xảy ra khi thay đổi trạng thái. Vui lòng thử lại!")
      }
    } catch (error) {
      console.error("Error changing product detail status:", error)
      alert("Có lỗi xảy ra khi thay đổi trạng thái. Vui lòng thử lại!")
    }
  }

  const handleCancelToggleVisibility = () => {
    setShowConfirmModal(false)
    setSelectedDetail(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pl-64 p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pl-64 p-8">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-pink-400/10 to-yellow-400/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link
              to="/admin/productlist"
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors duration-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Quay về danh sách sản phẩm</span>
            </Link>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-3 mb-6 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full shadow-lg">
              <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
              <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Chi tiết sản phẩm</span>
            </div>

            <h1 className="text-4xl font-bold mb-6">
              <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 bg-clip-text text-transparent">
                {productInfo?.product_name || "Sản phẩm"}
              </span>
            </h1>

            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Quản lý chi tiết và biến thể của sản phẩm #{id}
            </p>
          </div>
        </div>

        {/* Product Info Card */}
        {productInfo && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden mb-8">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <h2 className="text-2xl font-bold">Thông tin sản phẩm</h2>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-50 rounded-xl p-4">
                  <h3 className="font-semibold text-blue-800 mb-2">Tên sản phẩm</h3>
                  <p className="text-blue-600">{productInfo.product_name}</p>
                </div>
                <div className="bg-green-50 rounded-xl p-4">
                  <h3 className="font-semibold text-green-800 mb-2">Giá gốc</h3>
                  <p className="text-green-600 font-bold">
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(productInfo.price)}
                  </p>
                </div>
                <div className="bg-orange-50 rounded-xl p-4">
                  <h3 className="font-semibold text-orange-800 mb-2">Số biến thể</h3>
                  <p className="text-orange-600 font-bold">{detail.length} biến thể</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
          {/* Toolbar */}
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <Link
                to={`/admin/productdetaillist/add-detail/${id}`}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Thêm chi tiết
              </Link>

              <div className="flex items-center space-x-4">
                <div className="bg-white rounded-xl px-4 py-2 shadow-lg border border-gray-100">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-gray-700">{detail.length} chi tiết</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-800 to-gray-900 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider relative">
                    <div className="flex items-center justify-between">
                      <span>ID Chi tiết</span>
                      <button
                        onClick={handleSortById}
                        className="ml-2 p-1 rounded-lg hover:bg-white/20 transition-colors"
                        title="Sắp xếp theo ID"
                      >
                        <svg
                          className={`w-4 h-4 transition-transform ${sortOrder === "asc" ? "rotate-0" : "rotate-180"}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                        </svg>
                      </button>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Màu sắc</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Kích thước</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Số lượng</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Hình ảnh</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Đặc biệt</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold uppercase tracking-wider">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {currentProducts && currentProducts.length > 0 ? (
                  currentProducts.map((detailItem) => (
                    <tr
                      key={detailItem.product_detail_id}
                      className="hover:bg-purple-50/50 transition-colors duration-200 group"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                            {detailItem.product_detail_id}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-4 h-4 bg-blue-500 rounded-full mr-3"></div>
                          <span className="text-gray-900 font-medium">
                            {detailItem.color ? detailItem.color.color_name : "Không có màu"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-gray-900 font-medium">
                          {detailItem.size ? detailItem.size.size_name : "Không có kích thước"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                            detailItem.quantity > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                          }`}
                        >
                          {detailItem.quantity || 0} sản phẩm
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {detailItem.productImage ? (
                          <img
                            src={`${API_URL}/img/${detailItem.productImage.img_url}`}
                            alt="Sản phẩm"
                            className="w-16 h-16 object-cover rounded-lg shadow-md"
                            onError={(e) => {
                              e.target.src = "/placeholder.svg?height=64&width=64"
                            }}
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                            <svg
                              className="w-8 h-8 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          {detailItem.isFeatured && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              ⭐ Nổi bật
                            </span>
                          )}
                          {detailItem.isHot && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              🔥 Hot
                            </span>
                          )}
                          {!detailItem.isFeatured && !detailItem.isHot && (
                            <span className="text-gray-500 text-xs">Thường</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <Link
                            to={`/admin/productdetaillist/edit-detail/${detailItem.product_detail_id}`}
                            className="inline-flex items-center gap-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
                            title="Chỉnh sửa chi tiết"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                            Sửa
                          </Link>
                          <button
                            onClick={() => handleToggleVisibilityClick(detailItem)}
                            className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg ${
                              detailItem.is_hidden
                                ? "bg-green-600 hover:bg-green-700 text-white"
                                : "bg-red-600 hover:bg-red-700 text-white"
                            }`}
                            title={detailItem.is_hidden ? "Hiển thị chi tiết" : "Ẩn chi tiết"}
                          >
                            {detailItem.is_hidden ? (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                            ) : (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                                />
                              </svg>
                            )}
                            {detailItem.is_hidden ? "Hiện" : "Ẩn"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <svg
                          className="w-16 h-16 text-gray-400 mb-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                          />
                        </svg>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Chưa có chi tiết sản phẩm</h3>
                        <p className="text-gray-600 mb-4">
                          Thêm chi tiết như màu sắc, kích thước để hoàn thiện sản phẩm
                        </p>
                        <Link
                          to={`/admin/productdetaillist/add-detail/${id}`}
                          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          Thêm chi tiết đầu tiên
                        </Link>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50/50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Hiển thị <span className="font-medium">{indexOfFirstProduct + 1}</span> đến{" "}
                  <span className="font-medium">{Math.min(indexOfLastProduct, sortedProducts.length)}</span> trong tổng
                  số <span className="font-medium">{sortedProducts.length}</span> chi tiết
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Trang trước
                  </button>
                  <span className="px-4 py-2 text-sm font-medium text-gray-700 bg-purple-50 border border-purple-200 rounded-lg">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Trang sau
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Confirmation Modal */}
        {showConfirmModal && selectedDetail && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-300">
              {/* Modal Header */}
              <div
                className={`p-6 ${selectedDetail.is_hidden ? "bg-gradient-to-r from-green-500 to-emerald-600" : "bg-gradient-to-r from-red-500 to-rose-600"} text-white`}
              >
                <div className="flex items-center gap-3">
                  {selectedDetail.is_hidden ? (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                      />
                    </svg>
                  )}
                  <div>
                    <h3 className="text-xl font-bold">
                      {selectedDetail.is_hidden ? "Hiển thị chi tiết sản phẩm" : "Ẩn chi tiết sản phẩm"}
                    </h3>
                    <p className="text-white/90 text-sm">
                      {selectedDetail.is_hidden
                        ? "Khách hàng sẽ có thể thấy chi tiết này"
                        : "Chi tiết sẽ bị ẩn khỏi khách hàng"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6">
                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                  <h4 className="font-semibold text-gray-800 mb-3">Thông tin chi tiết sản phẩm:</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">ID chi tiết:</span>
                      <span className="font-medium">#{selectedDetail.product_detail_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Màu sắc:</span>
                      <span className="font-medium">{selectedDetail.color?.color_name || "Không có màu"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Kích thước:</span>
                      <span className="font-medium">{selectedDetail.size?.size_name || "Không có kích thước"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Số lượng:</span>
                      <span className="font-medium">{selectedDetail.quantity || 0} sản phẩm</span>
                    </div>
                  </div>
                </div>

                <div
                  className={`p-4 rounded-xl border-l-4 ${selectedDetail.is_hidden ? "bg-green-50 border-green-400" : "bg-red-50 border-red-400"}`}
                >
                  <div className="flex items-start gap-3">
                    <svg
                      className={`w-5 h-5 mt-0.5 ${selectedDetail.is_hidden ? "text-green-600" : "text-red-600"}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                      />
                    </svg>
                    <div>
                      <p className={`font-medium ${selectedDetail.is_hidden ? "text-green-800" : "text-red-800"}`}>
                        {selectedDetail.is_hidden ? "Xác nhận hiển thị" : "Xác nhận ẩn"}
                      </p>
                      <p className={`text-sm mt-1 ${selectedDetail.is_hidden ? "text-green-700" : "text-red-700"}`}>
                        {selectedDetail.is_hidden
                          ? "Chi tiết sản phẩm này sẽ được hiển thị trở lại cho khách hàng và có thể được mua."
                          : "Chi tiết sản phẩm này sẽ bị ẩn khỏi khách hàng và không thể được mua."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex gap-3">
                <button
                  onClick={handleCancelToggleVisibility}
                  className="flex-1 px-4 py-3 text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors duration-200"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={handleConfirmToggleVisibility}
                  className={`flex-1 px-4 py-3 text-white font-medium rounded-xl transition-all duration-200 transform hover:scale-105 ${
                    selectedDetail.is_hidden
                      ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/25"
                      : "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-500/25"
                  }`}
                >
                  {selectedDetail.is_hidden ? "Hiển thị" : "Ẩn"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductDetailList
