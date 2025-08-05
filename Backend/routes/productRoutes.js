const productRoutes = require('express').Router();
const productController = require('../controllers/productController');

// Đặt route này TRƯỚC tất cả các route động như '/:id'
productRoutes.get('/latest', productController.getLatestProducts);

productRoutes.get('/', productController.getAllProduct);
productRoutes.get('/new', productController.getNewProducts);
productRoutes.get('/feature', productController.getFeaturedProducts);
productRoutes.get('/promotion', productController.getDiscountedProducts);
productRoutes.get('/category/:categoryID', productController.getProductbyCategory);
productRoutes.get('/parent/:parentId', productController.getProductByParentID);
productRoutes.post('/', productController.addProduct);
productRoutes.patch('/hide/:id', productController.hideProduct);
productRoutes.patch('/show/:id', productController.showProduct);
productRoutes.put('/update/:id', productController.updateProduct);
productRoutes.get('/search', productController.searchProductByName);
productRoutes.get('/:id', productController.getProductById);
productRoutes.get('/count', productController.countTotalProducts);
productRoutes.get('/products/count', productController.countTotalProducts);
productRoutes.get('/discounted-products', productController.getDiscountedProducts); 
productRoutes.get('/product/slug/:slug', productController.getProductBySlug);
productRoutes.get('/stock/:productDetailId', productController.getStockByProductDetailId);
productRoutes.post('/reserve-stock', productController.reserveStock);
productRoutes.delete("/:id", productController.deleteProduct);

module.exports = productRoutes;
