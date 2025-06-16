"use client"

import { useRef, useState, useEffect } from "react"
import Slider from "react-slick"
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"
import { Link } from "react-router-dom"
import Product from "../ui/Product"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faChevronLeft, faChevronRight, faPercent, faFire } from "@fortawesome/free-solid-svg-icons"

const Discount = () => {
  const [discountedProducts, setDiscountedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const sliderRef = useRef()

  useEffect(() => {
    const fetchDiscountedProducts = async () => {
      try {
        const response = await axios.get(`${API_URL}/product/promotion`)
        setDiscountedProducts(response.data)
      } catch (error) {
        console.error("Error fetching discounted products:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchDiscountedProducts()
  }, [])

  const settings = {
    dots: false,
    infinite: true,
    slidesToShow: 4,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: false,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  }

  const CustomArrow = ({ direction, onClick }) => (
    <button
      onClick={onClick}
      className={`absolute top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-14 h-14 bg-white/90 backdrop-blur-sm hover:bg-white rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 ${
        direction === "left" ? "left-0 -translate-x-1/2" : "right-0 translate-x-1/2"
      }`}
      aria-label={direction === "left" ? "Previous" : "Next"}
    >
      <FontAwesomeIcon icon={direction === "left" ? faChevronLeft : faChevronRight} className="text-xl text-gray-700" />
    </button>
  )

  return (
    <section className="py-16 bg-gradient-to-br from-red-900 via-purple-900 to-blue-900 rounded-3xl shadow-2xl relative overflow-hidden">
      {/* Enhanced Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-40 h-40 bg-red-500/20 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute top-32 right-20 w-32 h-32 bg-pink-500/20 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute bottom-20 left-32 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-10 right-10 w-36 h-36 bg-blue-500/20 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "0.5s" }}
        />
      </div>

      {/* Animated Grid Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Enhanced Header */}
        <div className="flex flex-col lg:flex-row justify-between items-center mb-12 gap-6">
          <div className="text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-4 mb-4">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-xl">
                  <FontAwesomeIcon icon={faPercent} className="text-2xl text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                  <FontAwesomeIcon icon={faFire} className="text-xs text-red-600" />
                </div>
              </div>
              <div>
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-2">Giảm Giá Đặc Biệt</h2>
                <p className="text-red-200 text-lg font-medium">🔥 Tiết kiệm đến 50% - Số lượng có hạn!</p>
              </div>
            </div>

            <div className="hidden lg:block">
              <p className="text-gray-300 text-lg max-w-2xl leading-relaxed">
                Đừng bỏ lỡ cơ hội sở hữu những sản phẩm chất lượng cao với mức giá ưu đãi đặc biệt. Chương trình có thời
                hạn, hãy nhanh tay đặt hàng!
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/products"
              className="group px-8 py-4 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-bold rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
            >
              <span>Xem tất cả</span>
              <FontAwesomeIcon
                icon={faChevronRight}
                className="ml-2 group-hover:translate-x-1 transition-transform duration-300"
              />
            </Link>
          </div>
        </div>

        {/* Products Carousel */}
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-red-500 border-t-transparent"></div>
              <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-4 border-red-300 border-t-transparent opacity-20"></div>
            </div>
            <p className="mt-4 text-white font-medium">Đang tải ưu đãi đặc biệt...</p>
          </div>
        ) : (
          <div className="relative">
            <CustomArrow direction="left" onClick={() => sliderRef.current?.slickPrev()} />
            <CustomArrow direction="right" onClick={() => sliderRef.current?.slickNext()} />

            <div className="mx-8">
              <Slider ref={sliderRef} {...settings}>
                {discountedProducts.length > 0 ? (
                  discountedProducts.map((item, index) => (
                    <div key={item.product_id || index} className="px-3 py-4">
                      <div className="relative">
                        {/* Hot Sale Badge */}
                        <div className="absolute -top-2 -right-2 z-30 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-bounce">
                          🔥 HOT SALE
                        </div>
                        <Product shopItems={item} />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-white/10 rounded-full flex items-center justify-center">
                      <FontAwesomeIcon icon={faPercent} className="text-3xl text-white/50" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">Chưa có sản phẩm giảm giá</h3>
                    <p className="text-gray-300">Hãy quay lại sau để không bỏ lỡ những ưu đãi hấp dẫn!</p>
                  </div>
                )}
              </Slider>
            </div>
          </div>
        )}

        {/* Countdown Timer (Optional) */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-4 px-8 py-4 bg-white/10 backdrop-blur-sm rounded-full">
            <FontAwesomeIcon icon={faFire} className="text-2xl text-yellow-400" />
            <span className="text-white font-bold text-lg">Ưu đãi có thời hạn - Nhanh tay đặt hàng!</span>
            <FontAwesomeIcon icon={faFire} className="text-2xl text-yellow-400" />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Discount
