const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");

// specific routes first
router.put('/update-by-name', userController.updateUsers);
router.delete('/delete-bulk', userController.deleteUsers);
router.post('/bulk', userController.createBulkUsers);

// dynamic routes after that
router.post('/create', userController.createUser);
router.get('/', userController.getUsers);
router.get('/:id', userController.getUserById);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
