import pool from '../config/db.js';
import { sendRegistrationMail } from '../config/mailer.js';
import fs from 'fs';
import path from 'path';

const uploadsDir = path.resolve('uploads');

export async function listUsers(req, res) {
  const [rows] = await pool.query('SELECT * FROM users ORDER BY id DESC');
  res.json(rows);
}

export async function getUser(req, res) {
  const id = Number(req.params.id);
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  if (!rows.length) return res.status(404).json({ message: 'User not found' });
  res.json(rows[0]);
}

export async function createUser(req, res) {
  const { name, email, phone } = req.body;
  if (!name || !email || !phone) {
    if (req.file) {
      // cleanup uploaded file if validation fails
      fs.unlink(path.join(uploadsDir, req.file.filename), () => {});
    }
    return res.status(400).json({ message: 'name, email, phone are required' });
  }

  // Store file path if available
  const profilePath = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const [result] = await pool.query(
      'INSERT INTO users (name, email, phone, profile_picture) VALUES (?, ?, ?, ?)',
      [name, email, phone, profilePath]
    );

    // Send email (don't block response on failure)
    sendRegistrationMail({ to: email, name }).catch((e) => {
      console.error('Email send failed:', e.message);
    });

    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    // Duplicate email or other DB error
    if (req.file) fs.unlink(path.join(uploadsDir, req.file.filename), () => {});
    console.error(err);
    return res.status(500).json({ message: 'DB Error', detail: err.message });
  }
}

export async function updateUser(req, res) {
  const id = Number(req.params.id);
  const { name, email, phone } = req.body;

  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  if (!rows.length) {
    if (req.file) {
      fs.unlink(path.join(uploadsDir, req.file.filename), () => {});
    }
    return res.status(404).json({ message: 'User not found' });
  }

  const existing = rows[0];
  let newProfilePath = existing.profile_picture;

  if (req.file) {
    // delete old file if exists
    if (existing.profile_picture) {
      const oldPath = path.resolve('.' + existing.profile_picture);
      fs.unlink(oldPath, () => {});
    }
    newProfilePath = `/uploads/${req.file.filename}`;
  }

  const newName = name ?? existing.name;
  const newEmail = email ?? existing.email;
  const newPhone = phone ?? existing.phone;

  try {
    await pool.query(
      'UPDATE users SET name=?, email=?, phone=?, profile_picture=? WHERE id=?',
      [newName, newEmail, newPhone, newProfilePath, id]
    );
    const [rows2] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    res.json(rows2[0]);
  } catch (err) {
    if (req.file) fs.unlink(path.join(uploadsDir, req.file.filename), () => {});
    console.error(err);
    res.status(500).json({ message: 'DB Error', detail: err.message });
  }
}

export async function deleteUser(req, res) {
  const id = Number(req.params.id);

  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  if (!rows.length) return res.status(404).json({ message: 'User not found' });

  const user = rows[0];

  await pool.query('DELETE FROM users WHERE id = ?', [id]);

  if (user.profile_picture) {
    const filePath = path.resolve('.' + user.profile_picture);
    fs.unlink(filePath, () => {});
  }

  res.json({ message: 'Deleted', id });
}
