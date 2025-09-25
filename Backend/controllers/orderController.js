// api thống kê
const { Order, OrderDetail, ProductDetail, User, Size, Color, ProductImage, Product } = require('../models');
const nodemailer = require('nodemailer');
const { Sequelize, Op } = require('sequelize');

const orderController = {
    async createOrder(req, res) {
        console.log('--- [START] Create Order ---');
        console.log("==> [POST /orders] req.body:", req.body); 

        const { id: user_id } = req.user; 
        console.log('User ID from token:', user_id);

        if (!user_id) {
            console.log('Error: user_id is missing');
            return res.status(400).json({ message: 'user_id is required' });
        }

        const {
            total_price,
            code,
            order_status,
            payment_method,
            order_details,
            shipping_address,
            city_id 
        } = req.body;

        console.log('Request body received:', {
            total_price,
            code,
            order_status,
            payment_method,
            order_details,
            shipping_address,
            city_id 
        });

        if (!total_price || !code || !payment_method || !Array.isArray(order_details) || order_details.length === 0 || !shipping_address || !city_id) {
            console.log('Error: Invalid data in request body');
            return res.status(400).json({
                message: 'Dữ liệu không hợp lệ. Cần có total_price, payment_method, order_details, và shipping_address.',
            });
        }

        try {
            console.log('Creating new order...');
            const newOrder = await Order.create({
                user_id,
                code,
                total_price,
                order_status: order_status || 'Chờ xử lý',
                payment_method,
                shipping_address,
                city_id
            });

            console.log('New order created:', newOrder);

            console.log('Creating order details...');
            const orderDetailPromises = order_details.map(async (item) => {
                console.log('Processing order detail:', item);
                // Tạo chi tiết đơn hàng
                const orderDetail = await OrderDetail.create({
                    quantity: item.quantity,
                    total_amount: item.total_amount,
                    orders_id: newOrder.orders_id,
                    product_detail_id: item.product_detail_id,
                });
                // Trừ số lượng tồn kho
                const productDetail = await ProductDetail.findByPk(item.product_detail_id);
                if (productDetail) {
                    productDetail.quantity = Math.max(0, productDetail.quantity - item.quantity);
                    await productDetail.save();
                }
                return orderDetail;
            });

            await Promise.all(orderDetailPromises);
            console.log('Order details created successfully.');

            res.status(201).json({
                message: 'Đơn hàng đã được tạo thành công!',
                order: newOrder,
            });
        } catch (error) {
            console.error("==> [POST /orders] ERROR:", error); // Log lỗi chi tiết
            res.status(500).json({ message: "Lỗi tạo đơn hàng", error: error.message });
        }

        console.log('--- [END] Create Order ---');
    },
   async getAllOrders(req, res) {
    try {
        // Lấy page và limit từ query params, mặc định page=1, limit=5
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const offset = (page - 1) * limit;
        // Lấy tổng số bản ghi để tính tổng trang
        const totalOrders = await Order.count();
        // Lấy danh sách đơn hàng có phân trang
        const orders = await Order.findAll({
            include: [
                {
                    model: OrderDetail,
                    as: 'orderDetail',
                    include: [
                        {
                            model: ProductDetail, as: 'productDetail',
                            include: [
                                { model: Size, as: 'size' },
                                { model: Color, as: 'color' },
                                { model: ProductImage, as: "productImage" },
                            ]
                        },
                    ],
                },
            ],
            order: [['orders_id', 'DESC']],
            limit,
            offset,
        });
        const totalPages = Math.ceil(totalOrders / limit);
        res.status(200).json({
            message: 'Lấy danh sách đơn hàng thành công!',
            orders,
            pagination: {
                totalOrders,
                totalPages,
                currentPage: page,
                pageSize: limit
            }
        });
    } catch (error) {
        console.error('Error occurred while retrieving orders:', error.message);
        res.status(500).json({
            message: 'Đã có lỗi xảy ra khi lấy danh sách đơn hàng.',
            error: error.message,
        });
    }
},

// xác nhận đơn hàng
    async confirmOrder(req, res) {
        try {
            const { id } = req.params;
            const order = await Order.findByPk(id);
            if (!order) {
                return res.status(404).json({ message: "Đơn hàng không tồn tại" });
            }
            order.order_status = "Đã xác nhận";
            await order.save();

            res.json(order);
        } catch (error) {
            console.error("Lỗi khi xác nhận đơn hàng:", error);
            res.status(500).json({ message: "Đã xảy ra lỗi khi xác nhận đơn hàng" });
        }
    },

    // gửi mail xác nhận hủy đơn hàng
    async sendCancelOrderEmail(userEmail, orderId) {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: `Thông báo hủy đơn hàng #${orderId}`,
            text: `Đơn hàng #${orderId} của bạn đã bị hủy. Nếu bạn có thắc mắc, vui lòng liên hệ với chúng tôi.`
        };

        try {
            await transporter.sendMail(mailOptions);
            console.log('Email gửi thành công!');
        } catch (error) {
            console.error('Lỗi khi gửi email:', error);
        }
    },


