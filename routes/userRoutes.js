const express = require('express');
const router = express.Router();
const userController = require('../userController');
const db = require('../db/db');
const bcrypt = require('bcryptjs'); // Asegúrate de importar bcrypt

router.post('/login', userController.login);

router.get('/users', async (req, res) => {
  try {
    const [users] = await db.execute(`
      SELECT
        u.usuario_id,
        u.nombre,
        u.apellido,
        u.correo,
        u.direccion,
        u.dpi,
        u.tipo_caracter,
        u.Rol_id,
        r.nombre_rol
      FROM usuario AS u
      LEFT JOIN rol AS r ON u.Rol_id = r.id
    `);
    res.json(users);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
});

router.get('/users/roles', async (req, res) => {
  try {
    const [roles] = await db.execute('SELECT id, nombre_rol FROM rol');
    res.json(roles);
  } catch (err) {
    console.error('Error fetching roles:', err);
    res.status(500).json({ error: 'Error al obtener roles' });
  }
});

router.post('/users', async (req, res) => {
  const { nombre, apellido, correo, direccion, dpi, tipo_caracter, clave, Rol_id } = req.body;
  try {
    if (!clave) {
      return res.status(400).json({ error: 'La contraseña es obligatoria' });
    }

    // Validar unicidad de tipo_caracter
    const [existingUser] = await db.execute('SELECT usuario_id FROM usuario WHERE tipo_caracter = ?', [tipo_caracter]);
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'El tipo de carácter ya está en uso' });
    }

    // Validar Rol_id si se proporciona
    if (Rol_id) {
      const [role] = await db.execute('SELECT id FROM rol WHERE id = ?', [Rol_id]);
      if (role.length === 0) {
        return res.status(400).json({ error: 'Rol_id inválido' });
      }
    }

    const hashedPassword = await bcrypt.hash(clave, 10);
    const [result] = await db.execute(
      'INSERT INTO usuario (nombre, apellido, correo, direccion, dpi, tipo_caracter, clave, Rol_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [nombre || null, apellido || null, correo || null, direccion || null, dpi || null, tipo_caracter, hashedPassword, Rol_id || null]
    );
    res.status(201).json({ message: 'Usuario creado', usuario_id: result.insertId });
  } catch (err) {
    console.error('Error creating user:', err);
    res.status(500).json({ error: 'Error al crear usuario', details: err.message || err.sqlMessage || 'Detalles no disponibles' });
  }
});

router.put('/users/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, correo, direccion, dpi, tipo_caracter, clave, Rol_id } = req.body;
  try {
    if (Rol_id) {
      const [roles] = await db.execute('SELECT id FROM rol WHERE id = ?', [Rol_id]);
      if (roles.length === 0) {
        return res.status(400).json({ error: 'Rol_id inválido' });
      }
    }

    const [currentUser] = await db.execute('SELECT clave FROM usuario WHERE usuario_id = ?', [id]);
    if (currentUser.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    const currentPassword = currentUser[0].clave;

    let hashedPassword = currentPassword;
    if (clave) {
      hashedPassword = await bcrypt.hash(clave, 10);
    }

    await db.execute(
      'UPDATE usuario SET nombre = ?, apellido = ?, correo = ?, direccion = ?, dpi = ?, tipo_caracter = ?, clave = ?, Rol_id = ? WHERE usuario_id = ?',
      [nombre || null, apellido || null, correo || null, direccion || null, dpi || null, tipo_caracter || null, hashedPassword, Rol_id || null, id]
    );
    res.json({ message: 'Usuario actualizado' });
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).json({ error: 'Error al actualizar usuario', details: err.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [user] = await db.execute('SELECT usuario_id FROM usuario WHERE usuario_id = ?', [id]);
    if (user.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    await db.execute('DELETE FROM usuario WHERE usuario_id = ?', [id]);
    res.json({ message: 'Usuario eliminado' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ error: 'Error al eliminar usuario', details: err.message });
  }
});

router.get('/inventario', async (req, res) => {
  try {
    const [inventory] = await db.execute(`
      SELECT 
        i.cod_inventario_id AS 'ID-INV',
        p.marca AS 'MARCA',
        p.descripcion AS 'DESCRIPCIÓN',
        b.nombre AS 'COD.BODEGA',
        i.cantidad AS 'CANTIDAD',
        i.estado AS 'ESTADO',
        p.precio_venta AS 'PRECIO UNITARIO'
      FROM inventario i
      LEFT JOIN bodega b ON i.cod_bodega = b.nombre
      LEFT JOIN producto p ON i.cod_inventario_id = p.inventario_cod_inventario_id
    `);
    res.json(inventory);
  } catch (err) {
    console.error('Error fetching inventory:', err);
    res.status(500).json({ error: 'Error al obtener inventario. Verificar' });
  }
});

module.exports = router;