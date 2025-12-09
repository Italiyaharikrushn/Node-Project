const mysql = require("mysql2");
const config = require('./environment');
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
    config.DB_NAME,
    config.DB_USER,
    config.DB_PASSWORD,
    {
        host: config.DB_HOST,
        port: config.DB_PORT,
        dialect: 'mysql',
        logging: false,
        pool: {
            max: 5,
            min: 0,
            acquire: 3001,
            idle: 10000
        },
        define: {
            timestamps: true,
            underscored: true,
            freezeTableName: true
        },
        dialectOptions: {
            dateStrings: true,
            typeCast: true,
            // Handle MySQL strict mode
            supportBigNumbers: true,
            bigNumberStrings: true
        },
        timezone: '+00:00' // Use UTC timezone
    }
);

const connectDB = async () => {
    try {
        await sequelize.authenticate();

        await sequelize.query("SET sql_mode = ''");
        await sequelize.query("SET time_zone = '+00:00'");

        await sequelize.sync({ alter: true });
    } catch (error) {
        console.error('MySql Connection Error : ', error.message);
        process.exit(1);
    }
};

module.exports = { sequelize, connectDB };

// const db = mysql.createConnection({
//     host: "localhost",
//     user: "root",
//     password: "root",
//     database: "testdb"
// });

// db.connect((err) => {
//     if(err) throw err;

//     console.log("MySQL Connected");
// });

// module.exports = db;
