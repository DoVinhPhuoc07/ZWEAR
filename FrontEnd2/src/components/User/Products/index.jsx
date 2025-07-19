"use client"

import { useState, useEffect, useMemo } from "react"
import axios from "axios"
import Product from "../ui/Product"
import { FaArrowLeft, FaArrowRight, FaFilter, FaSearch, FaList, FaTh } from "react-icons/fa"
import Loading from "../ui/Loading"
import { API_URL } from "../../../../configs/varibles"
import { Link } from "react-router-dom"

// Tách FilterSection ra ngoài component chính
const FilterSection = ({
  searchTerm,
  setSearchTerm,
  selectedCategory,
  setSelectedCategory,
  sortBy,
  setSortBy,
  productsPerPage,
  setProductsPerPage,
  categories,
  clearFilters,
  showFilters,
}) => (
  <div
    className={`filter-container bg-white/90 backdrop-blur-sm p-6 rounded-3xl shadow-2xl border border-blue-100/50 transition-all duration-300 ${showFilters ? "block" : "hidden lg:block"}`}
  >
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
        <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
          <FaFilter className="text-white text-sm" />
        </div>
        Bộ lọc
      </h3>
      <button
        onClick={clearFilters}
        className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
      >
        Xóa bộ lọc
      </button>
    </div>

    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Tìm kiếm sản phẩm</label>
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
          <input
            id="product-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Nhập tên sản phẩm..."
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 transition-all"
            autoComplete="off"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Danh mục</label>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(Number(e.target.value))}
          className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 transition-all"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((category) => (
            <option key={category.category_id} value={category.category_id}>
              {category.category_name}
            </option>
          ))}
        </select>
      </div>

      {/* Sort Filter */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Sắp xếp theo</label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 transition-all"
        >
          <option value="newest">Mới nhất</option>
          <option value="price-low">Giá thấp đến cao</option>
          <option value="price-high">Giá cao đến thấp</option>
          <option value="name">Tên A-Z</option>
        </select>
      </div>

      {/* Products per page */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Hiển thị</label>
        <select
          value={productsPerPage}
          onChange={(e) => setProductsPerPage(Number(e.target.value))}
          className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 transition-all"
        >
          <option value={12}>12 sản phẩm</option>
          <option value={24}>24 sản phẩm</option>
          <option value={36}>36 sản phẩm</option>
        </select>
      </div>
    </div>
  </div>
)

const Products = () => {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [productsPerPage, setProductsPerPage] = useState(12)
  const [priceOption, setPriceOption] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [viewMode, setViewMode] = useState("grid")
  const [sortBy, setSortBy] = useState("newest")

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, categoryRes] = await Promise.all([
          axios.get(`${API_URL}/product`),
          axios.get(`${API_URL}/category`),
        ])
        setProducts(productRes.data)
        setCategories(categoryRes.data)
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedCategory, sortBy])

  const filteredProducts = useMemo(() => {
    return [...products]
      .filter((product) => {
        const isCategoryMatch = selectedCategory ? product.category_id === selectedCategory : true
        const isNotHidden = product.is_hidden === 0
        const isSearchMatch = searchTerm === "" || product.product_name.toLowerCase().includes(searchTerm.toLowerCase())
        return isCategoryMatch && isNotHidden && isSearchMatch
      })
      .sort((a, b) => {
        const priceA = a.price_promotion || a.price
        const priceB = b.price_promotion || b.price

        switch (sortBy) {
          case "price-low":
            return priceA - priceB
          case "price-high":
            return priceB - priceA
          case "name":
            return a.product_name.localeCompare(b.product_name)
          case "newest":
          default:
            return b.product_id - a.product_id
        }
      })
  }, [products, selectedCategory, searchTerm, sortBy])

  const indexOfLastProduct = currentPage * productsPerPage
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct)
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage)

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const clearFilters = () => {
    setSelectedCategory("")
    setPriceOption("all")
    setSearchTerm("")
    setSortBy("newest")
    setCurrentPage(1)
  }

  if (loading) {
    return <Loading />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
              Khám phá sản phẩm
            </h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Tìm kiếm những sản phẩm tuyệt vời với chất lượng cao và giá cả hợp lý
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Mobile Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="lg:hidden w-full mb-6 p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-semibold flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
        >
          <FaFilter />
          {showFilters ? "Ẩn bộ lọc" : "Hiện bộ lọc"}
        </button>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-80 flex-shrink-0">
            <FilterSection
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              sortBy={sortBy}
              setSortBy={setSortBy}
              productsPerPage={productsPerPage}
              setProductsPerPage={setProductsPerPage}
              categories={categories}
              clearFilters={clearFilters}
              showFilters={showFilters}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Header with Results and View Options */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 mb-8 shadow-lg border border-gray-100">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-1">Tất cả sản phẩm</h2>
                  <p className="text-gray-600">
                    Tìm thấy <span className="font-semibold text-blue-600">{filteredProducts.length}</span> sản phẩm
                    {searchTerm && (
                      <span className="ml-1">
                        cho "<span className="font-semibold">{searchTerm}</span>"
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-lg transition-all ${
                      viewMode === "grid"
                        ? "bg-blue-600 text-white shadow-lg"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <FaTh />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 rounded-lg transition-all ${
                      viewMode === "list"
                        ? "bg-blue-600 text-white shadow-lg"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <FaList />
                  </button>
                </div>
              </div>
            </div>

            {/* Products Grid/List */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-12 text-center max-w-2xl mx-auto">
                <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
                  <FaSearch className="text-4xl text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Không tìm thấy sản phẩm</h3>
                <p className="text-gray-600 mb-6 text-lg">Không có sản phẩm nào phù hợp với bộ lọc của bạn</p>
                <button
                  onClick={clearFilters}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all transform hover:scale-105"
                >
                  Xóa bộ lọc
                </button>
              </div>
            ) : (
              <>
                <div
                  className={`grid gap-6 ${
                    viewMode === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
                  }`}
                >
                  {currentProducts.map((product, index) => (
                    <div
                      key={product.product_id}
                      className="group transition-all duration-300 hover:-translate-y-1"
                      style={{
                        animationDelay: `${index * 100}ms`,
                        animation: "fadeInUp 0.6s ease-out forwards",
                      }}
                    >
                      <Link to={`/product/${product.product_id}`} state={{ fromList: true }}>
                        <Product shopItems={product} />
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                      <p className="text-gray-600">
                        Hiển thị {indexOfFirstProduct + 1}-{Math.min(indexOfLastProduct, filteredProducts.length)}
                        trong tổng số {filteredProducts.length} sản phẩm
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="p-3 rounded-xl bg-white border border-gray-200 shadow hover:bg-blue-50 hover:border-blue-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-200"
                        >
                          <FaArrowLeft className="w-4 h-4" />
                        </button>

                        <div className="flex gap-1">
                          {[...Array(Math.min(totalPages, 7))].map((_, index) => {
                            let pageNumber
                            if (totalPages <= 7) {
                              pageNumber = index + 1
                            } else if (currentPage <= 4) {
                              pageNumber = index + 1
                            } else if (currentPage >= totalPages - 3) {
                              pageNumber = totalPages - 6 + index
                            } else {
                              pageNumber = currentPage - 3 + index
                            }

                            return (
                              <button
                                key={pageNumber}
                                onClick={() => handlePageChange(pageNumber)}
                                className={`w-12 h-12 rounded-xl font-semibold transition-all ${
                                  currentPage === pageNumber
                                    ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105"
                                    : "bg-white border border-gray-200 text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600"
                                }`}
                              >
                                {pageNumber}
                              </button>
                            )
                          })}
                        </div>

                        <button
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages}
                          className="p-3 rounded-xl bg-white border border-gray-200 shadow hover:bg-blue-50 hover:border-blue-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-200"
                        >
                          <FaArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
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

export default Products