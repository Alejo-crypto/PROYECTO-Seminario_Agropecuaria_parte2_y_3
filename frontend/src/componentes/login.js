import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect } from 'react';
import UserModule from './modulo-usuario.js'; // Ruta corregida (mismo directorio)
import ModuloInventario from './modulo-inventario.js'; // Importa el módulo de inventario

const LoginApp = () => {
  const [currentPage, setCurrentPage] = useState('loading');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loggedInUser, setLoggedInUser] = useState(null);

  const menuItems = [
    { name: 'Compras', icon: '📦', page: 'menu' },
    { name: 'Ventas', icon: '📈', page: 'menu' },
    { name: 'Solicitudes de pedidos', icon: '🚚', page: 'menu' },
    { name: 'Usuarios', icon: <img src="./images/mod-usuario-img.png" alt="Usuarios" style={{ width: '50px', height: '50px' }} />, page: 'users' },
    { name: 'Facturas', icon: '🧾', page: 'menu' },
    { name: 'Inventario', icon: <img src="./images/inventario.png" alt="Inventario" style={{ width: '50px', height: '50px' }} />, page: 'inventario' },
    { name: 'Capacitación', icon: '👨‍🏫', page: 'menu' },
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage('fading');
      setTimeout(() => setCurrentPage('login'), 500);
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const loginUrl = 'http://localhost:5000/api/login'; // Cambiado: Ahora es /api/login

    try {
      const response = await fetch(loginUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo_caracter: username, clave: password }),
      });

      const data = await response.json();
      console.log('Login Response:', response.status, data); // Depuración

      if (response.ok) {
        setIsAuthenticated(true);
        setLoggedInUser(username);
        setCurrentPage('fading');
        setTimeout(() => setCurrentPage('menu'), 500);
      } else {
        setError(data.error || 'Error en el login');
      }
    } catch (err) {
      console.error('Error de red:', err);
      setError('No se pudo conectar al servidor. Verifica que esté funcionando.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setLoggedInUser(null);
    setCurrentPage('fading');
    setTimeout(() => setCurrentPage('login'), 500);
  };

  const handleMenuItemClick = (page) => {
    setCurrentPage(page === 'users' || page === 'inventario' ? 'fading' : page);
    setTimeout(() => setCurrentPage(page), 500);
  };

  const renderContent = () => {
    if (currentPage === 'loading') {
      return (
        <div className="d-flex flex-column align-items-center justify-content-center vh-100" style={{ backgroundImage: "url('./images/fondo_agropecuaria.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
          <style>{`
            .green-strip { background-color: #a3cfbb; height: 50px; }
            .top-green-strip { position: absolute; top: 0; width: 100%; }
            .bottom-green-strip { position: absolute; bottom: 0; width: 100%; }
            .spinner { width: 120px; height: 120px; margin: 20px auto; filter: brightness(1.5); }
            @keyframes spin { to { transform: rotate(360deg); } }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }
            .fade-in { animation: fadeIn 0.5s ease-in-out forwards; }
            .fade-out { animation: fadeOut 0.5s ease-in-out forwards; }
            .company-text { text-shadow: 2px 2px 4px rgba(0,0,0,0.5); color: #ffffff; }
          `}</style>
          <div className="top-green-strip green-strip"></div>
          <div className="text-center position-relative">
            <h1 className="display-3 fw-bold text-dark mb-4">AGROPECUARIA</h1>
            <h2 className="display-3 fw-bold company-text">MAIA S.A.</h2>
            <img src="./images/loding-icono.gif" alt="Loading" className="spinner" />
          </div>
          <div className="bottom-green-strip green-strip"></div>
        </div>
      );
    }

    if (currentPage === 'fading') {
      return (
        <div className="d-flex flex-column align-items-center justify-content-center vh-100 fade-out" style={{ backgroundImage: "url('./images/fondo_agropecuaria.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
          <style>{`
            .green-strip { background-color: #a3cfbb; height: 50px; }
            .top-green-strip { position: absolute; top: 0; width: 100%; }
            .bottom-green-strip { position: absolute; bottom: 0; width: 100%; }
            .spinner { width: 150px; height: 150px; margin: 20px auto; filter: brightness(1.5); }
            @keyframes spin { to { transform: rotate(360deg); } }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }
            .fade-in { animation: fadeIn 0.5s ease-in-out forwards; }
            .fade-out { animation: fadeOut 0.5s ease-in-out forwards; }
            .company-text { text-shadow: 2px 2px 4px rgba(0,0,0,0.5); color: #ffffff; }
          `}</style>
          <div className="top-green-strip green-strip"></div>
          <div className="text-center position-relative">
            <h1 className="display-3 fw-bold text-dark mb-4">AGROPECUARIA</h1>
            <h2 className="display-3 fw-bold company-text">MAIA S.A.</h2>
            <img src="./images/loding-icono.gif" alt="Loading" className="spinner" />
          </div>
          <div className="bottom-green-strip green-strip"></div>
        </div>
      );
    }

    if (currentPage === 'login') {
      return (
        <div className="d-flex flex-column align-items-center justify-content-center vh-100 fade-in" style={{ backgroundImage: "url('./images/fondo_agropecuaria.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
          <style>{`
            .bg-overlay { background-color: rgba(76, 175, 80, 0.2); }
            .bg-form-opacity { background-color: rgba(255, 255, 255, 0.75); }
            .backdrop-blur-md { backdrop-filter: blur(5px); }
            .btn-gradient { background: linear-gradient(180deg, rgba(160,119,76,1) 0%, rgba(135,100,64,1) 100%); }
            .green-strip { background-color: #a3cfbb; height: 50px; }
            .top-green-strip { position: absolute; top: 0; width: 100%; }
            .bottom-green-strip { position: absolute; bottom: 0; width: 100%; }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }
            .fade-in { animation: fadeIn 0.5s ease-in-out forwards; }
            .fade-out { animation: fadeOut 0.5s ease-in-out forwards; }
          `}</style>
          <div className="position-absolute w-100 h-100 bg-overlay"></div>
          <div className="top-green-strip green-strip"></div>
          <div className="position-relative d-flex flex-column flex-md-row align-items-center p-4 p-md-5">
            <div className="text-center text-md-start text-dark font-serif me-md-5 mb-4 mb-md-0">
              <h1 className="display-3 fw-bolder mb-2">AGROPECUARIA</h1>
              <h2 className="display-4 fw-bold">MAIA S.A.</h2>
            </div>
            <div className="bg-form-opacity p-5 rounded-3 shadow-lg border border-gray-200 w-100" style={{ maxWidth: '400px', backdropFilter: 'blur(5px)' }}>
              {loading && (
                <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center rounded-3" style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', zIndex: 10 }}>
                  <div className="spinner-border text-success" role="status"><span className="visually-hidden">Loading...</span></div>
                </div>
              )}
              <h3 className="h4 fw-bold text-gray-800 mb-4 text-center">Bienvenido</h3>
              <form onSubmit={handleLogin} className="d-flex flex-column gap-3">
                <div className="mb-3">
                  <label htmlFor="username" className="form-label text-sm font-medium text-gray-700">Nombre</label>
                  <input type="text" id="username" value={username} onChange={(e) => setUsername(e.target.value)} className="form-control" placeholder="Nombre del empleado" disabled={loading} />
                </div>
                <div className="mb-3">
                  <label htmlFor="password" className="form-label text-sm font-medium text-gray-700">Contraseña</label>
                  <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="form-control" placeholder="Contraseña" disabled={loading} />
                </div>
                {error && <p className="text-danger text-sm text-center">{error}</p>}
                <div className="d-flex justify-content-center align-items-center pt-4">
                  <button type="submit" disabled={loading} className="btn rounded-pill text-white fw-bold shadow-sm btn-gradient">Iniciar Sesión</button>
                </div>
              </form>
            </div>
          </div>
          <div className="bottom-green-strip green-strip"></div>
        </div>
      );
    }

    if (currentPage === 'menu' && isAuthenticated) {
      return (
        <div className="d-flex flex-column vh-100 fade-in" style={{ backgroundImage: "url('./images/fondo_agropecuaria.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
          <style>{`
            .bg-opacity-75 { background-color: rgba(255, 255, 255, 0.75); }
            .backdrop-blur-md { backdrop-filter: blur(8px); }
            .green-strip { background-color: #a3cfbb; height: 50px; }
            .top-green-strip { position: absolute; top: 0; width: 100%; }
            .bottom-green-strip { position: absolute; bottom: 0; width: 100%; }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }
            .fade-in { animation: fadeIn 0.5s ease-in-out forwards; }
            .fade-out { animation: fadeOut 0.5s ease-in-out forwards; }
            .menu-item { transition: transform 0.3s ease; }
            .menu-item:hover { transform: scale(1.1); }
          `}</style>
          <div className="top-green-strip green-strip"></div>
          <nav className="navbar navbar-expand-lg bg-opacity-75 backdrop-blur-md">
            <div className="container-fluid">
              <span className="navbar-brand h1 text-dark fw-bold">Menú principal</span>
              <div className="d-flex align-items-center">
                <span className="me-2 text-sm fw-semibold">Bienvenido, {loggedInUser || 'Usuario'}</span>
                <button onClick={handleLogout} className="btn btn-sm btn-secondary rounded-pill">Cerrar Sesión</button>
              </div>
            </div>
          </nav>
          <div className="d-flex flex-grow-1 flex-wrap justify-content-center align-items-center p-4 gap-4 gap-md-5">
            {menuItems.map((item, index) => (
              <div key={index} className="d-flex flex-column align-items-center justify-content-center bg-white bg-opacity-75 rounded-3 shadow-lg border border-gray-200 p-4 menu-item" style={{ width: '150px', height: '150px', cursor: 'pointer' }} onClick={() => handleMenuItemClick(item.page)}>
                {typeof item.icon === 'string' ? <span className="h1 mb-2">{item.icon}</span> : item.icon}
                <span className="text-center fw-medium text-dark">{item.name}</span>
              </div>
            ))}
          </div>
          <div className="bottom-green-strip green-strip"></div>
        </div>
      );
    }

    if (currentPage === 'users' && isAuthenticated) {
      return UserModule ? (
        <div className="d-flex flex-column vh-100 fade-in" style={{ backgroundImage: "url('./images/fondo_agropecuaria.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
          <style>{`
            .green-strip { background-color: #a3cfbb; height: 50px; }
            .top-green-strip { position: absolute; top: 0; width: 100%; }
            .bottom-green-strip { position: absolute; bottom: 0; width: 100%; }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            .fade-in { animation: fadeIn 0.5s ease-in-out forwards; }
          `}</style>
          <div className="top-green-strip green-strip"></div>
          <UserModule onMenuClick={handleMenuItemClick} />
          <div className="bottom-green-strip green-strip"></div>
        </div>
      ) : (
        <div className="d-flex flex-column align-items-center justify-content-center vh-100 fade-in" style={{ backgroundImage: "url('./images/fondo_agropecuaria.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
          <p className="text-danger">Error: El módulo de usuarios no se cargó correctamente. Verifica la importación.</p>
        </div>
      );
    }

    if (currentPage === 'inventario' && isAuthenticated) {
      return (
        <div className="d-flex flex-column vh-100 fade-in" style={{ backgroundImage: "url('./images/fondo_agropecuaria.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
          <style>{`
            .green-strip { background-color: #a3cfbb; height: 50px; }
            .top-green-strip { position: absolute; top: 0; width: 100%; }
            .bottom-green-strip { position: absolute; bottom: 0; width: 100%; }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            .fade-in { animation: fadeIn 0.5s ease-in-out forwards; }
          `}</style>
          <div className="top-green-strip green-strip"></div>
          <ModuloInventario onMenuClick={handleMenuItemClick} />
          <div className="bottom-green-strip green-strip"></div>
        </div>
      );
    }

    return null;
  };

  return (
    <div>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" crossOrigin="anonymous" />
      <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" integrity="sha384-YvpcrYf0tY3lHB60NNkmXc5s9fDVZLESaAA55NDzOxhy9GkcIdslK1eN7N6jIeHz" crossOrigin="anonymous"></script>
      <style>{`
        body { font-family: sans-serif; }
        .vh-100 { min-height: 100vh; }
      `}</style>
      {renderContent()}
    </div>
  );
};

export default LoginApp;