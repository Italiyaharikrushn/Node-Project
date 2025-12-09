const Product = require('../models/product');

exports.createProduct = async (req, res) => {
    try {
        const { productname, price } = req.body;
        const product = await Product.create({ productname, price });
        res.json(product);
    } catch(err) {
        res.status(500).send(err.message);
    }
}

exports.getProduct = async (req, res) => {
    try {
        const products = await Product.findAll();
        res.json(products);
    } catch (err) {
        res.status(500).send(err.message);
    }
}