// hủy đơn hàng
  async cancelOrder(req, res) {
  const { id } = req.params
  try {
    const order = await Order.findByPk(id, {
      include: [
        { model: User, as: "user" },
        {
          model: OrderDetail,
          as: "orderDetail"
        }
      ],
    })

    if (!order) {
      return res.status(404).json({ message: "Đơn hàng không tồn tại." })
    }

    if (order.order_status !== "Chờ xử lý") {
      return res.status(400).json({ message: 'Chỉ có thể hủy đơn hàng ở trạng thái "Chờ xử lý".' })
    }

    // Trả lại số lượng tồn kho cho từng sản phẩm trong đơn hàng
    if (order.orderDetail && order.orderDetail.length > 0) {
      for (const detail of order.orderDetail) {
        const productDetail = await ProductDetail.findByPk(detail.product_detail_id)
        if (productDetail) {
          productDetail.quantity += detail.quantity
          await productDetail.save()
        }
      }
    }

    order.order_status = "Đã hủy bởi cửa hàng"
    await order.save()

    const userEmail = order.user.email
    const orderId = order.orders_id

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: `Thông báo hủy đơn hàng #${orderId}`,
      html: `
                    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                        <div style="background-color: #f8f8f8; padding: 25px; text-align: center; border-bottom: 1px solid #e0e0e0;">
                            <img src="https://via.placeholder.com/60x60/FF6B6B/FFFFFF?text=X" alt="Cancel Icon" style="width: 60px; height: 60px; margin-bottom: 15px; border-radius: 50%;">
                            <h2 style="margin: 0; font-size: 28px; color: #e74c3c;">Đơn Hàng Đã Bị Hủy</h2>
                            <p style="margin: 5px 0 0; font-size: 16px; color: #666;">Thông báo về đơn hàng của bạn</p>
                        </div>
                        <div style="padding: 30px;">
                            <p style="font-size: 18px; margin-bottom: 20px;">Xin chào ${order.user.name || "Quý khách"},</p>
                            <p style="font-size: 16px; margin-bottom: 20px;">Chúng tôi rất tiếc phải thông báo rằng đơn hàng <strong>#${orderId}</strong> của bạn đã bị hủy bởi cửa hàng.</p>
                            
                            <div style="background-color: #fff0f0; border-left: 4px solid #e74c3c; padding: 15px; margin-bottom: 25px; border-radius: 6px;">
                                <p style="margin: 0; font-size: 15px; color: #c0392b;"><strong>Lý do hủy:</strong> Đơn hàng không còn ở trạng thái "Chờ xử lý" hoặc có vấn đề về tồn kho.</p>
                            </div>

                            <p style="font-size: 16px; margin-bottom: 20px;">Chúng tôi xin lỗi vì sự bất tiện này. Nếu bạn có bất kỳ thắc mắc nào hoặc muốn đặt lại đơn hàng, vui lòng liên hệ với chúng tôi.</p>
                            
                            <div style="text-align: center; margin-top: 30px;">
                                <a href="tel:02834567894" style="display: inline-block; background-color: #6b46c1; color: #ffffff; padding: 12px 25px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px; transition: background-color 0.3s ease;">
                                    Liên Hệ Hỗ Trợ
                                </a>
                            </div>
                            <p style="text-align: center; font-size: 14px; color: #888; margin-top: 20px;">Hotline: <span style="font-weight: bold; color: #6b46c1;">028 3456 7894</span></p>
                        </div>
                        <div style="background-color: #f8f8f8; padding: 20px; text-align: center; font-size: 13px; color: #777; border-top: 1px solid #e0e0e0; border-bottom-left-radius: 12px; border-bottom-right-radius: 12px;">
                            <p style="margin: 0;">Trân trọng,</p>
                            <p style="margin: 5px 0 0;">Đội ngũ hỗ trợ khách hàng Fashionverse</p>
                            <p style="margin: 15px 0 0; font-size: 11px; color: #aaa;">Đây là email tự động, vui lòng không trả lời trực tiếp.</p>
                            <p style="margin: 5px 0 0; font-size: 11px; color: #aaa;">&copy; ${new Date().getFullYear()} Fashionverse. Mọi quyền được bảo lưu.</p>
                        </div>
                    </div>
                `,
    }

    transporter.sendMail(mailOptions, (error) => {
      if (error) {
        console.error("Lỗi khi gửi email:", error)
      } else {
        console.log("Email đã được gửi thành công:")
      }
    })

    return res.status(200).json({ message: "Đơn hàng đã được hủy thành công." })
  } catch (error) {
    console.error("Lỗi khi hủy đơn hàng:", error.message)
    return res.status(500).json({ message: "Đã xảy ra lỗi khi hủy đơn hàng." })
  }
},

