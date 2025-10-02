// userModel.js
const db = require('../db/db');
const bcrypt = require('bcryptjs');

const User = {
  // Encuentra un usuario por su nombre de usuario
  findByUsername: async (username) => {
    console.log('Valor de username enviado a la consulta:', username); // Depuración: muestra el valor de username
    // Asegúrate de que el campo de la base de datos sea 'tipo_caracter'
    const [rows] = await db.execute('SELECT * FROM usuario WHERE tipo_caracter = ?', [username]);
    console.log('Resultado de la consulta (rows):', rows); // Depuración: muestra las filas devueltas
    return rows[0];
  },

  // Crea un nuevo usuario
  create: async (username, password) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.execute(
      'INSERT INTO usuario (tipo_caracter, clave) VALUES (?, ?)',
      [username, hashedPassword]
    );
    return result.insertId;
  },

  // Verifica una contraseña
  comparePassword: async (password, hashedPassword) => {
    // La función bcrypt.compare() se encarga de todo el proceso.
    // Solo necesita la contraseña en texto plano (del formulario) y el hash de la base de datos.
    return bcrypt.compare(password, hashedPassword);
  }
};

module.exports = User;
