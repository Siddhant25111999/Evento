const router = require('express').Router();
const { auth } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ctrl = require('../controllers/event.controller');

const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.get('/', ctrl.listEvents);
router.get('/:id', ctrl.getEvent);
// router.post('/', auth(['organizer', 'admin']), upload.single('banner'), ctrl.createEvent);
// router.put('/:id', auth(['organizer', 'admin']), upload.single('banner'), ctrl.updateEvent);
// router.delete('/:id', auth(['organizer', 'admin']), ctrl.deleteEvent);

module.exports = router;
