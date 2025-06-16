import { useState, useEffect, useRef } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Product from "../ui/Product";
import axios from "axios";
import { API_URL } from "../../../../configs/varibles";
import hot from "../../../../public/images/promotional.png";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const Shop = () => {
  const [shopItems, setShopItems] = useState([]);
  const sliderRef = useRef();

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

  useEffect(() => {
    const fetchHotProducts = async () => {
      try {
        const response = await axios.get(`${API_URL}/product/feature`);
        setShopItems(response.data);
      } catch (error) {
        console.error("Error fetching hot products:", error);
      }
    };

    fetchHotProducts();
  }, []);

  // Custom Arrow ngoài Slider
  const CustomArrow = ({ direction, onClick }) => (
    <button
      onClick={onClick}
      className={`z-10 flex items-center justify-center bg-gradient-to-r ${
        direction === "left"
          ? "from-yellow-400 to-pink-500"
          : "from-pink-500 to-yellow-400"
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
    <section className="py-12 bg-gradient-to-br from-gray-900 via-blue-950 to-gray-800 rounded-3xl shadow-2xl">
      <div className="max-w-7xl mx-auto px-2">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <img src={hot} alt="Promotional" className="w-10 h-10 drop-shadow" />
            <h2 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-500 font-sans tracking-wide uppercase drop-shadow-lg">
              Sản phẩm nổi bật
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/products"
              className="px-8 py-2 bg-gradient-to-r from-yellow-400 to-pink-500 hover:from-pink-500 hover:to-yellow-400 text-white font-bold rounded-full text-base uppercase tracking-widest shadow-lg transition-all duration-200"
            >
              Xem tất cả
            </a>
          </div>
        </div>
        <div className="relative">
          {/* Custom Arrow */}
          <CustomArrow direction="left" onClick={() => sliderRef.current.slickPrev()} />
          <CustomArrow direction="right" onClick={() => sliderRef.current.slickNext()} />
          <Slider ref={sliderRef} {...settings}>
            {shopItems.map((item, index) => (
              <div key={index} className="px-3 py-4 overflow-visible">
                <div className="bg-white rounded-xl shadow-lg transition-transform hover:shadow-2xl hover:scale-102">
                  <Product shopItems={item} />
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
};

export default Shop;
