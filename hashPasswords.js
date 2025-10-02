// hashPasswords.js (creación de contraseñas hash)
const db = require('./db/db');
const bcrypt = require('bcryptjs');

(async () => {
  try {
    const plainPasswords = [
      { usuario_id: 1, tipo_caracter: 'juan123', clave: 'pass123' } // Ajusta según tu base de datos
      /*{ usuario_id: 2, tipo_caracter: 'maria456', clave: 'pass456' },    // Ajusta si hay más usuarios
      { usuario_id: 3, tipo_caracter: 'mario456', clave: 'pass789' } //<< (si coloco otra contraseña, me tira */
    ];

    for (const user of plainPasswords) {
      const fixedSalt = await bcrypt.genSalt(10);  
      //const hashedPassword = await bcrypt.hash(user.clave, 10);
      const hashedPassword = await bcrypt.hash(user.clave, fixedSalt);
      console.log(`Usuario ${user.tipo_caracter} (ID: ${user.usuario_id}): ${hashedPassword}`);
      await db.execute('UPDATE usuario SET clave = ? WHERE usuario_id = ?', [hashedPassword, user.usuario_id]); //<<< Actualiza la tabla y columna según el inicio
    }
    console.log('Hasheo y actualización completados.');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await db.end();
  }
})(); 