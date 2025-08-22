import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';

import { listUsers, getUser, createUser, updateUser, deleteUser } from '../controllers/users.controller.js';

const router = Router();

// Ensure uploads dir exists (inside backend/uploads)
const uploadDir = path.resolve('uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = crypto.randomBytes(16).toString('hex');
    cb(null, base + ext.toLowerCase());
  }
});

function fileFilter(req, file, cb) {
  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error('Only images are allowed (jpg, png, gif, webp)'));
  }
  cb(null, true);
}

const upload = multer({ storage, fileFilter, limits: { fileSize: 3 * 1024 * 1024 } }); // 3MB

// Routes
router.get('/', listUsers);
router.get('/:id', getUser);
router.post('/', upload.single('profilePicture'), createUser);
router.put('/:id', upload.single('profilePicture'), updateUser);
router.delete('/:id', deleteUser);

export default router;
