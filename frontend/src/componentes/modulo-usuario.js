import React, { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { Pagination } from 'react-bootstrap'; // Importamos el componente de paginación de react-bootstrap

const UserModule = ({ onMenuClick }) => {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [userToDeleteId, setUserToDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // INICIO DE CAMBIO PARA PAGINACIÓN
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(3); // Mostramos 3 usuarios por página
  // FIN DE CAMBIO PARA PAGINACIÓN

  // Estado para el ordenamiento por Nombre Completo (asc o desc)
  const [sortOrder, setSortOrder] = useState('asc'); // Por defecto ascendente (A-Z)

  const editIcon = './images/Editar.png';
  const deleteIcon = './images/Borrar.png';
  const newIcon = './images/Nuevo.png';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [usersResponse, rolesResponse] = await Promise.all([
        fetch('http://localhost:5000/api/users'),
        fetch('http://localhost:5000/api/users/roles'),
      ]);

      if (!usersResponse.ok) throw new Error(`Error al cargar usuarios: ${usersResponse.status}`);
      if (!rolesResponse.ok) throw new Error(`Error al cargar roles: ${rolesResponse.status}`);

      const usersData = await usersResponse.json();
      const rolesData = await rolesResponse.json();

      console.log('Usuarios recibidos:', usersData);
      if (!Array.isArray(usersData)) throw new Error('Datos de usuarios inválidos');
      if (!Array.isArray(rolesData)) throw new Error('Datos de roles inválidos');

      setUsers(usersData);
      setRoles(rolesData);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      usuario_id: user.usuario_id,
      nombre: user.nombre || '',
      apellido: user.apellido || '',
      correo: user.correo || '',
      direccion: user.direccion || '',
      dpi: user.dpi || '',
      tipo_caracter: user.tipo_caracter || '',
      clave: '',
      Rol_id: user.Rol_id || '',
    });
    setShowModal(true);
  };

  const handleNew = () => {
    setEditingUser(null);
    setFormData({
      nombre: '',
      apellido: '',
      correo: '',
      direccion: '',
      dpi: '',
      tipo_caracter: '',
      clave: '',
      Rol_id: '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.nombre || !formData.Rol_id || !formData.tipo_caracter) {
        setError('Nombre, Tipo Carácter y Rol son obligatorios');
        return;
    }
    if (!editingUser && !formData.clave) {
        setError('La contraseña es obligatoria para nuevos usuarios');
        return;
    }

    setLoading(true);
    setError('');

    try {
      let url = 'http://localhost:5000/api/users';
      let method = 'POST';

      if (editingUser) {
        url = `http://localhost:5000/api/users/${editingUser.usuario_id}`;
        method = 'PUT';
        if (formData.clave === '') {
          const newFormData = { ...formData };
          delete newFormData.clave;
          setFormData(newFormData);
        }
      }

      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`${errorData.error || 'Error en la operación'}${errorData.details ? `: ${errorData.details}` : ''}`);
      }

      setSuccessMessage(`Usuario ${editingUser ? 'actualizado' : 'creado'} exitosamente.`);
      setShowSuccessModal(true);
      fetchData();
      setShowModal(false);
    } catch (err) {
      setError(`Error: ${err.message}`);
      console.error('Error al guardar usuario:', err);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (id) => {
    setUserToDeleteId(id);
    setShowDeleteConfirmModal(true);
    setDeleteError('');
  };

  const executeDelete = async () => {
    setDeleteLoading(true);
    setDeleteError('');
    try {
      const response = await fetch(`http://localhost:5000/api/users/${userToDeleteId}`, { method: 'DELETE' });
      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (jsonErr) {
          errorData = { error: await response.text() };
        }
        throw new Error(errorData.error || 'Error al eliminar usuario');
      }
      setSuccessMessage('Usuario eliminado exitosamente.');
      setShowSuccessModal(true);
      fetchData();
      setShowDeleteConfirmModal(false);
    } catch (err) {
      setDeleteError(`Error: ${err.message}`);
      console.error('Error al eliminar usuario:', err);
    } finally {
      setDeleteLoading(false);
    }
  };

  // Función para ordenar los usuarios por Nombre Completo
  const sortUsers = (order) => {
    const sortedUsers = [...users].sort((a, b) => {
      const nameA = `${a.nombre || ''} ${a.apellido || ''}`.toLowerCase();
      const nameB = `${b.nombre || ''} ${b.apellido || ''}`.toLowerCase();
      if (order === 'asc') {
        return nameA.localeCompare(nameB);
      } else {
        return nameB.localeCompare(nameA);
      }
    });
    setUsers(sortedUsers);
    setSortOrder(order);
    setCurrentPage(1); // Resetear a la primera página después de ordenar
  };

  // INICIO DE CAMBIO PARA PAGINACIÓN
  // Lógica para obtener los usuarios de la página actual
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentUsers = users.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(users.length / itemsPerPage);

  // Función para cambiar de página
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Array de números de página para renderizar los botones
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }
  // FIN DE CAMBIO PARA PAGINACIÓN

  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundImage: "url('./images/fondo_agropecuaria.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <style>{`
        /* Estilos generales */
        .bg-overlay { background-color: rgba(76, 175, 80, 0.2); }
        .table-container {
          background-color: #f0e7db;
          border-radius: 10px;
          padding: 20px;
          margin: 20px auto;
        }
        .btn-gradient {
          background: linear-gradient(180deg, rgba(160,119,76,1) 0%, rgba(135,100,64,1) 100%);
          color: white;
          border: none;
        }
        .btn-gradient:hover {
          background: linear-gradient(180deg, rgba(135,100,64,1) 0%, rgba(160,119,76,1) 100%);
          color: white;
        }
        .icon-btn {
          background-color: transparent;
          border: none;
          border-radius: 50%;
          margin-left: 5px;
          padding: 0;
          line-height: 1;
        }
        .icon-btn img {
          width: 25px;
          height: 25px;
          vertical-align: middle;
        }
        .table th, .table td {
          vertical-align: middle;
        }
        .form-row {
          display: flex;
          flex-wrap: wrap;
          margin-right: -15px;
          margin-left: -15px;
        }
        .form-group {
          padding-right: 15px;
          padding-left: 15px;
          margin-bottom: 1rem;
          flex: 1 0 50%;
        }
        .form-group.full-width {
          flex: 1 0 100%;
        }

        /* Estilos específicos para los Modals */
        .custom-modal-header {
          background-color: #2c2c2c;
          color: white;
          border-bottom: 1px solid #444;
          padding: 1rem;
        }
        .custom-modal-title {
          font-size: 1.25rem;
          font-weight: bold;
        }
        .custom-modal-body {
          background-color: #3e3e3e;
          color: white;
          padding: 2rem;
          text-align: center;
        }
        .custom-modal-footer {
          background-color: #3e3e3e;
          border-top: 1px solid #444;
          display: flex;
          justify-content: center;
          padding: 1rem;
        }
        .custom-modal-footer .btn {
          min-width: 100px;
          margin: 0 10px;
          padding: 10px 20px;
          border-radius: 8px;
          font-weight: bold;
        }
        .btn-cancel-custom {
          background-color: #6c757d;
          color: white;
          border: none;
        }
        .btn-cancel-custom:hover {
          background-color: #5a6268;
          color: white;
        }
        .btn-confirm-custom {
          background-color: #28a745;
          color: white;
          border: none;
        }
        .btn-confirm-custom:hover {
          background-color: #218838;
          color: white;
        }
        .btn-ok-custom {
          background-color: #28a745;
          color: white;
          border: none;
        }
        .btn-ok-custom:hover {
          background-color: #218838;
          color: white;
        }
          /*Este es el ordenamiento de ascendente/Descendente*/ 
        .sort-button { 
          background: none;
          border: none;
          cursor: pointer;
          font-size: 14px;
          color: black;
          margin-left: 5px;
          /*Este es el ordenamiento de ascendente/Descendente*/
        }
        .sort-button.active {
          font-weight: bold;
        }
      `}</style>
      <div className="flex-grow-1 d-flex justify-content-center align-items-center">
        <div className="table-container w-75">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="mb-0">Usuarios</h2>
            <div>
              <button className="btn btn-sm btn-light rounded-pill me-2" onClick={handleNew}>
                <img src={newIcon} alt="Nuevo" style={{ width: '20px', height: '20px', marginRight: '5px' }} />
                Nuevo Usuario
              </button>
              <button className="btn btn-sm btn-light rounded-pill" onClick={() => onMenuClick('menu')}>
                Menú principal
              </button>
            </div>
          </div>
          {error && <p className="text-danger text-center">{error}</p>}
          {loading ? (
            <div className="text-center">
              <div className="spinner-border text-success" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
            </div>
          ) : users.length === 0 && !error ? (
            <p className="text-center">No se encontraron usuarios.</p>
          ) : (
            <>
              <div style={{ maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }}>
                <table className="table table-bordered table-striped">
                  <thead className="bg-success text-white sticky-top">
                    <tr>
                      <th>Id</th>
                      <th>Usuario</th> {/* Cambio: Tipo Carácter a Usuario */}
                      <th>
                        Nombre Completo
                        <button 
                          className={`sort-button ${sortOrder === 'asc' ? 'active' : ''}`} 
                          onClick={() => sortUsers('asc')}
                        >
                          ↓↑ A
                        </button>
                        |
                        <button 
                          className={`sort-button ${sortOrder === 'desc' ? 'active' : ''}`} 
                          onClick={() => sortUsers('desc')}
                        >
                          Z ↓↑
                        </button>
                      </th>
                      <th>Correo</th>
                      <th>Dirección</th>
                      <th>DPI</th>
                      <th>Rol</th>
                      <th>Opciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* INICIO DE CAMBIO PARA MOSTRAR SÓLO LOS USUARIOS DE LA PÁGINA ACTUAL */}
                    {currentUsers.map((user, index) => (
                      <tr key={user.usuario_id}>
                        <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                        <td>{user.tipo_caracter || 'N/A'}</td>
                        <td>{`${user.nombre || ''} ${user.apellido || ''}`.trim() || 'N/A'}</td>
                        <td>{user.correo || 'N/A'}</td>
                        <td>{user.direccion || 'N/A'}</td>
                        <td>{user.dpi || 'N/A'}</td>
                        <td>{roles.find(rol => rol.id === user.Rol_id)?.nombre_rol || 'N/A'}</td>
                        <td>
                          <button className="icon-btn" onClick={() => handleEdit(user)}>
                            <img src={editIcon} alt="Editar" />
                          </button>
                          <button className="icon-btn" onClick={() => confirmDelete(user.usuario_id)}>
                            <img src={deleteIcon} alt="Borrar" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {/* FIN DE CAMBIO */}
                  </tbody>
                </table>
              </div>
              {/* INICIO DE CAMBIO: RENDERIZADO DE LA PAGINACIÓN */}
              <div className="d-flex justify-content-center mt-3">
                <Pagination>
                  <Pagination.First onClick={() => paginate(1)} disabled={currentPage === 1} />
                  <Pagination.Prev onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} />
                  {pageNumbers.map(number => (
                    <Pagination.Item key={number} active={number === currentPage} onClick={() => paginate(number)}>
                      {number}
                    </Pagination.Item>
                  ))}
                  <Pagination.Next onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages} />
                  <Pagination.Last onClick={() => paginate(totalPages)} disabled={currentPage === totalPages} />
                </Pagination>
              </div>
              {/* FIN DE CAMBIO */}
            </>
          )}
        </div>
      </div>

      {/* Modal para Crear/Editar Usuario */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form>
            <div className="form-row">
              <div className="form-group">
                <label>Nombre</label>
                <input type="text" name="nombre" value={formData.nombre || ''} onChange={handleChange} className="form-control" required />
              </div>
              <div className="form-group">
                <label>Apellido</label>
                <input type="text" name="apellido" value={formData.apellido || ''} onChange={handleChange} className="form-control" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Correo</label>
                <input type="email" name="correo" value={formData.correo || ''} onChange={handleChange} className="form-control" />
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <input type="text" name="direccion" value={formData.direccion || ''} onChange={handleChange} className="form-control" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>DPI</label>
                <input type="text" name="dpi" value={formData.dpi || ''} onChange={handleChange} className="form-control" />
              </div>
              <div className="form-group">
                <label>Tipo Carácter</label>
                <input type="text" name="tipo_caracter" value={formData.tipo_caracter || ''} onChange={handleChange} className="form-control" required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Clave</label>
                <input type="password" name="clave" value={formData.clave || ''} onChange={handleChange} className="form-control" required={!editingUser} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group full-width">
                <label>Rol</label>
                <select name="Rol_id" value={formData.Rol_id || ''} onChange={handleChange} className="form-control" required disabled={roles.length === 0}>
                  <option value="">Seleccione un Rol</option>
                  {roles.map((rol) => (
                    <option key={rol.id} value={rol.id}>{`${rol.id} - ${rol.nombre_rol}`}</option>
                  ))}
                </select>
                {roles.length === 0 && <p className="text-danger">No se pudieron cargar los roles. Intente recargar.</p>}
              </div>
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cerrar</Button>
          <Button className="btn-gradient" onClick={handleSave} disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Guardando...
              </>
            ) : (
              'Guardar'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* NUEVO: Modal de Confirmación de Eliminación (Estilo Figma) */}
      <Modal show={showDeleteConfirmModal} onHide={() => setShowDeleteConfirmModal(false)} centered>
        <Modal.Header className="custom-modal-header" closeButton>
          <Modal.Title className="custom-modal-title">Confirmar Eliminación</Modal.Title>
        </Modal.Header>
        <Modal.Body className="custom-modal-body">
          <p className="mb-4">¿Estás seguro de querer eliminar?</p>
          {deleteError && <p className="text-danger">{deleteError}</p>}
        </Modal.Body>
        <Modal.Footer className="custom-modal-footer">
          <Button variant="secondary" className="btn-cancel-custom" onClick={() => setShowDeleteConfirmModal(false)} disabled={deleteLoading}>
            Cancelar
          </Button>
          <Button variant="danger" className="btn-confirm-custom" onClick={executeDelete} disabled={deleteLoading}>
            {deleteLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Confirmando...
              </>
            ) : (
              'Confirmar'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* NUEVO: Modal de Éxito (Estilo Figma) */}
      <Modal show={showSuccessModal} onHide={() => setShowSuccessModal(false)} centered>
        <Modal.Header className="custom-modal-header" closeButton>
          <Modal.Title className="custom-modal-title">Operación Exitosa</Modal.Title>
        </Modal.Header>
        <Modal.Body className="custom-modal-body">
          <p className="mb-4">{successMessage}</p>
        </Modal.Body>
        <Modal.Footer className="custom-modal-footer">
          <Button className="btn-ok-custom" onClick={() => setShowSuccessModal(false)}>
            Ok
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default UserModule;