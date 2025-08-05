const express = require('express');
const detailRoutes = express.Router();
const detailController = require('../controllers/detailController');
const multer = require('multer');
const path = require('path');

// Cấu hình Multer để lưu file vào thư mục uploads/
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/img/'), // Sửa lại đúng thư mục bạn muốn
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

detailRoutes.get('/size', detailController.getSize);
detailRoutes.get('/color', detailController.getColor);
detailRoutes.put('/update-detail/:id', detailController.updateProductDetail);
detailRoutes.get('/product-stock/:productId', detailController.getProductStock);
detailRoutes.get('/out-of-stock', detailController.getOutOfStockProducts);
detailRoutes.get('/low-stock', detailController.getLowStockProducts);

detailRoutes.post(
  '/add-detail',
  upload.single('image'), // 'image' là tên field FE gửi lên
  detailController.addProductDetail
);

module.exports = detailRoutes;