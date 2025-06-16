import React, { useRef, useState, useEffect } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Link } from "react-router-dom";
import Product from "../ui/Product";
import axios from "axios";
import { API_URL } from "../../../../configs/varibles";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const Discount = () => {
  const [discountedProducts, setDiscountedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const sliderRef = useRef();

  useEffect(() => {
    const fetchDiscountedProducts = async () => {
      try {
        const response = await axios.get(`${API_URL}/product/promotion`);
        setDiscountedProducts(response.data);
      } catch (error) {
        console.error("Error fetching discounted products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDiscountedProducts();
  }, []);

  const settings = {
    dots: false,
    infinite: true,
    slidesToShow: 4,
    slidesToScroll: 1,
    autoplay: true,
    arrows: false, // Tắt arrow mặc định
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1
        }
      },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }
    ]
  };

  // Custom Arrow ngoài Slider
  const CustomArrow = ({ direction, onClick }) => (
    <button
      onClick={onClick}
      className={`z-10 flex items-center justify-center bg-gradient-to-r ${
        direction === "left"
          ? "from-pink-500 to-blue-500"
          : "from-blue-500 to-pink-500"
      } rounded-full w-12 h-12 shadow-lg hover:scale-110 transition absolute top-1/2 -translate-y-1/2 ${
        direction === "left" ? "left-0 -translate-x-1/2" : "right-0 translate-x-1/2"
      }`}
      aria-label={direction === "left" ? "Previous" : "Next"}
      style={{ zIndex: 20 }}
    >
      {direction === "left" ? (
        <FaChevronLeft className="text-white text-2xl" />
      ) : (
        <FaChevronRight className="text-white text-2xl" />
      )}
    </button>
  );

  return (
    <section className="py-14 bg-gradient-to-br from-gray-900 via-blue-950 to-gray-800 rounded-3xl shadow-2xl">
      <div className="max-w-7xl mx-auto px-2">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <img
              src="https://img.icons8.com/windows/48/fa314a/gift.png"
              alt="Discount Icon"
              className="w-10 h-10 drop-shadow"
            />
            <h2 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-blue-400 font-sans tracking-wide uppercase drop-shadow-lg">
              Sản phẩm giảm giá
            </h2>
          </div>
          <Link
            to="/products"
            className="px-8 py-2 bg-gradient-to-r from-pink-600 to-blue-700 hover:from-blue-700 hover:to-pink-600 text-white font-bold rounded-full text-base uppercase tracking-widest shadow-lg transition-all duration-200"
          >
            Xem tất cả
          </Link>
        </div>
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-10 w-10 border-b-4 border-pink-500"></div>
          </div>
        ) : (
          <div className="relative">
            {/* Custom Arrow */}
            <CustomArrow direction="left" onClick={() => sliderRef.current.slickPrev()} />
            <CustomArrow direction="right" onClick={() => sliderRef.current.slickNext()} />
            <Slider ref={sliderRef} {...settings}>
              {discountedProducts.length > 0 ? (
                discountedProducts.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="px-3 py-4 overflow-visible" // Thêm py-4 và overflow-visible
                  >
                    <div className="bg-white rounded-xl shadow-lg transition-transform hover:shadow-2xl hover:scale-102">
                      <Product shopItems={item} />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-300">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/4076/4076549.png"
                    alt="No discount products"
                    className="w-20 h-20 mx-auto mb-4 opacity-70"
                  />
                  Không có sản phẩm giảm giá nào.
                </div>
              )}
            </Slider>
          </div>
        )}
      </div>
    </section>
  );
};

export default Discount;

