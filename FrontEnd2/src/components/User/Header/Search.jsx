"use client"

import { useState, useEffect, useRef } from "react"
import axios from "axios"
import logo from "../../../assets/images/logo.png"
import { Link } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { setCartItems } from "../../../../redux/slices/cartslice"
import { debounce } from "lodash"
import { API_URL } from "../../../../configs/varibles"

const Search = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [user, setUser] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(false)
  const dispatch = useDispatch()
  const searchResultsRef = useRef(null)

  const cartDetail = useSelector((state) => state.cart.items?.cart?.cartDetail)
  const itemCount = cartDetail ? cartDetail.length : 0

  useEffect(() => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]

    if (token) {
      setIsLoggedIn(true)
      fetchUser()
      getCart()
    } else {
      setIsLoggedIn(false)
    }
  }, [])

  const getCart = async () => {
    try {
      const response = await axios.get(`${API_URL}/cart`, {
        withCredentials: true,
      })
      dispatch(setCartItems(response.data))
    } catch (error) {
      console.error("Error fetching cart:", error.message)
    }
  }

  const fetchUser = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) return

      const payload = JSON.parse(atob(token.split(".")[1]))
      const userId = payload.id

      const response = await axios.get(`${API_URL}/user/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      setUser(response.data)
    } catch (error) {
      console.error("Error fetching user:", error.message)
    }
  }

  const handleLogout = () => {
    document.cookie = "token=; path=/; max-age=0"
    setIsLoggedIn(false)
    window.location.href = "/login"
  }

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown)
  }

  const debouncedSearch = debounce(async (term) => {
    if (!term.trim()) {
      setSearchResults([])
      return
    }

    setLoading(true)
    try {
      const response = await axios.get(`${API_URL}/product/search?name=${term.trim()}`)
      setSearchResults(response.data)
    } catch (error) {
      console.error("Error fetching search results:", error.message)
      setSearchResults([])
    } finally {
      setLoading(false)
    }
  }, 500)

  useEffect(() => {
    debouncedSearch(searchTerm)
  }, [searchTerm])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchResultsRef.current && !searchResultsRef.current.contains(e.target)) {
        setSearchResults([])
      }
    }

    document.addEventListener("click", handleClickOutside)
    return () => {
      document.removeEventListener("click", handleClickOutside)
    }
  }, [])

  const closeDropdown = () => {
    setShowDropdown(false)
  }

  const resetSearchTerm = () => {
    setSearchTerm("")
    setSearchResults([])
  }

  return (
    <section className="py-6 bg-gradient-to-br from-white via-gray-50 to-blue-50 relative overflow-visible z-[90]">
      {/* Background decorations */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-gradient-to-br from-blue-100/30 to-purple-100/30 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-gradient-to-br from-pink-100/30 to-orange-100/30 rounded-full blur-2xl pointer-events-none"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-8">
          {/* Logo */}
          <Link className="w-48 lg:w-56 flex-shrink-0 group" to="/" onClick={resetSearchTerm}>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-200/50 to-purple-200/50 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300 opacity-0 group-hover:opacity-100"></div>
              <img
                src={logo || "/placeholder.svg"}
                alt="Logo"
                className="w-full h-auto relative z-10 drop-shadow-lg group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </Link>

          {/* Search Box */}
          <div className="relative flex-1 w-full max-w-2xl z-[95]">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300 opacity-0 group-hover:opacity-100"></div>
              <div className="relative bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300">
                <div className="flex items-center">
                  <div className="pl-6 pr-3">
                    <svg
                      className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Tìm kiếm sản phẩm yêu thích..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full py-4 pr-6 bg-transparent placeholder-gray-400 text-gray-700 focus:outline-none focus:placeholder-gray-300 transition-colors duration-300"
                  />
                </div>
              </div>
            </div>

            {/* Search Results */}
            {searchTerm && (
              <div
                ref={searchResultsRef}
                className="absolute w-full bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl mt-3 max-h-96 overflow-y-auto border border-white/50"
                style={{
                  zIndex: 99999,
                  position: "absolute",
                }}
              >
                {loading ? (
                  <div className="p-6 text-center">
                    <div className="inline-flex items-center gap-3 text-gray-500">
                      <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="font-medium">Đang tìm kiếm...</span>
                    </div>
                  </div>
                ) : searchResults.length > 0 ? (
                  <div className="p-2">
                    {searchResults.map((product) => (
                      <Link
                        key={product.product_id}
                        to={`/product/${product.product_id}`}
                        onClick={() => {
                          resetSearchTerm()
                          setSearchResults([])
                        }}
                        className="flex items-center gap-4 p-4 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-300 group"
                      >
                        <div className="relative flex-shrink-0">
                          <img
                            src={`${API_URL}/img/${product.detail[0]?.productImage?.img_url}`}
                            alt={product.product_name}
                            className="w-16 h-20 md:w-20 md:h-24 object-cover rounded-xl shadow-md group-hover:shadow-lg transition-shadow duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base md:text-lg font-semibold text-gray-800 line-clamp-2 group-hover:text-blue-600 transition-colors duration-300">
                            {product.product_name}
                          </h3>
                          <div className="mt-2 flex items-center gap-3">
                            <span className="text-lg font-bold text-red-500">
                              {product.price?.toLocaleString("vi-VN")}₫
                            </span>
                            {product.original_price && (
                              <span className="text-sm text-gray-400 line-through">
                                {product.original_price?.toLocaleString("vi-VN")}₫
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center">
                    <div className="text-gray-400 mb-2">
                      <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.291-1.1-5.7-2.836"
                        />
                      </svg>
                    </div>
                    <p className="text-gray-500 font-medium">Không tìm thấy sản phẩm nào</p>
                    <p className="text-sm text-gray-400 mt-1">Thử tìm kiếm với từ khóa khác</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Icons */}
          <div className="flex items-center gap-4 lg:gap-6 relative z-[95]">
            {isLoggedIn && user ? (
              <div className="relative group">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-md opacity-0 group-hover:opacity-75 transition-opacity duration-300"></div>
                  <img
                    src={user.avatar ? `${API_URL}/avatar/${user.avatar}` : `${API_URL}/img/default-avatar.png`}
                    alt="User Avatar"
                    className="relative w-12 h-12 rounded-full cursor-pointer border-3 border-white shadow-lg group-hover:scale-110 transition-transform duration-300"
                    onClick={toggleDropdown}
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full"></div>
                </div>
                {showDropdown && (
                  <div
                    className="absolute right-0 mt-3 bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl min-w-[200px] py-3 border border-white/50 animate-in slide-in-from-top-2 duration-200"
                    style={{
                      zIndex: 99998,
                      position: "absolute",
                    }}
                  >
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-semibold text-gray-800">{user.name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                    <Link
                      to="/account"
                      className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200"
                      onClick={closeDropdown}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      <span className="font-medium">Tài khoản của tôi</span>
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout()
                        closeDropdown()
                      }}
                      className="flex items-center gap-3 w-full px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 hover:text-red-600 transition-all duration-200"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                      <span className="font-medium">Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="group">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-md opacity-0 group-hover:opacity-75 transition-opacity duration-300"></div>
                  <div className="relative w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                </div>
              </Link>
            )}

            <Link to="/favorite" className="group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-pink-400 to-red-400 rounded-full blur-md opacity-0 group-hover:opacity-75 transition-opacity duration-300"></div>
                <div className="relative w-12 h-12 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </div>
              </div>
            </Link>

            <Link to="/cart" className="group relative">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full blur-md opacity-0 group-hover:opacity-75 transition-opacity duration-300"></div>
                <div className="relative w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                    />
                  </svg>
                </div>
                {itemCount > 0 && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-orange-400 to-red-400 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg animate-pulse">
                    {itemCount}
                  </div>
                )}
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Search
