import { useState, useEffect } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const images = [
  // "/images/banner_home.jpg",
  "/images/banner_home2.jpg",
  "/images/banner_home2.jpg",
  "/images/banner_home2.jpg",
  
];

const Banner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const settings = {
    dots: true,
    infinite: true,
    autoplay: true,
    autoplaySpeed: 4000,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
    fade: true,
    beforeChange: (current, next) => setCurrentSlide(next),
    customPaging: (i) => (
      <div className={`w-3 h-3 rounded-full transition-all duration-300 ${
        i === currentSlide ? "bg-white scale-125" : "bg-white/50"
      }`} />
    ),
    dotsClass: "slick-dots !bottom-8 !flex !justify-center !gap-4",
    responsive: [
      {
        breakpoint: 640,
        settings: { 
          arrows: false,
          autoplaySpeed: 3000
        }
      }
    ]
  };

  return (
    <div className="relative w-full overflow-hidden mb-12 rounded-3xl shadow-2xl">
      <Slider {...settings}>
        {images.map((src, index) => (
          <div key={index} className="relative">
            <div className="aspect-[21/9] md:aspect-[16/7] lg:aspect-[21/8]">
              <img
                src={src || "/placeholder.svg"}
                alt={`Banner ${index + 1}`}
                className="w-full h-full object-cover"
                loading={index === 0 ? "eager" : "lazy"}
              />
              
              {/* Enhanced Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>

              {/* Content */}
              <div className="absolute inset-0 flex flex-col justify-center items-start px-8 md:px-16 lg:px-24">
                <div className="max-w-3xl">
                  {/* Main Title */}
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white mb-4 leading-tight">
                    <span className="bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
                      Zwear
                    </span>
                    <br />
                    <span className="text-white">Streetwear</span>
                  </h1>

                  {/* Subtitle */}
                  <p className="text-xl md:text-2xl lg:text-3xl text-gray-200 mb-8 font-medium">
                    Cá tính & Đậm chất riêng
                  </p>

                  {/* Description */}
                  <p className="text-lg text-gray-300 mb-10 max-w-2xl leading-relaxed hidden md:block">
                    Khám phá bộ sưu tập streetwear độc đáo với thiết kế hiện đại, 
                    chất lượng cao và phong cách trẻ trung năng động.
                  </p>

                  {/* CTA Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <a
                      href="/products"
                      className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-full text-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                    >
                      Xem bộ sưu tập
                      <i className="fas fa-arrow-right ml-2"></i>
                    </a>
                    <a
                      href="/about"
                      className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white hover:bg-white hover:text-gray-900 font-bold rounded-full text-lg transition-all duration-300 transform hover:scale-105"
                    >
                      Tìm hiểu thêm
                    </a>
                  </div>
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-3xl animate-pulse hidden lg:block" />
              <div className="absolute bottom-20 right-20 w-24 h-24 bg-blue-400/20 rounded-full blur-2xl animate-pulse hidden lg:block" />
            </div>
          </div>
        ))}
      </Slider>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-white/20">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
          style={{ width: `${((currentSlide + 1) / images.length) * 100}%` }}
        />
      </div>
    </div>
  );
};

export default Banner;
