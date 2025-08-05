// api thống kê
const { Product, ProductDetail, Size, Color, ProductImage, OrderDetail, Favorite, Review, CartDetail,  } = require("../models");
const { Sequelize } = require("sequelize")
const { Op } = require("sequelize")

const productController = {
  async getAllProduct(req, res) {
    try {
      const products = await Product.findAll({
        include: [
          {
            model: ProductDetail,
            as: "detail",
            include: [
              { model: Size, as: "size" },
              { model: Color, as: "color" },
              { model: ProductImage, as: "productImage" },
            ],
          },
        ],
      })
      res.status(200).json(products)
    } catch (error) {
      res.status(500).json({ message: `Lỗi khi lấy danh sách sản phẩm: ${error.message}` })
    }
  },

  // Lấy danh sách sản phẩm theo ID
  async getProductById(req, res) {
    const productId = req.params.id // Lấy ID từ tham số URL
    try {
      await Product.increment('views', { by: 1, where: { product_id: productId } });

      const product = await Product.findOne({
        where: { product_id: productId },
        attributes: [
          "product_id",
          "product_name",
          "price",
          "price_promotion",
          "category_id",
          "views", ],
        include: [
          {
            model: ProductDetail,
            as: "detail",
            attributes: ["product_detail_id", "quantity", "color_id", "size_id", "product_id"],
            include: [
              { model: Size, as: "size" },
              { model: Color, as: "color" },
              { model: ProductImage, as: "productImage" },
            ],
          },
        ],
      })

      if (!product) {
        return res.status(404).json({ message: "Sản phẩm không tìm thấy" })
      }

      res.status(200).json(product)
    } catch (error) {
      res.status(500).json({ message: `Lỗi khi lấy sản phẩm: ${error.message}` })
    }
  },

  // ✅ THÊM ENDPOINT KIỂM TRA TỒN KHO
  async getStockByProductDetailId(req, res) {
    const { productDetailId } = req.params
    try {
      const productDetail = await ProductDetail.findOne({
        where: { product_detail_id: productDetailId },
        attributes: ["product_detail_id", "quantity"],
      })

      if (!productDetail) {
        return res.status(404).json({
          message: "Không tìm thấy chi tiết sản phẩm",
          inStock: false,
          quantity: 0,
        })
      }

      const quantity = productDetail.quantity || 0

      res.status(200).json({
        inStock: quantity > 0,
        quantity: quantity,
        product_detail_id: productDetail.product_detail_id,
      })
    } catch (error) {
      res.status(500).json({
        message: `Lỗi khi kiểm tra tồn kho: ${error.message}`,
        inStock: false,
        quantity: 0,
      })
    }
  },

  // ✅ THÊM ENDPOINT ĐẶT CHỖ TỒN KHO (cho buy now)
  async reserveStock(req, res) {
    const { items } = req.body // [{ productDetailId, quantity }]

    try {
      const results = []

      for (const item of items) {
        const { productDetailId, quantity } = item

        const productDetail = await ProductDetail.findOne({
          where: { product_detail_id: productDetailId },
        })

        if (!productDetail) {
          return res.status(404).json({
            message: `Không tìm thấy sản phẩm với ID: ${productDetailId}`,
          })
        }

        if (productDetail.quantity < quantity) {
          return res.status(400).json({
            message: `Không đủ hàng. Chỉ còn ${productDetail.quantity} sản phẩm`,
          })
        }

        // Tạm thời giữ chỗ (có thể implement logic phức tạp hơn)
        results.push({
          productDetailId,
          availableQuantity: productDetail.quantity,
          requestedQuantity: quantity,
          reserved: true,
        })
      }

      res.status(200).json({
        message: "Đặt chỗ thành công",
        items: results,
      })
    } catch (error) {
      res.status(500).json({
        message: `Lỗi khi đặt chỗ tồn kho: ${error.message}`,
      })
    }
  },

  async getFeaturedProducts(req, res) {
    try {
      const products = await Product.findAll({
        include: [
          {
            model: ProductDetail,
            as: "detail",
            include: [
              { model: Size, as: "size" },
              { model: Color, as: "color" },
              { model: ProductImage, as: "productImage" },
            ],
            where: {
              isFeatured: 1,
            },
          },
        ],
      })
      res.status(200).json(products)
    } catch (error) {
      res.status(500).json({ message: `Lỗi khi lấy danh sách sản phẩm nổi bật: ${error.message}` })
    }
  },

  async getNewProducts(req, res) {
    try {
      const products = await Product.findAll({
        include: [
          {
            model: ProductDetail,
            as: "detail",
            include: [
              { model: Size, as: "size" },
              { model: Color, as: "color" },
              { model: ProductImage, as: "productImage" },
            ],
          },
        ],
        order: [["product_id", "DESC"]],
        limit: 8,
      })
      res.status(200).json(products)
    } catch (error) {
      res.status(500).json({ message: `Lỗi khi lấy danh sách sản phẩm mới: ${error.message}` }) 
    }
  },

  // Lấy danh sách sản phẩm giảm giá
  async getDiscountedProducts(req, res) {
    try {
      let products = await Product.findAll({
        where: {
          price_promotion: { [Sequelize.Op.ne]: 0 },
        },
        include: [
          {
            model: ProductDetail,
            as: "detail",
            include: [
              { model: Size, as: "size" },
              { model: Color, as: "color" },
              { model: ProductImage, as: "productImage" },
            ],
          },
        ],
      })

      products = products.sort((a, b) => {
        const percentA =
          a.price > 0 && a.price_promotion > 0 ? Math.round(100 - (a.price_promotion / a.price) * 100) : 0
        const percentB =
          b.price > 0 && b.price_promotion > 0 ? Math.round(100 - (b.price_promotion / b.price) * 100) : 0
        return percentB - percentA
      })

      res.status(200).json(products)
    } catch (error) {
      res.status(500).json({ message: `Lỗi khi lấy danh sách sản phẩm giảm giá: ${error.message}` })
    }
  },

  // Lấy danh sách sản phẩm theo danh mục
  async getProductbyCategory(req, res) {
    const categoryID = req.params.categoryID
    try {
      const products = await Product.findAll({
        where: { category_id: categoryID },
        include: [
          {
            model: ProductDetail,
            as: "detail",
            include: [
              { model: Size, as: "size" },
              { model: Color, as: "color" },
              { model: ProductImage, as: "productImage" },
            ],
          },
        ],
      })

      if (products.length === 0) {
        return res.status(404).json({ message: "Không tìm thấy sản phẩm trong danh mục này" })
      }

      res.status(200).json(products)
    } catch (error) {
      res.status(500).json({ message: `Lỗi khi lấy sản phẩm theo danh mục: ${error.message}` })
    }
  },

  async getProductByParentID(req, res) {
    const { parentId } = req.params
    try {
      if (!parentId) {
        return res.status(400).json({ message: "Parent ID không được để trống" })
      }

      const products = await Product.findAll({
        where: {
          category_id: {
            [Op.like]: `${parentId}%`,
          },
        },
        include: [
          {
            model: ProductDetail,
            as: "detail",
            include: [
              { model: Size, as: "size" },
              { model: Color, as: "color" },
              { model: ProductImage, as: "productImage" },
            ],
          },
        ],
      })

      if (!products || products.length === 0) {
        return res.status(404).json({ message: "Không tìm thấy sản phẩm với Parent ID này" })
      }

      res.status(200).json(products)
    } catch (error) {
      res.status(500).json({ message: `Lỗi khi lấy sản phẩm theo Parent ID: ${error.message}` })
    }
  },

  async addProduct(req, res) {
    const { product_name, price, category_id, price_promotion } = req.body
    try {
     
      const slug = product_name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") 
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "") 
        .trim()
        .replace(/\s+/g, "-") 

      const newProduct = await Product.create({
        product_name,
        price,
        price_promotion: price_promotion || 0,
        category_id,
        slug, 
      })

      console.log("Thêm sản phẩm:", {
        product_name,
        price,
        price_promotion,
        category_id,
        slug,
        newProduct,
      })

      res.status(201).json({
        message: "Thêm sản phẩm thành công",
        newProduct,
      })
    } catch (error) {
      console.error("Lỗi khi thêm sản phẩm:", error)
      res.status(500).json({ message: `Lỗi khi thêm sản phẩm: ${error.message}` })
    }
  },

  // Ẩn sản phẩm
  async hideProduct(req, res) {
    const { id } = req.params
    console.log("Product ID:", id)
    try {
      const product = await Product.findByPk(id)
      console.log(product)

      if (!product) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" })
      }

      product.is_hidden = true
      await product.save()

      res.status(200).json({ message: "Sản phẩm đã được ẩn thành công", product })
    } catch (error) {
      console.error("Lỗi khi ẩn sản phẩm:", error)
      res.status(500).json({ message: "Có lỗi xảy ra khi ẩn sản phẩm" })
    }
  },

  // Hiện sản phẩm
  async showProduct(req, res) {
    const { id } = req.params
    console.log("Product ID:", id)
    try {
      const product = await Product.findByPk(id)
      console.log(product)

      if (!product) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" })
      }

      product.is_hidden = false
      await product.save()

      res.status(200).json({ message: "Sản phẩm đã được hiển thị thành công", product })
    } catch (error) {
      console.error("Lỗi khi hiển thị sản phẩm:", error)
      res.status(500).json({ message: "Có lỗi xảy ra khi hiển thị sản phẩm" })
    }
  },

  async getProductBySlug(req, res) {
    try {
      const { slug } = req.params
      const product = await Product.findOne({
        where: { slug },
        include: [
          {
            model: ProductDetail,
            as: "detail",
            attributes: ["product_detail_id", "quantity", "color_id", "size_id", "product_id"],
            include: [
              { model: Size, as: "size" },
              { model: Color, as: "color" },
              { model: ProductImage, as: "productImage" },
            ],
          },
        ],
      })

      if (!product) {
        return res.status(404).json({ message: "Không tìm thấy sản phẩm" })
      }

      res.json(product)
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" })
    }
  },

  // Cập nhật sản phẩm
  async updateProduct(req, res) {
    const { id } = req.params
    const { product_name, price, price_promotion, category_id } = req.body

    try {
      // Fetch product by ID
      const product = await Product.findByPk(id)

      if (!product) {
        return res.status(404).json({ message: "Không tìm thấy sản phẩm để cập nhật" })
      }

      // Update product fields
      await product.update({ product_name, price, price_promotion, category_id })

      // Respond with success
      res.status(200).json({ message: "Cập nhật sản phẩm thành công", product })
    } catch (error) {
      res.status(500).json({ message: `Lỗi khi cập nhật sản phẩm: ${error.message}` })
    }
  },

  // Tìm kiếm sản phẩm theo tên
  async searchProductByName(req, res) {
    const { name } = req.query // Lấy từ query parameter
    try {
      if (!name) {
        return res.status(400).json({ message: "Vui lòng cung cấp tên sản phẩm để tìm kiếm" })
      }

      const products = await Product.findAll({
        where: {
          product_name: {
            [Op.like]: `%${name}%`, // Tìm kiếm tên sản phẩm có chứa chuỗi này
          },
        },
        include: [
          {
            model: ProductDetail,
            as: "detail",
            include: [
              { model: Color, as: "color" },
              { model: Size, as: "size" },
              { model: ProductImage, as: "productImage" },
            ],
          },
        ],
      })

      if (products.length === 0) {
        return res.status(404).json({ message: "Không tìm thấy sản phẩm phù hợp" })
      }

      res.status(200).json(products)
    } catch (error) {
      res.status(500).json({ message: `Lỗi khi tìm kiếm sản phẩm: ${error.message}` })
    }
  },

  async countTotalProducts(req, res) {
    try {
      // Sử dụng Sequelize để đếm số lượng sản phẩm
      const totalCount = await Product.count()

      // Trả về tổng số lượng sản phẩm
      res.status(200).json({ totalProducts: totalCount })
    } catch (error) {
      res.status(500).json({ message: `Lỗi khi tính tổng số lượng sản phẩm: ${error.message}` })
    }
  },

  // Xóa sản phẩm
