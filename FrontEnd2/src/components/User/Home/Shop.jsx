"use client"

import { useState, useEffect, useRef } from "react"
import Slider from "react-slick"
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"
import Product from "../ui/Product"
import axios from "axios"
import { API_URL } from "../../../../configs/varibles"
import hot from "../../../../public/images/promotional.png"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faChevronLeft, faChevronRight, faStar, faTrophy } from "@fortawesome/free-solid-svg-icons"

const Shop = () => {
  const [shopItems, setShopItems] = useState([])
  const [loading, setLoading] = useState(true)
  const sliderRef = useRef()

  const settings = {
    dots: false,
    infinite: true,
    slidesToShow: 4,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3500,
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

  useEffect(() => {
    const fetchHotProducts = async () => {
      try {
        const response = await axios.get(`${API_URL}/product/feature`)
        setShopItems(response.data)
      } catch (error) {
        console.error("Error fetching hot products:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchHotProducts()
  }, [])

  const CustomArrow = ({ direction, onClick }) => (
    <button
      onClick={onClick}
      className={`absolute top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-14 h-14 bg-gradient-to-r ${
        direction === "left"
          ? "from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600"
          : "from-orange-500 to-yellow-400 hover:from-orange-600 hover:to-yellow-500"
      } rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 ${
        direction === "left" ? "left-0 -translate-x-1/2" : "right-0 translate-x-1/2"
      }`}
      aria-label={direction === "left" ? "Previous" : "Next"}
    >
      <FontAwesomeIcon icon={direction === "left" ? faChevronLeft : faChevronRight} className="text-xl text-white" />
    </button>
  )

  return (
    <section className="py-16 bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 rounded-3xl shadow-xl relative overflow-hidden">
      {/* Enhanced Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-64 h-64 bg-yellow-200/30 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute top-40 right-32 w-48 h-48 bg-orange-200/30 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute bottom-32 left-40 w-56 h-56 bg-red-200/30 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-20 right-20 w-40 h-40 bg-pink-200/30 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "0.5s" }}
        />
      </div>

      {/* Floating Elements */}
      <div
        className="absolute top-10 right-10 text-yellow-400/20 text-6xl animate-bounce"
        style={{ animationDelay: "0s", animationDuration: "3s" }}
      >
        <FontAwesomeIcon icon={faStar} />
      </div>
      <div
        className="absolute bottom-10 left-10 text-orange-400/20 text-5xl animate-bounce"
        style={{ animationDelay: "1s", animationDuration: "3s" }}
      >
        <FontAwesomeIcon icon={faTrophy} />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Enhanced Header */}
        <div className="flex flex-col lg:flex-row justify-between items-center mb-12 gap-6">
          <div className="text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-4 mb-4">
              <div className="relative">
                <img src={hot || "/placeholder.svg"} alt="Promotional" className="w-16 h-16 drop-shadow-lg" />
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center animate-pulse">
                  <FontAwesomeIcon icon={faStar} className="text-xs text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
                  Sản Phẩm Nổi Bật
                </h2>
                <p className="text-orange-700 text-lg font-medium">⭐ Được yêu thích nhất - Bán chạy số 1</p>
              </div>
            </div>

            <div className="hidden lg:block">
              <p className="text-gray-700 text-lg max-w-2xl leading-relaxed">
                Khám phá những sản phẩm được khách hàng yêu thích và đánh giá cao nhất. Chất lượng đã được kiểm chứng
                qua thời gian.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="/products"
              className="group px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
            >
              <span>Xem tất cả</span>
              <FontAwesomeIcon
                icon={faChevronRight}
                className="ml-2 group-hover:translate-x-1 transition-transform duration-300"
              />
            </a>
          </div>
        </div>

        {/* Products Carousel */}
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-500 border-t-transparent"></div>
              <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-4 border-orange-300 border-t-transparent opacity-20"></div>
            </div>
            <p className="mt-4 text-gray-700 font-medium">Đang tải sản phẩm nổi bật...</p>
          </div>
        ) : (
          <div className="relative">
            <CustomArrow direction="left" onClick={() => sliderRef.current?.slickPrev()} />
            <CustomArrow direction="right" onClick={() => sliderRef.current?.slickNext()} />

            <div className="mx-8">
              <Slider ref={sliderRef} {...settings}>
                {shopItems.length > 0 ? (
                  shopItems.map((item, index) => (
                    <div key={item.product_id || index} className="px-3 py-4">
                      <div className="relative">
                        {/* Bestseller Badge */}
                        <div className="absolute -top-2 -right-2 z-30 bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                          <FontAwesomeIcon icon={faTrophy} className="mr-1" />
                          BESTSELLER
                        </div>

                        {/* Rating Badge */}
                        {/* <div className="absolute -top-2 -left-2 z-30 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg">
                          <FontAwesomeIcon icon={faStar} className="mr-1" />
                          4.8
                        </div> */}

                        <Product shopItems={item} />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-full flex items-center justify-center">
                      <FontAwesomeIcon icon={faTrophy} className="text-3xl text-orange-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">Chưa có sản phẩm nổi bật</h3>
                    <p className="text-gray-600">Hãy quay lại sau để khám phá những sản phẩm hot nhất!</p>
                  </div>
                )}
              </Slider>
            </div>
          </div>
        )}

        {/* Stats Section */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: faTrophy, number: "1000+", label: "Sản phẩm bán chạy" },
            { icon: faStar, number: "4.8/5", label: "Đánh giá trung bình" },
            { icon: faChevronRight, number: "50K+", label: "Khách hàng hài lòng" },
            { icon: faChevronRight, number: "24/7", label: "Hỗ trợ khách hàng" },
          ].map((stat, index) => (
            <div key={index} className="text-center p-4 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg">
              <FontAwesomeIcon icon={stat.icon} className="text-2xl text-orange-500 mb-2" />
              <div className="text-2xl font-bold text-gray-800">{stat.number}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Shop
