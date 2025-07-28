"use client"

import Product from "../ui/Product"
import { useParams } from "react-router-dom"
import { useState, useEffect } from "react"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faSort, faTh, faList, faSearch, faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons" // Import new icons

export default function CategoryParent() {
  const { id } = useParams()
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState("newest")
  const [viewMode, setViewMode] = useState("grid")
  const [searchTerm, setSearchTerm] = useState("")
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000000 })

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const productsPerPage = 16 // Display 16 products per page

  const getCategoryInfo = (parentId) => {
    const categories = {
      1: {
        name: "Áo",
        description: "Bộ sưu tập áo thời trang đa dạng và phong cách",
        icon: "👕",
        gradient: "from-blue-600 via-indigo-600 to-purple-600",
      },
      2: {
        name: "Quần",
        description: "Quần dài, quần short và nhiều kiểu dáng khác",
        icon: "👖",
        gradient: "from-green-600 via-teal-600 to-blue-600",
      },
      3: {
        name: "Phụ kiện",
        description: "Phụ kiện thời trang hoàn thiện phong cách của bạn",
        icon: "👜",
        gradient: "from-pink-600 via-rose-600 to-red-600",
      },
      4: {
        name: "Giày",
        description: "Giày dép chất lượng cao cho mọi hoạt động",
        icon: "👟",
        gradient: "from-orange-600 via-amber-600 to-yellow-600",
      },
    }
    return (
      categories[parentId] || {
        name: "Khác",
        description: "Sản phẩm khác",
        icon: "🛍️",
        gradient: "from-pink-600 via-rose-600 to-orange-600",
      }
    )
  }

  const categoryInfo = getCategoryInfo(id)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_URL}/product/parent/${id}`)
        const visibleProducts = response.data.filter((product) => !product.is_hidden)
        setProducts(visibleProducts)
        // No need to set filteredProducts here, it will be handled by the next useEffect
      } catch (error) {
        console.error("Error fetching products:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  useEffect(() => {
    const filtered = products.filter((product) => {
      const matchesSearch = product.product_name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesPrice = product.price >= priceRange.min && product.price <= priceRange.max
      return matchesSearch && matchesPrice
    })

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price
        case "price-high":
          return b.price - a.price
        case "name":
          return a.product_name.localeCompare(b.product_name)
        case "newest":
        default:
          return b.product_id - a.product_id
      }
    })
    setFilteredProducts(filtered)
    setCurrentPage(1) // Reset to first page on filter/sort change
  }, [products, searchTerm, priceRange, sortBy])

  // Get current products for pagination
  const indexOfLastProduct = currentPage * productsPerPage
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct)

  // Calculate total pages
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage)

  // Change page
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: "smooth" }) // Scroll to top on page change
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

  if (products.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-8xl mb-8">{categoryInfo.icon}</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Danh mục trống</h2>
            <p className="text-lg text-gray-600 mb-8">
              Danh mục <span className="font-semibold text-blue-600">{categoryInfo.name}</span> hiện không có sản phẩm
              nào.
            </p>
            <button
              onClick={() => window.history.back()}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              Quay lại
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className={`bg-gradient-to-r ${categoryInfo.gradient} text-white py-16 relative overflow-hidden`}>
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-4 relative">
          <div className="text-center">
            <div className="text-6xl mb-4">{categoryInfo.icon}</div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
              {categoryInfo.name}
            </h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-6">{categoryInfo.description}</p>
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-6 py-3 rounded-full">
              <span className="text-white font-semibold">{filteredProducts.length} sản phẩm</span>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        {/* Filters & Controls */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <FontAwesomeIcon
                  icon={faSearch}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Tìm kiếm sản phẩm..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
            </div>
            {/* Sort */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faSort} className="text-gray-600" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="price-low">Giá thấp đến cao</option>
                  <option value="price-high">Giá cao đến thấp</option>
                  <option value="name">Tên A-Z</option>
                </select>
              </div>
              {/* View Mode */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-3 rounded-xl transition-all ${
                    viewMode === "grid"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <FontAwesomeIcon icon={faTh} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-3 rounded-xl transition-all ${
                    viewMode === "list"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <FontAwesomeIcon icon={faList} />
                </button>
              </div>
            </div>
          </div>
          {/* Results Info */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <p className="text-gray-600">
                Hiển thị{" "}
                <span className="font-semibold text-blue-600">
                  {indexOfFirstProduct + 1}-{Math.min(indexOfLastProduct, filteredProducts.length)}
                </span>{" "}
                trong tổng số <span className="font-semibold text-blue-600">{filteredProducts.length}</span> sản phẩm
                {searchTerm && (
                  <span className="ml-1">
                    cho "<span className="font-semibold">{searchTerm}</span>"
                  </span>
                )}
              </p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
          </div>
        </div>
        {/* Products Grid */}
        {currentProducts.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-xl p-12 text-center">
            <div className="text-gray-400 text-6xl mb-6">🔍</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Không tìm thấy sản phẩm</h3>
            <p className="text-gray-600 mb-6">Không có sản phẩm nào phù hợp với bộ lọc của bạn</p>
            <button
              onClick={() => {
                setSearchTerm("")
                setPriceRange({ min: 0, max: 10000000 })
              }}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <div
            className={`grid gap-6 ${
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1 max-w-4xl mx-auto"
            }`}
          >
            {currentProducts.map((product, index) => (
              <div
                key={product.product_id}
                className="group transition-all duration-300 hover:-translate-y-2"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animation: "fadeInUp 0.6s ease-out forwards",
                }}
              >
                <Product shopItems={product} />
              </div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-3 rounded-full bg-white shadow-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="text-gray-600" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => paginate(page)}
                className={`px-4 py-2 rounded-full font-semibold transition-all ${
                  currentPage === page ? "bg-blue-600 text-white shadow-lg" : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-3 rounded-full bg-white shadow-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FontAwesomeIcon icon={faChevronRight} className="text-gray-600" />
            </button>
          </div>
        )}
      </div>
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
