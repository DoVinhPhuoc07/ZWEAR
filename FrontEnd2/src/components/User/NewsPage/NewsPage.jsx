import React, { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import { FaEye, FaUser, FaCalendarAlt, FaSearch, FaNewspaper, FaArrowRight } from "react-icons/fa";
import { API_URL } from "../../../../configs/varibles";

const NewsPage = () => {
    const [newsArticles, setNewsArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filteredArticles, setFilteredArticles] = useState([]);

    useEffect(() => {
        fetch(`${API_URL}/news`)
            .then(response => response.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setNewsArticles(data);
                    setFilteredArticles(data);
                } else {
                    console.error("API trả về dữ liệu không phải là mảng:", data);
                    setNewsArticles([]);
                    setFilteredArticles([]);
                }
            })
            .catch(error => {
                console.error("Lỗi khi lấy dữ liệu tin tức:", error);
                setNewsArticles([]);
                setFilteredArticles([]);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        const filtered = newsArticles.filter(article =>
            article.title_news.toLowerCase().includes(searchTerm.toLowerCase()) ||
            article.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
            article.author.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredArticles(filtered);
    }, [searchTerm, newsArticles]);

    const handleIncrementViews = (id) => {
        if (loading === id) return;

        fetch(`${API_URL}/news/increment-views/${id}`, { method: 'PATCH' })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Lỗi khi cập nhật lượt xem");
                }
                return response.json();
            })
            .then(data => {
                console.log("Lượt xem đã được cập nhật", data);
                // Update local state
                setNewsArticles(prev => 
                    prev.map(article => 
                        article.id === id 
                            ? { ...article, views: article.views + 1 }
                            : article
                    )
                );
            })
            .catch(error => console.error("Lỗi khi cập nhật lượt xem", error));
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-xl text-gray-600">Đang tải tin tức...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="flex items-center justify-center mb-6">
                        <FaNewspaper className="text-5xl mr-4" />
                        <h1 className="text-5xl md:text-6xl font-bold">Tin tức</h1>
                    </div>
                    <p className="text-xl md:text-2xl opacity-90 max-w-3xl mx-auto">
                        Cập nhật những tin tức mới nhất và thông tin hữu ích từ chúng tôi
                    </p>
                </div>
            </div>

            {/* Search Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
                <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-8 shadow-xl border border-white/20">
                    <div className="relative max-w-2xl mx-auto">
                        <FaSearch className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm tin tức..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-16 pr-6 py-4 border-2 border-gray-200 rounded-xl shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 text-lg"
                        />
                    </div>
                    <div className="text-center mt-4">
                        <span className="text-gray-600">
                            {filteredArticles.length} tin tức được tìm thấy
                        </span>
                    </div>
                </div>
            </div>

            {/* News Grid */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {filteredArticles.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-12 shadow-xl border border-white/20 max-w-lg mx-auto">
                            <FaNewspaper className="text-6xl text-gray-400 mx-auto mb-6" />
                            <h3 className="text-2xl font-bold text-gray-700 mb-4">Không có tin tức nào</h3>
                            <p className="text-gray-600">
                                {searchTerm ? "Không tìm thấy tin tức phù hợp với từ khóa tìm kiếm" : "Hiện tại chưa có tin tức nào được đăng"}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredArticles.map((article, index) => (
                            <article 
                                key={article.id} 
                                className="group bg-white/70 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
                                style={{
                                    animationDelay: `${index * 100}ms`
                                }}
                            >
                                <div className="relative overflow-hidden">
                                    <img 
                                        src={article.image_news ? `${API_URL}/img/${article.image_news}` : '/placeholder.svg?height=300&width=400'} 
                                        alt={article.title_news} 
                                        className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110" 
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                </div>
                                
                                <div className="p-6">
                                    <h2 className="text-xl font-bold mb-3 text-gray-800 line-clamp-2 group-hover:text-blue-600 transition-colors duration-300">
                                        {article.title_news}
                                    </h2>
                                    
                                    <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed">
                                        {article.summary}
                                    </p>
                                    
                                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                                        <div className="flex items-center">
                                            <FaUser className="mr-2 text-blue-500" />
                                            <span>{article.author}</span>
                                        </div>
                                        <div className="flex items-center">
                                            <FaEye className="mr-2 text-purple-500" />
                                            <span>{article.views} lượt xem</span>
                                        </div>
                                    </div>
                                    
                                    {article.created_at && (
                                        <div className="flex items-center text-sm text-gray-500 mb-4">
                                            <FaCalendarAlt className="mr-2 text-pink-500" />
                                            <span>{formatDate(article.created_at)}</span>
                                        </div>
                                    )}
                                    
                                    <Link 
                                        to={`/news/${article.id}`} 
                                        onClick={() => handleIncrementViews(article.id)}
                                        className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                                    >
                                        Đọc thêm
                                        <FaArrowRight className="ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>

            {/* Decorative Elements */}
            <div className="fixed top-20 left-10 w-20 h-20 bg-blue-200 rounded-full opacity-20 animate-pulse pointer-events-none"></div>
            <div className="fixed top-40 right-20 w-16 h-16 bg-purple-200 rounded-full opacity-20 animate-pulse delay-1000 pointer-events-none"></div>
            <div className="fixed bottom-20 left-20 w-24 h-24 bg-pink-200 rounded-full opacity-20 animate-pulse delay-2000 pointer-events-none"></div>
        </div>
    );  
};

export default NewsPage;
