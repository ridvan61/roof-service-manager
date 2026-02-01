const db = require('../db');

// Login API (JSON)
exports.postLogin = (req, res) => {
    const { username, password } = req.body;

    // Simple Env-based Auth for MVP
    if (username === process.env.ADMIN_USER && password === process.env.ADMIN_PASS) {
        req.session.isLoggedIn = true;
        req.session.save(err => {
            if (err) {
                console.error(err);
                return res.status(500).json({ success: false, message: 'Session Error' });
            }
            res.json({ success: true, message: 'Giriş Başarılı' });
        });
    } else {
        res.status(401).json({ success: false, message: 'Geçersiz Kullanıcı Adı veya Şifre' });
    }
};

// Upload API (Masaüstü Uygulaması İçin Token Destekli)
exports.postUpload = async (req, res) => {
    try {
        // Masaüstü uygulamasından gelen token kontrolü
        const clientToken = req.headers['x-admin-token'];

        // Eğer session yoksa VE doğru token gelmemişse engelle
        if (!req.session.isLoggedIn && clientToken !== 'ismet_akkus_roofing_2026_special') {
            return res.status(401).json({ success: false, message: 'Hata: Yetkisiz Erişim (Unauthorized)' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Dosya yüklenemedi.' });
        }

        const { title } = req.body;
        const imageUrl = '/uploads/' + req.file.filename;

        // Aiven MySQL bağlantısı üzerinden kayıt
        await db.query('INSERT INTO projects (title, image_url) VALUES (?, ?)', [title || 'Yeni Proje', imageUrl]);

        res.json({ success: true, message: 'Dosya başarıyla yüklendi', imageUrl });
    } catch (err) {
        console.error('Upload Error:', err);
        res.status(500).json({ success: false, message: 'Veritabanı Hatası' });
    }
};

// Get Projects API (JSON)
exports.getProjects = async (req, res) => {
    try {
        console.log('API: getProjects called');
        const [projects] = await db.query('SELECT * FROM projects ORDER BY created_at DESC');
        console.log(`API: Fetch success, found ${projects.length} projects`);
        res.json({ success: true, projects });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Veri çekme hatası' });
    }
};

// Delete API (JSON)
exports.deleteProject = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM projects WHERE id = ?', [id]);
        res.json({ success: true, message: 'Proje silindi' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Silme İşlemi Başarısız' });
    }
};

// --- SERVICES ENDPOINTS ---

exports.getServices = async (req, res) => {
    try {
        const [services] = await db.query('SELECT * FROM services ORDER BY id DESC');
        res.json({ success: true, services });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Veri çekme hatası' });
    }
};

exports.postService = async (req, res) => {
    try {
        const clientToken = req.headers['x-admin-token'];
        if (!req.session.isLoggedIn && clientToken !== process.env.ADMIN_UPLOAD_TOKEN) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Resim dosyası zorunludur.' });
        }

        const { title, description } = req.body;
        const imageUrl = '/uploads/' + req.file.filename;

        await db.query('INSERT INTO services (title, description, image_url) VALUES (?, ?, ?)',
            [title || 'Yeni Hizmet', description || '', imageUrl]);

        res.json({ success: true, message: 'Hizmet eklendi', imageUrl });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Veritabanı Hatası' });
    }
};

exports.deleteService = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM services WHERE id = ?', [id]);
        res.json({ success: true, message: 'Hizmet silindi' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Silme Başarısız' });
    }
};
