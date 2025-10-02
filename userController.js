const User = require('./models/userModel');

const userController = {
  register: async (req, res) => {
    const { tipo_caracter, clave } = req.body;
    try {
      const userId = await User.create(tipo_caracter, clave);
      res.status(201).json({ message: 'Usuario registrado exitosamente', userId });
    } catch (err) {
      console.error('Error al registrar usuario:', err);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  login: async (req, res) => {
    const { tipo_caracter, clave } = req.body;
    try {
      const user = await User.findByUsername(tipo_caracter);
      if (!user) {
        return res.status(401).json({ error: 'Usuario no encontrado' });
      }
      const passwordMatch = await User.comparePassword(clave, user.clave);
      if (!passwordMatch) {
        return res.status(401).json({ error: 'Contraseña incorrecta', clave, userClave: user.clave, passwordMatch });
      }
      res.status(200).json({ message: 'Login exitoso', user: { id: user.usuario_id, username: user.tipo_caracter, userClave: user.clave, passwordMatch } });
    } catch (err) {
      console.error('Error en el login:', err);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
};

module.exports = userController;