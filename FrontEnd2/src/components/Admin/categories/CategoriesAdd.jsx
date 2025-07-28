"use client"

import { useNavigate } from "react-router-dom"
import { Link } from "react-router-dom"
import { useFormik } from "formik"
import * as Yup from "yup"
import { API_URL } from "../../../../configs/varibles"

function NewCategories() {
  const navigate = useNavigate()
  const formik = useFormik({
    initialValues: {
      category_parent_id: "",
      category_name: "",
    },
    validationSchema: Yup.object({
      category_parent_id: Yup.string().required("ID danh mục cha là bắt buộc"),
      category_name: Yup.string().required("Tên danh mục là bắt buộc"),
    }),
    onSubmit: async (values) => {
      try {
        const res = await fetch(`${API_URL}/category/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
        })

        const result = await res.json()
        if (result.error) {
          alert(result.error)
          return
        }

        alert("Thêm danh mục thành công!")
        navigate("/admin/categorieslist")
      } catch (err) {
        console.error("Error:", err)
        alert("Có lỗi xảy ra, vui lòng thử lại!")
      }
    },
  })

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
              <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Thêm danh mục mới</span>
            </div>

            <h1 className="text-4xl font-bold mb-6">
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Tạo Danh Mục
              </span>
            </h1>

            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Thêm danh mục sản phẩm mới vào hệ thống
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="flex items-center gap-3">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
              <h2 className="text-2xl font-bold">Thông tin danh mục</h2>
            </div>
          </div>

          <form onSubmit={formik.handleSubmit} className="p-8">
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
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                  Danh mục chính
                </label>
                <select
                  name="category_parent_id"
                  value={formik.values.category_parent_id}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 ${
                    formik.touched.category_parent_id && formik.errors.category_parent_id
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300 hover:border-blue-400"
                  }`}
                  required
                >
                  <option value="">Chọn danh mục chính</option>
                  <option value="1">Áo (Áo thun, Áo sơ mi, Áo khoác...)</option>
                  <option value="2">Quần (Quần jean, Quần tây, Quần short...)</option>
                  <option value="3">Phụ kiện (Túi xách, Mũ, Kính...)</option>
                  <option value="4">Giày (Giày thể thao, Giày tây, Sandal...)</option>
                   <option value="5">Đồ bộ  (Giày thể thao, Giày tây, Sandal...)</option>
                </select>
                {formik.touched.category_parent_id && formik.errors.category_parent_id && (
                  <div className="flex items-center gap-2 text-red-600 text-sm mt-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {formik.errors.category_parent_id}
                  </div>
                )}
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
                  name="category_name"
                  value={formik.values.category_name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 ${
                    formik.touched.category_name && formik.errors.category_name
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300 hover:border-blue-400"
                  }`}
                  placeholder="Nhập tên danh mục"
                />
                {formik.touched.category_name && formik.errors.category_name && (
                  <div className="flex items-center gap-2 text-red-600 text-sm mt-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {formik.errors.category_name}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={formik.isSubmitting}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {formik.isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                    Đang xử lý...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Thêm danh mục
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
          </form>

          {/* Info Section */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 border-t border-gray-200">
            <div className="flex items-start gap-3">
              <svg
                className="w-6 h-6 text-blue-500 mt-1 flex-shrink-0"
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
                <h3 className="font-semibold text-gray-800 mb-2">Hướng dẫn sử dụng</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    <span className="font-medium">ID danh mục chính:</span>
                  </p>
                  <ul className="list-disc list-inside ml-4 space-y-1">
                    <li>1: Áo (Áo thun, Áo sơ mi, Áo khoác...)</li>
                    <li>2: Quần (Quần jean, Quần tây, Quần short...)</li>
                    <li>3: Phụ kiện (Túi xách, Mũ, Kính...)</li>
                    <li>4: Giày (Giày thể thao, Giày tây, Sandal...)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


export default NewCategories
