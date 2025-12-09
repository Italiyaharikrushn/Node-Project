const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");

router.post('/create_product', productController.createProduct);
router.get('/get_product', productController.getProduct);

module.exports = router;
