"use client"

import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"

function CategoriesList() {
  const [categories, setCategories] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [searchKeyword, setSearchKeyword] = useState("")
  const [sortOrder, setSortOrder] = useState("desc")
  const [loading, setLoading] = useState(true)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [confirmAction, setConfirmAction] = useState(null)
  const [dropdownOpen, setDropdownOpen] = useState(null)
  const [selectedCategories, setSelectedCategories] = useState([])
  const categoriesPerPage = 10

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/category`)
      if (!response.ok) throw new Error("Không thể lấy danh sách danh mục")
      const data = await response.json()
      setCategories(data)
    } catch (error) {
      console.error("Lỗi khi gọi API:", error)
    } finally {
      setLoading(false)
    }
  }

  const hideCategory = async (category_id, is_hidden) => {
    const newStatus = is_hidden ? "show" : "hide"

    try {
      const response = await axios.patch(
        `${API_URL}/category/${newStatus}/${category_id}`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      )

      if (response.status === 200) {
        // alert(`Danh mục đã được ${newStatus === "show" ? "hiển thị" : "ẩn"} thành công!`)
        fetchCategories()
        setShowConfirmModal(false)
        setConfirmAction(null)
      } else {
        console.error("Lỗi khi thay đổi trạng thái danh mục")
      }
    } catch (error) {
      console.error("Error changing category status:", error)
    }
  }

  const handleConfirmAction = (category, action) => {
    setConfirmAction({ category, action })
    setShowConfirmModal(true)
    setDropdownOpen(null)
  }

  const executeConfirmAction = () => {
    if (confirmAction) {
      if (confirmAction.action === "hide") {
        hideCategory(confirmAction.category.category_id, false)
      } else if (confirmAction.action === "show") {
        hideCategory(confirmAction.category.category_id, true)
      }
    }
  }

  const handleSelectCategory = (categoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    )
  }

  const handleSelectAll = () => {
    if (selectedCategories.length === currentCategories.length) {
      setSelectedCategories([])
    } else {
      setSelectedCategories(currentCategories.map((category) => category.category_id))
    }
  }

  const filteredCategories = categories.filter(
    (category) =>
      category.category_id.toString().includes(searchKeyword) ||
      category.category_name.toLowerCase().includes(searchKeyword.toLowerCase()),
  )

  const sortedCategories = [...filteredCategories].sort((a, b) => {
    if (sortOrder === "asc") {
      return a.category_id - b.category_id
    } else {
      return b.category_id - a.category_id
    }
  })

  const indexOfLastCategory = currentPage * categoriesPerPage
  const indexOfFirstCategory = indexOfLastCategory - categoriesPerPage
  const currentCategories = sortedCategories.slice(indexOfFirstCategory, indexOfLastCategory)
  const totalPages = Math.ceil(sortedCategories.length / categoriesPerPage)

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

  useEffect(() => {
    fetchCategories()
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".dropdown-container")) {
        setDropdownOpen(null)
      }
    }
    document.addEventListener("click", handleClickOutside)
    return () => document.removeEventListener("click", handleClickOutside)
  }, [])

  const getParentCategoryName = (parentId) => {
    if (!parentId) return "Danh mục gốc"
    switch (parentId) {
      case 1:
        return "Áo (Áo thun, Áo sơ mi, Áo khoác...)"
      case 2:
        return "Quần (Quần jean, Quần tây, Quần short...)"
      case 3:
        return "Phụ kiện (Túi xách, Mũ, Kính...)"
      case 4:
        return "Giày (Giày thể thao, Giày tây, Sandal...)"
      default:
        return `ID ${parentId}`
    }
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

  // Confirmation Modal Component
  const ConfirmationModal = ({ isOpen, onClose, onConfirm, action }) => {
    if (!isOpen || !action) return null

    const actionText = action.action === "hide" ? "ẩn" : "hiển thị"
    const actionColor = action.action === "hide" ? "red" : "green"

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-300">
          {/* Header */}
          <div
            className={`bg-gradient-to-r ${
              actionColor === "green" ? "from-green-600 to-emerald-600" : "from-red-600 to-pink-600"
            } p-6 text-white rounded-t-2xl`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <h2 className="text-xl font-bold">Xác nhận thao tác</h2>
              </div>
              <button onClick={onClose} className="text-white hover:text-gray-200 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="text-center mb-6">
              <div
                className={`w-16 h-16 ${
                  actionColor === "green" ? "bg-green-100" : "bg-red-100"
                } rounded-full flex items-center justify-center mx-auto mb-4`}
              >
                <svg
                  className={`w-8 h-8 ${actionColor === "green" ? "text-green-600" : "text-red-600"}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Bạn có chắc chắn muốn {actionText} danh mục này?
              </h3>
              <p className="text-gray-600">
                Danh mục: <span className="font-semibold text-gray-800">"{action.category.category_name}"</span>
              </p>
            </div>

            {/* Category Info */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">ID danh mục:</p>
                  <p className="font-semibold">{action.category.category_id}</p>
                </div>
                <div>
                  <p className="text-gray-500">Trạng thái:</p>
                  <span
                    className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      action.category.is_hidden ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
                    }`}
                  >
                    {action.category.is_hidden ? "Đã ẩn" : "Hiển thị"}
                  </span>
                </div>
              </div>
            </div>

            {/* Warning */}
            <div
              className={`border-l-4 ${
                actionColor === "green" ? "border-green-400 bg-green-50" : "border-red-400 bg-red-50"
              } p-4 mb-6`}
            >
              <div className="flex">
                <svg
                  className={`w-5 h-5 ${actionColor === "green" ? "text-green-400" : "text-red-400"} mt-0.5`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="ml-3">
                  <p className={`text-sm ${actionColor === "green" ? "text-green-700" : "text-red-700"}`}>
                    {action.action === "show"
                      ? "Sau khi hiển thị, danh mục sẽ có thể được khách hàng xem và sử dụng."
                      : "Sau khi ẩn, danh mục sẽ không hiển thị cho khách hàng và các sản phẩm trong danh mục này cũng sẽ bị ảnh hưởng."}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                onClick={onConfirm}
                className={`flex-1 px-6 py-3 ${
                  actionColor === "green"
                    ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    : "bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700"
                } text-white rounded-xl font-medium transition-all duration-300 transform hover:scale-105`}
              >
                {action.action === "show" ? "Hiển thị danh mục" : "Ẩn danh mục"}
              </button>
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
              <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Quản lý danh mục</span>
            </div>

            <h1 className="text-4xl font-bold mb-6">
              <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-green-600 bg-clip-text text-transparent">
                Danh Sách Danh Mục
              </span>
            </h1>

            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Quản lý và theo dõi tất cả danh mục sản phẩm trong hệ thống
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Tổng danh mục</p>
                <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Đang hiển thị</p>
                <p className="text-2xl font-bold text-gray-900">
                  {categories.filter((category) => !category.is_hidden).length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Đã ẩn</p>
                <p className="text-2xl font-bold text-gray-900">
                  {categories.filter((category) => category.is_hidden).length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"
                  />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Danh mục gốc</p>
                <p className="text-2xl font-bold text-gray-900">
                  {categories.filter((category) => !category.category_parent_id).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
          {/* Toolbar */}
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-4">
                <Link
                  to="add-categories"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Thêm danh mục
                </Link>
                <div className="bg-white rounded-xl px-4 py-2 shadow-lg border border-gray-100">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-gray-700">{categories.length} danh mục</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <input
                    type="search"
                    placeholder="Tìm kiếm theo ID hoặc tên danh mục..."
                    className="w-80 pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                  />
                  <svg
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500"
                      checked={selectedCategories.length === currentCategories.length && currentCategories.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <span>ID</span>
                      <button
                        onClick={handleSortById}
                        className="text-purple-600 hover:text-purple-800"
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
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tên danh mục
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Danh mục cha
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentCategories.map((category) => (
                  <tr key={category.category_id} className="hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500"
                        checked={selectedCategories.includes(category.category_id)}
                        onChange={() => handleSelectCategory(category.category_id)}
                      />
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <span className="text-purple-600 font-semibold">#{category.category_id}</span>
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <span className="text-gray-900 font-medium">{category.category_name}</span>
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <span className="text-gray-900">{getParentCategoryName(category.category_parent_id)}</span>
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          category.is_hidden ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
                        }`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full mr-2 ${category.is_hidden ? "bg-red-500" : "bg-green-500"}`}
                        ></div>
                        {category.is_hidden ? "Đã ẩn" : "Hiển thị"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <div className="relative dropdown-container">
                        <button
                          onClick={() => setDropdownOpen(dropdownOpen === category.category_id ? null : category.category_id)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors duration-200"
                        >
                          <span>Thao tác</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>

                        {dropdownOpen === category.category_id && (
                          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                            <div className="py-1">
                              <Link
                                to={`edit-categories/${category.category_id}`}
                                className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors duration-200 flex items-center gap-2"
                                onClick={() => setDropdownOpen(null)}
                              >
                                <svg
                                  className="w-4 h-4 text-yellow-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                  />
                                </svg>
                                <span className="text-sm text-gray-700">Cập nhật</span>
                              </Link>

                              <div className="border-t border-gray-100 my-1"></div>

                              <button
                                onClick={() => handleConfirmAction(category, category.is_hidden ? "show" : "hide")}
                                className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors duration-200 flex items-center gap-2"
                              >
                                {category.is_hidden ? (
                                  <>
                                    <svg
                                      className="w-4 h-4 text-green-600"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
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
                                    <span className="text-sm text-gray-700">Hiển thị danh mục</span>
                                  </>
                                ) : (
                                  <>
                                    <svg
                                      className="w-4 h-4 text-red-600"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                                      />
                                    </svg>
                                    <span className="text-sm text-gray-700">Ẩn danh mục</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Hiển thị <span className="font-medium">{indexOfFirstCategory + 1}</span> đến{" "}
                  <span className="font-medium">{Math.min(indexOfLastCategory, sortedCategories.length)}</span> trong
                  tổng số <span className="font-medium">{sortedCategories.length}</span> danh mục
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Trang trước
                  </button>
                  <span className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Trang sau
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <ConfirmationModal
        isOpen={showConfirmModal}
        onClose={() => {
          setShowConfirmModal(false)
          setConfirmAction(null)
        }}
        onConfirm={executeConfirmAction}
        action={confirmAction}
      />
    </div>
  )
}

export default CategoriesList
