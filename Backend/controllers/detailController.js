const { Product, ProductDetail, Size, Color, ProductImage } = require('../models');

const detailController = {
    async getSize(req, res) {
        try {
            const sizes = await Size.findAll();
            res.status(200).json(sizes);
        } catch (error) {
            res.status(500).json({ message: `Lỗi khi lấy danh sách kích cỡ: ${error.message}` });
        }
    },
    async getColor(req, res) {
        try {
            const colors = await Color.findAll();
            res.status(200).json(colors);
        } catch (error) {
            res.status(500).json({ message: `Lỗi khi lấy danh sách màu: ${error.message}` });
        }
    },
    async updateProductDetail(req, res) {
        try {
            const { id } = req.params;
            const {
                size_id,
                color_id,
                quantity,
                description,
                isFeatured,
                isHot,
                is_primary,
                is_hidden,
            } = req.body; 

            const productDetail = await ProductDetail.findByPk(id);
            if (!productDetail) {
                return res.status(404).json({ message: 'Chi tiết sản phẩm không tồn tại' });
            }

            await productDetail.update({
                size_id,
                color_id,
                quantity,
                description,
                isFeatured,
                isHot,
                is_primary,
                is_hidden,
            });

            res.status(200).json({
                message: 'Cập nhật chi tiết sản phẩm thành công',
                data: productDetail,
            });
        } catch (error) {
            res.status(500).json({ message: `Lỗi khi cập nhật chi tiết sản phẩm: ${error.message}` });
        }
    },
    async getProductStock(req, res) {
        try {
            const { productId } = req.params; // Lấy ID sản phẩm từ URL

            // Lấy thông tin tồn kho của sản phẩm
            const productDetails = await ProductDetail.findAll({
                where: { product_id: productId },
                attributes: ['size_id', 'color_id', 'quantity'],
                include: [
                    { model: Size, as: 'Size', attributes: ['name'] }, // Sử dụng alias 'Size'
                    { model: Color, as: 'Color', attributes: ['name'] } // Sử dụng alias 'Color'
                ]
            });

            if (!productDetails || productDetails.length === 0) {
                return res.status(404).json({ message: 'Không tìm thấy thông tin tồn kho cho sản phẩm này' });
            }

            res.status(200).json({
                message: 'Lấy thông tin tồn kho thành công',
                data: productDetails,
            });
        } catch (error) {
            res.status(500).json({ message: `Lỗi khi lấy thông tin tồn kho: ${error.message}` });
        }
    },

    // Thêm mới chi tiết sản phẩm
    async addProductDetail(req, res) {
        try {
            const {
                product_id,
                size_id,
                color_id,
                quantity,
                description,
                isFeatured,
                isHot
            } = req.body;

            // 1. Tạo mới product_detail
            const newDetail = await ProductDetail.create({
                product_id,
                size_id,
                color_id,
                quantity,
                description,
                isFeatured: !!isFeatured,
                isHot: !!isHot
            });

            // 2. Nếu có ảnh, thêm vào product_image
            if (req.file) {
                await ProductImage.create({
                    product_detail_id: newDetail.product_detail_id,
                    is_primary: '1',
                    img_url: req.file.filename
                });
            }

            res.status(201).json({
                message: "Thêm chi tiết sản phẩm thành công!",
                data: newDetail
            });
        } catch (error) {
            res.status(500).json({ message: `Lỗi khi thêm chi tiết sản phẩm: ${error.message}` });
        }
    },
    async getOutOfStockProducts(req, res) {
        try {
            const details = await ProductDetail.findAll({
                where: { quantity: 0 },
                include: [
                    { model: Product, as: "product", attributes: ["product_id", "product_name"] },
                    { model: ProductImage, as: "productImage" },
                ],
                limit: 8,
            });
            res.status(200).json(details);
        } catch (error) {
            res.status(500).json({ message: `Lỗi khi lấy sản phẩm hết hàng: ${error.message}` });
        }
    },

    async getLowStockProducts(req, res) {
        try {
            const details = await ProductDetail.findAll({
                where: { quantity: { [require("sequelize").Op.and]: [{ [require("sequelize").Op.gt]: 0 }, { [require("sequelize").Op.lte]: 5 }] } },
                include: [
                    { model: Product, as: "product", attributes: ["product_id", "product_name"] },
                    { model: ProductImage, as: "productImage" },
                ],
                limit: 8,
            });
            res.status(200).json(details);
        } catch (error) {
            res.status(500).json({ message: `Lỗi khi lấy sản phẩm sắp hết hàng: ${error.message}` });
        }
    },
};

module.exports = detailController;
