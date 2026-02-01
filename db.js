const mysql = require('mysql2');
const dotenv = require('dotenv');
const path = require('path');

// .env dosyasını yüklemeyi dene (Plesk bazen bunu atlar, Environment Variables kısmına elle girmek gerekebilir)
dotenv.config({ path: path.join(__dirname, '.env') });

// Bağlantı Havuzu Oluştur
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    ssl: {
        rejectUnauthorized: false
    },
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const promisePool = pool.promise();

// Basit Bağlantı Testi (Sadece log basar, uygulamayı çökertmez)
promisePool.getConnection()
    .then(connection => {
        console.log('✅ Veritabanı Bağlantısı Başarılı! (Aiven MySQL)');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Veritabanı Bağlantı Hatası:', err.message);
        // Hata olsa bile process.exit yapmıyoruz ki sunucu 500 vermesin, sadece log düşsün.
    });

module.exports = promisePool;