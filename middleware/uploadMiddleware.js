const multer = require('multer');
const path = require('path');

// Storage Engine
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Use absolute path relative to this file to ensure it goes to server/public/uploads
        cb(null, path.join(__dirname, '../public/uploads/'));
    },
    filename: function (req, file, cb) {
        // Create unique filename: project-timestamp.jpg
        cb(null, 'project-' + Date.now() + path.extname(file.originalname));
    }
});

// File Filter (Images Only)
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Sadece resim dosyaları yüklenebilir!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

module.exports = upload;
