"use client"

import Product from "../ui/Product"
import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"

const NewArrivals = () => {
  const [shopItems, setShopItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNewProducts = async () => {
      try {
        const response = await axios.get(`${API_URL}/product/new`)
        const visibleProducts = response.data.filter((product) => !product.is_hidden)
        setShopItems(visibleProducts.slice(0, 8))
      } catch (error) {
        console.error("Error fetching new products:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchNewProducts()
  }, [])

  return (
    <section className="py-16 bg-gradient-to-br from-blue-50 via-white to-purple-50 rounded-3xl shadow-xl relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-blue-200/30 to-purple-200/30 rounded-full blur-3xl -translate-x-32 -translate-y-32" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-gradient-to-tl from-purple-200/30 to-pink-200/30 rounded-full blur-3xl translate-x-40 translate-y-40" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Enhanced Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-6 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full shadow-lg">
            <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse" />
            <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Mới ra mắt</span>
            <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse" />
          </div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Sản Phẩm Mới
            </span>
          </h2>

          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
            Khám phá những xu hướng thời trang mới nhất với thiết kế độc đáo, chất lượng cao và phong cách trẻ trung
            năng động
          </p>

          <div className="flex items-center justify-center gap-2">
            <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" />
            <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
            <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
              <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-4 border-blue-300 border-t-transparent opacity-20"></div>
            </div>
            <p className="mt-4 text-gray-600 font-medium">Đang tải sản phẩm mới...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
              {shopItems.length > 0 ? (
                shopItems.map((item, index) => (
                  <div
                    key={item.product_id || index}
                    className="transform transition-all duration-500 opacity-0 animate-fadeInUp"
                    style={{
                      animationDelay: `${index * 100}ms`,
                      animationFillMode: "forwards",
                    }}
                  >
                    <Product shopItems={item} />
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-16">
                  <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
                    <i className="fas fa-box-open text-3xl text-gray-400"></i>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">Chưa có sản phẩm mới</h3>
                  <p className="text-gray-500">Hãy quay lại sau để khám phá những sản phẩm mới nhất!</p>
                </div>
              )}
            </div>

            {/* Enhanced CTA */}
            <div className="text-center">
              <Link
                to="/products"
                className="group inline-flex items-center gap-3 px-12 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-full text-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
              >
                <span>Xem tất cả sản phẩm</span>
                <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform duration-300"></i>
              </Link>
            </div>
          </>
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
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
        }
      `}</style>
    </section>
  )
}

export default NewArrivals
