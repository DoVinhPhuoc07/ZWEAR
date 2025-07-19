"use client"

import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"

function CategoriesEdit() {
  const { id } = useParams()
  const [categories, setCategories] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        setLoading(true)
        const response = await axios.get(`${API_URL}/category/${id}`, {
          headers: { "Content-Type": "application/json" },
        })
        setCategories(response.data)
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu danh mục:", error)
        alert("Không thể tải thông tin danh mục")
      } finally {
        setLoading(false)
      }
    }

    fetchCategory()
  }, [id])

  const submitDuLieu = async () => {
    if (!categories.category_name?.trim()) {
      alert("Vui lòng nhập tên danh mục")
      return
    }

    try {
      setSubmitting(true)
      await axios.put(`${API_URL}/category/update/${id}`, categories, {
        headers: { "Content-Type": "application/json" },
      })
      alert("Đã cập nhật danh mục thành công!")
      navigate("/admin/categorieslist")
    } catch (error) {
      console.error("Lỗi khi cập nhật danh mục:", error)
      alert("Có lỗi xảy ra khi cập nhật danh mục")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pl-64 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="space-y-6">
                <div className="h-6 bg-gray-200 rounded w-32"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
                <div className="h-6 bg-gray-200 rounded w-32"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
                <div className="h-6 bg-gray-200 rounded w-32"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
              </div>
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

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link
              to="/admin/categorieslist"
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors duration-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Quay về danh sách</span>
            </Link>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-3 mb-6 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full shadow-lg">
              <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Chỉnh sửa danh mục</span>
            </div>

            <h1 className="text-4xl font-bold mb-6">
              <span className="bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent">
                Sửa Danh Mục
              </span>
            </h1>

            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">Cập nhật thông tin danh mục #{id}</p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
          <div className="bg-gradient-to-r from-orange-600 to-red-600 p-6 text-white">
            <div className="flex items-center gap-3">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <h2 className="text-2xl font-bold">Thông tin danh mục</h2>
            </div>
          </div>

          <div className="p-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <svg
                    className="w-5 h-5 inline mr-2 text-blue-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"
                    />
                  </svg>
                  ID danh mục
                </label>
                <input
                  type="text"
                  value={categories.category_id || ""}
                  onChange={(e) => setCategories({ ...categories, category_id: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">ID danh mục không thể thay đổi</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <svg
                    className="w-5 h-5 inline mr-2 text-blue-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                  Danh mục chính
                </label>
                <select
                  value={categories.category_parent_id || ""}
                  onChange={(e) => setCategories({ ...categories, category_parent_id: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 hover:border-orange-400"
                  required
                >
                  <option value="">Chọn danh mục chính</option>
                  <option value="1">Áo (Áo thun, Áo sơ mi, Áo khoác...)</option>
                  <option value="2">Quần (Quần jean, Quần tây, Quần short...)</option>
                  <option value="3">Phụ kiện (Túi xách, Mũ, Kính...)</option>
                  <option value="4">Giày (Giày thể thao, Giày tây, Sandal...)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <svg
                    className="w-5 h-5 inline mr-2 text-blue-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                  Tên danh mục
                </label>
                <input
                  type="text"
                  value={categories.category_name || ""}
                  onChange={(e) => setCategories({ ...categories, category_name: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 hover:border-orange-400"
                  placeholder="Nhập tên danh mục"
                  required
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={submitDuLieu}
                disabled={submitting}
                className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                    Đang cập nhật...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Cập nhật danh mục
                  </div>
                )}
              </button>
              <Link
                to="/admin/categorieslist"
                className="flex-1 text-center py-4 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-300 border border-gray-300 rounded-xl hover:bg-gray-50"
              >
                Hủy bỏ
              </Link>
            </div>
          </div>

          {/* Info Section */}
          <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 border-t border-gray-200">
            <div className="flex items-start gap-3">
              <svg
                className="w-6 h-6 text-orange-500 mt-1 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Lưu ý khi chỉnh sửa</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>• ID danh mục không thể thay đổi sau khi tạo</p>
                  <p>• Tên danh mục phải là duy nhất trong hệ thống</p>
                  <p>• Thay đổi ID danh mục chính sẽ ảnh hưởng đến cấu trúc phân cấp</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


export default CategoriesEdit
