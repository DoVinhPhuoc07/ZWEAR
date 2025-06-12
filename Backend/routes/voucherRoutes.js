const voucherRoutes = require('express').Router();
const voucherController = require('../controllers/voucherController');

voucherRoutes.get('/', voucherController.getAllVouchers)
voucherRoutes.delete('/', voucherController.deleteVoucher)
voucherRoutes.post('/', voucherController.createVoucher);
voucherRoutes.post('/apply', voucherController.applyVoucher);



module.exports = voucherRoutes;