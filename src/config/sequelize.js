const { Sequelize } = require('sequelize');

const sequelize = new Sequelize( 'testdb', 'root', 'root', {
    host: 'localhost',
    dialect: 'mysql',
});

sequelize.authenticate()
.then(() => console.log('Sequelize Connected to mysql'))
.catch(err => console.error('Sequelize connection error:', err));

module.exports = sequelize;