// hủy đơn hàng bởi người dùng
    async cancelOrder_User(req, res) {
        const { id } = req.params;

        try {
            // Lấy đơn hàng và chi tiết đơn hàng
            const order = await Order.findByPk(id, {
                include: [
                    {
                        model: OrderDetail,
                        as: "orderDetail"
                    }
                ]
            });

            if (!order) {
                return res.status(404).json({ message: 'Đơn hàng không tồn tại.' });
            }

            if (order.order_status !== 'Chờ xử lý') {
                return res.status(400).json({ message: 'Chỉ có thể hủy đơn hàng ở trạng thái "Chờ xử lý".' });
            }

            // Trả lại số lượng tồn kho cho từng sản phẩm trong đơn hàng
            if (order.orderDetail && order.orderDetail.length > 0) {
                for (const detail of order.orderDetail) {
                    const productDetail = await ProductDetail.findByPk(detail.product_detail_id);
                    if (productDetail) {
                        productDetail.quantity += detail.quantity;
                        await productDetail.save();
                    }
                }
            }

            order.order_status = 'Đã hủy bởi khách hàng';
            await order.save();

            return res.status(200).json({ message: 'Đơn hàng đã được hủy thành công.' });
        } catch (error) {
            console.error('Lỗi khi hủy đơn hàng:', error.message);
            return res.status(500).json({ message: 'Đã xảy ra lỗi khi hủy đơn hàng.' });
        }
    },

    //lấy đơn hàng bằng ID user
    async getOrderByIdUser(req, res) {
        const { id } = req.params;
        try {
            console.log('Start finding order...');
            const order = await Order.findAll({
                where: { user_id: id },
                include: [
                    {
                        model: OrderDetail,
                        as: 'orderDetail',
                        include: [
                            {
                                model: ProductDetail, as: 'productDetail',
                                include: [
                                    { model: Size, as: 'size' },
                                    { model: Color, as: 'color' },
                                    { model: ProductImage, as: "productImage" },
                                ]
                            },
                        ],
                    },
                ],
            });
            if (!order) {
                console.log('Order is null or not found');
                return res.status(404).json({
                    message: 'Đơn hàng không tồn tại.',
                });
            }
            console.log(`Found order with ID ${id}.`);
            res.status(200).json({
                message: 'Lấy thông tin đơn hàng thành công!',
                order,
            });
        } catch (error) {
            console.error('Error occurred:', error.message);
        }

    },

    // lấy thông tin đơn hàng bằng ID 
    async getOrderById(req, res) {
        const { id } = req.params;
        try {
            console.log('Start finding order...');
            const order = await Order.findAll({
                where: { orders_id: id },
            });
            if (!order) {
                console.log('Order is null or not found');
                return res.status(404).json({
                    message: 'Đơn hàng không tồn tại.',
                });
            }
            console.log(`Found order with ID ${id}.`);
            res.status(200).json({
                message: 'Lấy thông tin đơn hàng thành công!',
                order,
            });
        } catch (error) {
            console.error('Error occurred:', error.message);
        }

    },

    // cập nhật trạng thái đơn hàng
    async updateStatus(req, res) {
        const { id } = req.params;
        const { order_status } = req.body;

        try {
            const order = await Order.findByPk(id);

            if (!order) {
                return res.status(404).json({ message: 'Order not found' });
            }

            order.order_status = order_status;
            await order.save();

            res.status(200).json({ message: 'Order status updated successfully', order });
        } catch (error) {
            console.error('Error updating order status:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    // lấy tổng số đơn hàng
    async getTotalOrders(req, res) {
        try {
            console.log('Fetching total number of orders...');

            // Thử truy vấn cụ thể
            const totalOrders = await Order.count({}); // Sử dụng object rỗng nếu không có điều kiện

            console.log('Total orders:', totalOrders);

            res.status(200).json({
                message: 'Lấy tổng số đơn hàng thành công!',
                totalOrders,
            });
        } catch (error) {
            console.error('Error details:', error); // In lỗi chi tiết hơn
            res.status(500).json({
                message: 'Đã xảy ra lỗi khi lấy tổng số đơn hàng.',
                error: error.message,
            });
        }
    },

    // Tổng doanh thu và tổng số đơn hàng
    async getTotalRevenueAndCount(req, res) {
        try {
            console.log('Fetching total revenue and order count from various order statuses...');
    
            // Lấy tất cả các đơn hàng có các trạng thái từ cơ sở dữ liệu
            const orders = await Order.findAll({
                attributes: ['total_price', 'order_status'], // Chỉ lấy trường `total_price` và `order_status` để tối ưu hóa
                where: {
                    order_status: {
                        [Op.or]: [
                            'Đã giao', // Trạng thái "Đã giao" sẽ được tính tổng doanh thu riêng biệt
                            'Chờ xử lý',
                            'Đã xác nhận',
                            'Đang giao',
                            'Đã hủy bởi cửa hàng',
                            'Đã hủy bởi khách hàng'
                        ]
                    }
                },
            });
    
            // Tính tổng doanh thu từ các đơn hàng có trạng thái "Đã giao"
            const totalRevenue = orders.reduce((sum, order) => {
                // Chỉ tính doanh thu từ các đơn hàng có trạng thái "Đã giao"
                if (order.order_status === 'Đã giao') {
                    return sum + parseFloat(order.total_price || 0);
                }
                return sum;
            }, 0);
    
            // Đếm số lượng đơn hàng theo từng trạng thái
            const orderCountByStatus = orders.reduce((count, order) => {
                count[order.order_status] = (count[order.order_status] || 0) + 1;
                return count;
            }, {});
    
            console.log('Total revenue from "Đã giao" orders:', totalRevenue);
            console.log('Order count by status:', orderCountByStatus);
    
            // Kiểm tra nếu không có đơn hàng
            if (orders.length === 0) {
                return res.status(200).json({
                    message: 'Không có đơn hàng nào được ghi nhận.',
                    totalRevenue: 0,
                    orderCountByStatus: {},
                });
            }
    
            // Trả về kết quả
            return res.status(200).json({
                message: 'Tính tổng doanh thu và đếm số lượng đơn hàng thành công!',
                totalRevenue,
                orderCountByStatus,
            });
        } catch (error) {
            console.error('Error while calculating total revenue and order count:', error.message);
    
            // Trả về lỗi với thông tin chi tiết
            return res.status(500).json({
                message: 'Đã xảy ra lỗi khi tính tổng doanh thu và đếm số lượng đơn hàng.',
                error: error.message,
            });
        }
    },

    // lấy danh sách đơn hàng gần nhất 
    async getLatestOrders(req, res) {
        try {
            console.log("==> [GET /orders/latest] Called");

            // Bước 1: Không include gì cả
            const ordersNoInclude = await Order.findAll({
              order: [["order_date", "DESC"]],
              limit: 8,
            });
            console.log("ordersNoInclude:", ordersNoInclude.length);

            // Bước 2: Chỉ include User
            const ordersWithUser = await Order.findAll({
              order: [["order_date", "DESC"]],
              limit: 8,
              include: [
                { model: User, as: "user", attributes: ["user_id", "name", "email"], required: false }
              ],
            });
            console.log("ordersWithUser:", ordersWithUser.length);

            // Bước 3: Include User + OrderDetail
            const ordersWithOrderDetail = await Order.findAll({
              order: [["order_date", "DESC"]],
              limit: 8,
              include: [
                { model: User, as: "user", attributes: ["user_id", "name", "email"], required: false },
                { model: OrderDetail, as: "orderDetail", required: false }
              ],
            });
            console.log("ordersWithOrderDetail:", ordersWithOrderDetail.length);

            // Bước 4: Include sâu như cũ
            const orders = await Order.findAll({
              order: [["order_date", "DESC"]],
              limit: 8,
              include: [
                { model: User, as: "user", attributes: ["user_id", "name", "email"], required: false },
                {
                  model: OrderDetail,
                  as: "orderDetail",
                  required: false,
                  include: [
                    {
                      model: ProductDetail,
                      as: "productDetail",
                      required: false,
                      include: [
                        { model: Product, as: "product", attributes: ["product_id", "product_name"], required: false },
                      ],
                    },
                  ],
                },
              ],
            });
            console.log("ordersWithFullInclude:", orders.length);

            res.status(200).json({
              message: "Lấy thông tin đơn hàng thành công!",
              orders,
            });
          } catch (error) {
            console.error("==> [GET /orders/latest] ERROR:", error);
            res.status(500).json({ message: `Lỗi khi lấy đơn hàng mới: ${error.message}` });
          }
    }
    



};


module.exports = orderController;
