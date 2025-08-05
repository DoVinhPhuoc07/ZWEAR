"use client"

import Slider from "react-slick"
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"
import Product from "../ui/Product"
import { useState, useEffect } from "react"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowRight, faStar } from "@fortawesome/free-solid-svg-icons"
import { useNavigate } from "react-router-dom"

// Nhận categoryId và currentProductId làm prop
const RelateProduct = ({ categoryId, currentProductId }) => {
  const [shopItems, setShopItems] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate() // Thêm hook này

  const settings = {
    dots: true,
    infinite: true,
    slidesToShow: 4,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    pauseOnHover: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          dots: true,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          dots: true,
        },
      },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          dots: true,
        },
      },
    ],
  }

  useEffect(() => {
    const fetchRelatedProducts = async () => {
      if (!categoryId) {
        setLoading(false)
        return
      }
      try {
        const response = await axios.get(`${API_URL}/product/category/${categoryId}`)
        // SỬA: Lọc bỏ sản phẩm hiện tại dựa trên currentProductId
        const filteredItems = response.data.filter((item) => item.product_id !== Number(currentProductId))
        setShopItems(filteredItems)
      } catch (error) {
        console.error("Error fetching related products by category:", error)
        setShopItems([])
      } finally {
        setLoading(false)
      }
    }
    fetchRelatedProducts()
  }, [categoryId, currentProductId]) // SỬA: Thêm currentProductId vào dependency array

  return (
    <section className="bg-white rounded-3xl shadow-xl p-8">
      <div className="container mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl">
              <FontAwesomeIcon icon={faStar} className="text-white text-xl" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Sản phẩm liên quan</h2>
              <p className="text-gray-600">Khám phá thêm những sản phẩm tương tự</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
            <span className="hidden sm:inline">Xem tất cả</span>
            <FontAwesomeIcon icon={faArrowRight} />
          </button>
        </div>

        {/* Products Slider */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-gray-200 aspect-square rounded-2xl mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="relative">
            {shopItems.length > 0 ? (
              <Slider {...settings}>
                {shopItems.map((item, index) => (
                  <div key={item.product_id || index} className="px-3">
                    <div
                      className="transform transition-transform duration-300 hover:scale-105"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        if (item.product_id !== currentProductId) {
                          window.location.href = `/product/${item.product_id}` // ép reload trang khi click
                        }
                      }}
                    >
                      <Product shopItems={item} />
                    </div>
                  </div>
                ))}
              </Slider>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">📦</div>
                <p className="text-gray-500 text-lg">Không có sản phẩm liên quan</p>
                <p className="text-gray-400">Vui lòng quay lại sau</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default RelateProduct
