import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Product from "../ui/Product";
import { FaArrowLeft, FaArrowRight, FaFilter } from 'react-icons/fa';
import Loading from "../ui/Loading";
import { API_URL } from "../../../../configs/varibles";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage] = useState(12);
  const [priceOption, setPriceOption] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, categoryRes] = await Promise.all([
          axios.get(`${API_URL}/product`),
          axios.get(`${API_URL}/category`),
        ]);
        setProducts(productRes.data);
        setCategories(categoryRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredProducts = [...products]
    .filter((product) => {
      const isCategoryMatch = selectedCategory ? product.category_id === selectedCategory : true;
      const isNotHidden = product.is_hidden === 0;
      return isCategoryMatch && isNotHidden;
    })
    .sort((a, b) => {
      const priceA = a.price_promotion || a.price;
      const priceB = b.price_promotion || b.price;
      if (priceOption === "low") {
        return priceA - priceB;
      } else if (priceOption === "high") {
        return priceB - priceA;
      }
      return 0;
    });

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return <Loading />;
  }

  const FilterSection = () => (
    <div className={`filter-container bg-white p-6 rounded-2xl shadow-xl border border-blue-100 ${showFilters ? 'block' : 'hidden md:block'}`}>
      <h3 className="text-2xl font-bold mb-8 text-blue-700 flex items-center gap-2">
        <FaFilter className="text-blue-500" /> Bộ lọc sản phẩm
      </h3>
      <div className="space-y-8">
        {/* Category Filter */}
        <div>
          <label htmlFor="category" className="block text-base font-semibold text-gray-700 mb-2">
            Danh mục
          </label>
          <select
            id="category"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
          >
            <option value="">Tất cả</option>
            {categories.map((category) => (
              <option key={category.category_id} value={category.category_id}>
                {category.category_name}
              </option>
            ))}
          </select>
        </div>
        {/* Price Filter */}
        <div>
          <label htmlFor="price" className="block text-base font-semibold text-gray-700 mb-2">
            Giá
          </label>
          <select
            id="price"
            value={priceOption}
            onChange={(e) => {
              setPriceOption(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
          >
            <option value="all">Tất cả</option>
            <option value="low">Giá thấp đến cao</option>
            <option value="high">Giá cao đến thấp</option>
          </select>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-gradient-to-br from-blue-50 to-pink-50 min-h-screen py-10">
      <div className="container mx-auto px-2 md:px-6">
        {/* Mobile Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="md:hidden w-full mb-4 p-3 bg-gradient-to-r from-blue-600 to-pink-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow"
        >
          <FaFilter />
          {showFilters ? 'Ẩn bộ lọc' : 'Hiện bộ lọc'}
        </button>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters */}
          <div className="md:w-1/4">
            <FilterSection />
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
              <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Tất cả Sản phẩm</h2>
              <span className="text-gray-600 text-lg bg-white px-4 py-2 rounded-full shadow">
                {filteredProducts.length} sản phẩm
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-lg mx-auto mt-16">
                <img
                  src="https://cdn-icons-png.flaticon.com/512/4076/4076549.png"
                  alt="No products"
                  className="w-24 h-24 mx-auto mb-4 opacity-70"
                />
                <p className="text-gray-600 mb-4 text-lg">Không có sản phẩm nào phù hợp</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {currentProducts.map((product) => (
                    <div
                      key={product.product_id}
                      className="transition-transform hover:-translate-y-2 hover:shadow-2xl rounded-2xl bg-white"
                    >
                      <Product shopItems={product} />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex justify-center items-center gap-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-3 rounded-full bg-white border shadow hover:bg-blue-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FaArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="flex gap-2">
                      {[...Array(totalPages)].map((_, index) => (
                        <button
                          key={index + 1}
                          onClick={() => handlePageChange(index + 1)}
                          className={`w-10 h-10 rounded-full font-bold transition
                            ${currentPage === index + 1
                              ? 'bg-gradient-to-r from-blue-600 to-pink-500 text-white shadow'
                              : 'bg-white border hover:bg-blue-50 text-blue-700'
                            }`}
                        >
                          {index + 1}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-3 rounded-full bg-white border shadow hover:bg-blue-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FaArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;