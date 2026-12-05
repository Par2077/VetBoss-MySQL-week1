require("dotenv").config();

const mysql = require("mysql2");


const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD || '',
    database: 'school_demo',
    allowPublicKeyRetrieval: true
});

db.connect((error) => {
    if (error) {
        console.error("Error connecting to MySQL:", error);
        return;
    }
    console.log("Connected to MySQL");
});
module.exports = db;