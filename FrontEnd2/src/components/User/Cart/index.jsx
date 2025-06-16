import axios from "axios";
import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { updateCartDetail, setCartItems } from '../../../../redux/slices/cartslice';
import { setSelectedItems } from '../../../../redux/slices/orderslice';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faShoppingCart } from '@fortawesome/free-solid-svg-icons';
import { toast, Toaster } from 'react-hot-toast';
import { API_URL } from "../../../../configs/varibles";

const Cart = () => {
  const [cart, setCart] = useState({ cartDetail: [] });
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const reduxSelectedProducts = useSelector((state) => state.order.selectedItems);

  useEffect(() => {
    setSelectedProducts(reduxSelectedProducts || []);
  }, [reduxSelectedProducts]);

  useEffect(() => {
    const getCart = async () => {
      try {
        const response = await axios.get(`${API_URL}/cart`, { withCredentials: true });
        setCart(response.data.cart || { cartDetail: [] });
      } catch (error) {
        toast.error(error.response?.data?.message || "Không thể tải giỏ hàng!");
      } finally {
        setLoading(false);
      }
    };
    getCart();
  }, []);

  const handleCheckboxChange = (cartDetail) => {
    setSelectedProducts((prevSelected) => {
      const isAlreadySelected = prevSelected.some(
        (product) => product.cart_detail_id === cartDetail.cart_detail_id
      );
      const updatedSelectedProducts = isAlreadySelected
        ? prevSelected.filter(
            (product) => product.cart_detail_id !== cartDetail.cart_detail_id
          )
        : [
            ...prevSelected,
            {
              cart_detail_id: cartDetail.cart_detail_id,
              product_detail_id: cartDetail.product_detail_id,
              product_name: cartDetail.ProductDetail?.product?.product_name || '',
              price: cartDetail.ProductDetail?.product?.price || 0,
              quantity: cartDetail.quantity || 1,
              size: cartDetail.ProductDetail?.size?.size_name,
              color: cartDetail.ProductDetail?.color?.color_name,
              img_url: cartDetail.ProductDetail?.productImage?.img_url || '',
            },
          ];
      dispatch(setSelectedItems(updatedSelectedProducts));
      return updatedSelectedProducts;
    });
  };

  const handleSelectAll = () => {
    const isAllSelected = cart.cartDetail.length > 0 &&
      selectedProducts.length === cart.cartDetail.length;
    const updatedSelectedProducts = isAllSelected
      ? []
      : cart.cartDetail.map((cartDetail) => ({
          cart_detail_id: cartDetail.cart_detail_id,
          product_detail_id: cartDetail.product_detail_id,
          product_name: cartDetail.ProductDetail?.product?.product_name || '',
          price: cartDetail.ProductDetail?.product?.price || 0,
          quantity: cartDetail.quantity || 1,
          size: cartDetail.ProductDetail?.size?.size_name || '',
          color: cartDetail.ProductDetail?.color?.color_name || '',
          img_url: cartDetail.ProductDetail?.productImage?.img_url || '',
        }));
    setSelectedProducts(updatedSelectedProducts);
    dispatch(setSelectedItems(updatedSelectedProducts));
  };

  const handleQuantityChange = async (product_detail_id, action) => {
    try {
      const endpoint = action === 'increase' ? 'increase' : 'decrease';
      await axios.put(
        `${API_URL}/cart/${endpoint}`,
        { product_detail_id },
        { withCredentials: true }
      );
      setCart((prevCart) => ({
        ...prevCart,
        cartDetail: prevCart.cartDetail.map((item) =>
          item.ProductDetail.product_detail_id === product_detail_id
            ? {
                ...item,
                quantity:
                  action === 'increase'
                    ? item.quantity + 1
                    : Math.max(1, item.quantity - 1),
              }
            : item
        ),
      }));
      setSelectedProducts((prev) =>
        prev.map((product) =>
          product.product_detail_id === product_detail_id
            ? {
                ...product,
                quantity:
                  action === 'increase'
                    ? product.quantity + 1
                    : Math.max(1, product.quantity - 1),
              }
            : product
        )
      );
    } catch (error) {
      toast.error("Lỗi cập nhật số lượng!");
    }
  };

  const handleRemove = async (product_detail_id) => {
    try {
      await axios.delete(`${API_URL}/cart/${product_detail_id}`, {
        data: { product_detail_id },
        withCredentials: true,
      });
      setCart((prevCart) => ({
        ...prevCart,
        cartDetail: prevCart.cartDetail.filter(
          (item) => item.ProductDetail.product_detail_id !== product_detail_id
        ),
      }));
      setSelectedProducts((prev) =>
        prev.filter((product) => product.product_detail_id !== product_detail_id)
      );
      toast.success("Đã xóa sản phẩm khỏi giỏ hàng!");
    } catch (error) {
      toast.error("Lỗi khi xóa sản phẩm!");
    }
  };

  const totalPrice = selectedProducts.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <span className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mb-4"></span>
        <p className="text-lg text-gray-600">Đang tải giỏ hàng...</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-pink-50 min-h-screen py-10">
      <div className="container mx-auto px-2 md:px-6">
        <div className="flex items-center mb-8">
          <FontAwesomeIcon icon={faShoppingCart} className="text-3xl text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">Giỏ hàng của bạn</h1>
        </div>
        {cart.cartDetail.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-10 text-center max-w-lg mx-auto">
            <img
              src="https://cdn-icons-png.flaticon.com/512/2038/2038854.png"
              alt="Empty cart"
              className="w-24 h-24 mx-auto mb-4 opacity-70"
            />
            <p className="text-gray-600 mb-4 text-lg">Giỏ hàng của bạn đang trống</p>
            <button
              onClick={() => navigate('/')}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items */}
            <div className="lg:w-3/4">
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <table className="w-full hidden md:table">
                  <thead>
                    <tr className="bg-blue-50">
                      <th className="p-4 text-center">
                        <input
                          type="checkbox"
                          onChange={handleSelectAll}
                          checked={
                            cart.cartDetail.length > 0 &&
                            selectedProducts.length === cart.cartDetail.length
                          }
                          className="w-5 h-5 accent-blue-600"
                        />
                      </th>
                      <th className="p-4 text-center font-semibold text-gray-700 w-[350px]">Sản phẩm</th>
                      <th className="p-4 text-center font-semibold text-gray-700">Số lượng</th>
                      <th className="p-4 text-center font-semibold text-gray-700">Tổng cộng</th>
                      <th className="p-4 text-center font-semibold text-gray-700">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.cartDetail.map((item) => (
                      <tr key={item.cart_detail_id} className="border-t hover:bg-blue-50 transition">
                        <td className="p-4 text-center">
                          <input
                            type="checkbox"
                            checked={selectedProducts.some(
                              (product) => product.cart_detail_id === item.cart_detail_id
                            )}
                            onChange={() => handleCheckboxChange(item)}
                            className="w-5 h-5 accent-blue-600"
                          />
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-4">
                            <img
                              src={`${API_URL}/img/${item.ProductDetail.productImage?.img_url}`}
                              alt={item.ProductDetail.product.product_name}
                              className="w-16 h-16 object-cover rounded-lg border"
                            />
                            <div>
                              <h3 className="font-semibold text-gray-900">{item.ProductDetail.product.product_name}</h3>
                              <div className="text-sm text-gray-500">
                                {item.ProductDetail.color.color_name} - {item.ProductDetail.size.size_name}
                              </div>
                              <div className="text-blue-600 font-bold">
                                {item.ProductDetail.product.price.toLocaleString()}₫
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleQuantityChange(item.ProductDetail.product_detail_id, 'decrease')}
                              className="w-8 h-8 flex items-center justify-center border rounded-l hover:bg-blue-100"
                            >-</button>
                            <span className="w-10 h-8 flex items-center justify-center border-t border-b">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => handleQuantityChange(item.ProductDetail.product_detail_id, 'increase')}
                              className="w-8 h-8 flex items-center justify-center border rounded-r hover:bg-blue-100"
                            >+</button>
                          </div>
                        </td>
                        <td className="p-4 text-center font-semibold text-blue-700">
                          {(item.ProductDetail.product.price * item.quantity).toLocaleString()}₫
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleRemove(item.ProductDetail.product_detail_id)}
                            className="text-red-500 hover:text-red-700 transition"
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {/* Mobile List */}
                <div className="md:hidden divide-y">
                  {cart.cartDetail.map((item) => (
                    <div key={item.cart_detail_id} className="p-4 flex gap-4 items-center">
                      <input
                        type="checkbox"
                        checked={selectedProducts.some(
                          (product) => product.cart_detail_id === item.cart_detail_id
                        )}
                        onChange={() => handleCheckboxChange(item)}
                        className="w-5 h-5 accent-blue-600"
                      />
                      <img
                        src={`${API_URL}/img/${item.ProductDetail.productImage?.img_url}`}
                        alt={item.ProductDetail.product.product_name}
                        className="w-16 h-16 object-cover rounded-lg border"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{item.ProductDetail.product.product_name}</h3>
                        <div className="text-sm text-gray-500">
                          {item.ProductDetail.color.color_name} - {item.ProductDetail.size.size_name}
                        </div>
                        <div className="text-blue-600 font-bold">
                          {item.ProductDetail.product.price.toLocaleString()}₫
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => handleQuantityChange(item.ProductDetail.product_detail_id, 'decrease')}
                            className="w-8 h-8 flex items-center justify-center border rounded-l hover:bg-blue-100"
                          >-</button>
                          <span className="w-10 h-8 flex items-center justify-center border-t border-b">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item.ProductDetail.product_detail_id, 'increase')}
                            className="w-8 h-8 flex items-center justify-center border rounded-r hover:bg-blue-100"
                          >+</button>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemove(item.ProductDetail.product_detail_id)}
                        className="text-red-500 hover:text-red-700 transition self-start"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* Order Summary */}
            <div className="lg:w-1/4">
              <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
                <h2 className="text-lg font-semibold mb-4 text-gray-800">Tóm tắt đơn hàng</h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tạm tính</span>
                    <span>{totalPrice.toLocaleString()}₫</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Voucher</span>
                    <span>0₫</span>
                  </div>
                  <div className="pt-3 border-t">
                    <div className="flex justify-between font-semibold">
                      <span>Tổng cộng</span>
                      <span className="text-blue-700">{totalPrice.toLocaleString()}₫</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/checkout')}
                  disabled={selectedProducts.length === 0}
                  className={`w-full mt-6 py-3 rounded-lg text-white font-medium shadow-md
                    ${selectedProducts.length === 0
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 transition'}`}
                >
                  Thanh toán
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <Toaster />
    </div>
  );
};

export default Cart;