async deleteProduct(req, res) {
  try {
    const id = req.params.id;
    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }
    const productDetails = await ProductDetail.findAll({ where: { product_id: id } });
    const productDetailIds = productDetails.map(pd => pd.product_detail_id);

    if (productDetailIds.length > 0) {
      await ProductImage.destroy({ where: { product_detail_id: productDetailIds } });
      await OrderDetail.destroy({ where: { product_detail_id: productDetailIds } });
      await CartDetail.destroy({ where: { product_detail_id: productDetailIds } });
      await Review.destroy({ where: { product_detail_id: productDetailIds } });
    }

    await ProductDetail.destroy({ where: { product_id: id } });
    await Favorite.destroy({ where: { product_id: id } });

    await product.destroy();

    res.status(200).json({ message: "Xóa sản phẩm thành công" });
  } catch (error) {
    console.error("Lỗi khi xóa sản phẩm:", error);
    res.status(500).json({ message: `Lỗi khi xóa sản phẩm: ${error.message}` });
  }
},

async getLatestProducts(req, res) {
  try {
    const products = await Product.findAll({
      order: [["product_id", "DESC"]],
      limit: 8,
      include: [
        {
          model: ProductDetail,
          as: "detail",
          include: [
            { model: Size, as: "size" },
            { model: Color, as: "color" },
            { model: ProductImage, as: "productImage" },
          ],
        },
      ],
    });
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: `Lỗi khi lấy sản phẩm mới: ${error.message}` });
  }
}
}

module.exports = productController
