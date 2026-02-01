const express = require('express');
const app = express();
const path = require('path');
// .env dosyasını garanti yoldan yükle
require('dotenv').config({ path: path.join(__dirname, '.env') });

const morgan = require('morgan');
const session = require('express-session');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');

// --- TEST ROTASI ---
app.get('/test', (req, res) => {
    res.send('<h1>✅ KURULUM BAŞARILI!</h1><p>Modüller ve Sunucu çalışıyor.</p>');
});

// Logger
if (process.env.NODE_ENV === 'production') {
    app.use(morgan('combined'));
} else {
    app.use(morgan('dev'));
}

// Session
app.use(session({
    secret: process.env.SESSION_SECRET || 'gizli_anahtar_ismet_roofing',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3600000, secure: false, httpOnly: true }
}));

// Güvenlik
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(hpp());

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// ROTALAR (Hata yakalamalı)
try {
    const indexRoutes = require('./routes/indexRoutes');
    app.use('/', indexRoutes);
    const adminRoutes = require('./routes/adminRoutes');
    app.use('/api/admin', adminRoutes);
} catch (error) {
    console.error("Rota Yükleme Hatası:", error);
}

// 404
app.use((req, res) => {
    res.status(404).send('<h1>404 - Sayfa Bulunamadı</h1>');
});

// Hata Gösterici
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send(`<h1>Hata:</h1><p>${err.message}</p>`);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Sunucu Port ${PORT} üzerinde çalışıyor.`);
});