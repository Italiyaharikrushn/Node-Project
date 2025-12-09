// const db = require('../../config/db');

// exports.createUser = (req, res) => {
//     const { name, email } = req.body;
//     const sql = "INSERT INTO users (name, email) VALUE(?, ?)";

//     db.query(sql, [name, email], (err, result) => {
//         if(err) return res.status(500).send(err);
//         res.send({
//             id: result.insertId,
//             name: name,
//             email: email
//         });
//     });
// };

// exports.getUsers = (req, res) => {
//     db.query("SELECT * FROM users", (err, result) => {
//         if (err) return res.status(500).send(err);
//         res.send(result);
//     });
// };

// exports.getUserById = (req, res) => {
//     const sql = "SELECT * FROM users WHERE id = ?";
//     db.query(sql, [req.params.id], (err, result) => {
//         if (err) return res.status(500).send(err);
//         res.send(result[0]);
//     });
// };

// exports.updateUser = (req, res) => {
//     const { name, email } = req.body;
//     const sql = "UPDATE users SET name=?, email=? WHERE id=?";

//     db.query(sql, [name, email, req.params.id], (err, result) => {
//         if (err) return res.status(500).send(err);
//         res.send({
//             id: result.insertId,
//             name: name,
//             email: email
//         });
//     });
// };

// exports.deleteUser = (req, res) => {
//     const sql = "DELETE FROM users WHERE id=?";
//     db.query(sql, [req.params.id], (err, result) => {
//         if (err) return res.status(500).send(err);
//         res.send("User Deleted");
//     });
// };

const { where } = require('sequelize');
const User = require('../models/User');

// CREATE
exports.createUser = async (req, res) => {
    try {
        const { name, email } = req.body;
        const user = await User.create({ name, email });
        res.json(user);
    }catch (err) {
        res.status(500).send(err.message);
    }
};

// BULK CREATE
exports.createBulkUsers = async (req, res) => {
    try {
        const users = req.body.users;

        if (!Array.isArray(users) || users.length === 0) {
            return res.status(400).send("Users array is required");
        }

        const createdUsers = await User.bulkCreate(users);
        res.json(createdUsers);

    } catch (err) {
        res.status(500).send(err.message);
    }
};

// READ ALL USERS
exports.getUsers = async (req, res) => {
    try {
        const users = await User.findAll();
        res.json(users);
    }catch (err) {
        res.status(500).send(err.message);
    }
};

// READ USER BY ID
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if(!user) return res.status(404).send('User Not Found');
        res.json(user);
    } catch (err) {
        res.status(500).send(err.message);
    }
};

// UPDATE SINGLE USER (ID BASED)
exports.updateUser = async (req, res) => {
    try {
        const { name, email } = req.body;
        const [ updated ] = await User.update({ name, email }, {where: {id: req.params.id} });
        if (!updated) return res.status(404).send("User Not Found");
        const updatedUser = await User.findByPk(req.params.id);
        res.json(updatedUser);
    } catch (err){
        res.status(500).send(err.message);
    }
};

// UPDATE MULTIPLE USERS (NAME BASED)
exports.updateUsers = async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).send("Name & Email are required");
        }

        const [ updated ] = await User.update({ email }, {where: { name } });

        if (!updated) {
            return res.status(404).send("User Not Found With This Name");
        }

        const updatedUsers = await User.findAll({ where: { name } });

        res.json(updatedUsers);
    } catch (err){
        res.status(500).send(err.message);
    }
};

// DELETE BY ID
exports.deleteUser = async (req, res) => {
    try {
        const deleted = await User.destroy({ where: { id: req.params.id } });
        if(!deleted) return res.status(404).send('User not Found');
        res.send('User Deleted');
    } catch (err) {
        res.status(500).send(err.message);
    }
};

// BULK DELETE
exports.deleteUsers = async (req, res) => {
    try {

        const ids = req.body.ids;

        if(!Array.isArray(ids) || ids.length === 0){
            return res.status(400).send("IDs array is Required");
        }

        const deleteCount = await User.destroy({
            where: { id: ids }
        });

        if (!deleteCount) {
            return res.status(404).send("User not Found to delete");
        }

        res.send(`${deleteCount} User(s) Deleted`);
    } catch(err) {
        res.status(500).send(err.message);
    }
};
