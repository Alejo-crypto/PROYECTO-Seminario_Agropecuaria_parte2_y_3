import React, { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { Pagination } from 'react-bootstrap';

const ModuloInventario = ({ onMenuClick }) => {
  const [inventory, setInventory] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(3);
  const [sortOrder, setSortOrder] = useState('asc');

  const editIcon = './images/Editar.png';
  const deleteIcon = './images/Borrar.png';
  const newIcon = './images/Nuevo.png';

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/inventario');
      if (!response.ok) throw new Error('Error al cargar inventario');
      const data = await response.json();
      setInventory(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      'ID-INV': item['ID-INV'],
      MARCA: item.MARCA,
      DESCRIPCIÓN: item.DESCRIPCIÓN,
      'COD.BODEGA': item['COD.BODEGA'],
      CANTIDAD: item.CANTIDAD,
      ESTADO: item.ESTADO,
      'PRECIO UNITARIO': item['PRECIO UNITARIO'],
    });
    setShowModal(true);
  };

  const handleNew = () => {
    setEditingItem(null);
    setFormData({
      'ID-INV': '',
      MARCA: '',
      DESCRIPCIÓN: '',
      'COD.BODEGA': '',
      CANTIDAD: '',
      ESTADO: 'Aceptable',
      'PRECIO UNITARIO': '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.MARCA || !formData.DESCRIPCIÓN || !formData.CANTIDAD) {
      setError('Campos obligatorios faltantes');
      return;
    }
    setLoading(true);
    setError('');
    try {
      let url = 'http://localhost:5000/api/inventario';
      let method = 'POST';
      if (editingItem) {
        url += `/${editingItem['ID-INV']}`;
        method = 'PUT';
      }
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!response.ok) throw new Error('Error al guardar');
      setError('Ítem guardado exitosamente');
      fetchInventory();
      setShowModal(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (id) => {
    console.log('Eliminar item con ID:', id);
  };

  const sortInventory = (order) => {
    const sorted = [...inventory].sort((a, b) => {
      const descA = a.DESCRIPCIÓN.toLowerCase();
      const descB = b.DESCRIPCIÓN.toLowerCase();
      return order === 'asc' ? descA.localeCompare(descB) : descB.localeCompare(descA);
    });
    setInventory(sorted);
    setSortOrder(order);
    setCurrentPage(1);
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = inventory.slice(indexOfFirstItem, indexOfLastItem);ZX
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundImage: "url('./images/fondo_agropecuaria.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <style>{`
        .green-strip { background-color: #a3cfbb; height: 50px; }
        .top-green-strip { position: absolute; top: 0; width: 100%; }
        .bottom-green-strip { position: absolute; bottom: 0; width: 100%; }
        .bg-opacity-75 { background-color: rgba(255, 255, 255, 0.75); }
        .backdrop-blur-md { backdrop-filter: blur(8px); }
        .btn-gradient { background: linear-gradient(180deg, rgba(160,119,76,1) 0%, rgba(135,100,64,1) 100%); }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .fade-in { animation: fadeIn 0.5s ease-in-out forwards; }
        .table-container { max-height: calc(100vh - 200px); overflow-y: auto; }
        .sort-button { background: none; border: none; cursor: pointer; font-weight: bold; color: #4CAF50; }
        .sort-button.active { color: #2E7D32; }
        .icon-btn img { width: 16px; height: 16px; } /* Estilo para estandarizar los íconos */
      `}</style>
      <div className="top-green-strip green-strip"></div>
      <div className="flex-grow-1 d-flex justify-content-center align-items-center">
        <div className="table-container w-75">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="mb-0">Inventario</h2>
            <div>
              <button className="btn btn-sm btn-light rounded-pill me-2" onClick={handleNew}>
                <img src={newIcon} alt="Nuevo" style={{ width: '16px', height: '16px', marginRight: '5px' }} />
                Nuevo Ítem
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
          ) : inventory.length === 0 ? (
            <p className="text-center">No se encontraron ítems.</p>
          ) : (
            <>
              <table className="table table-bordered table-striped">
                <thead className="bg-success text-white sticky-top">
                  <tr><th>ID-INV</th><th>MARCA</th><th>
                    DESCRIPCIÓN<button className={`sort-button ${sortOrder === 'asc' ? 'active' : ''}`} onClick={() => sortInventory('asc')}>↓↑ A</button>|<button className={`sort-button ${sortOrder === 'desc' ? 'active' : ''}`} onClick={() => sortInventory('desc')}>Z ↓↑</button>
                  </th><th>COD.BODEGA</th><th>CANTIDAD</th><th>ESTADO</th><th>PRECIO UNITARIO</th><th>Opciones</th></tr>
                </thead>
                <tbody>
                  {currentItems.map((item, index) => (
                    <tr key={item['ID-INV']}><td>{item['ID-INV']}</td><td>{item.MARCA}</td><td>{item.DESCRIPCIÓN}</td><td>{item['COD.BODEGA']}</td><td>{item.CANTIDAD}</td><td>{item.ESTADO}</td><td>{item['PRECIO UNITARIO']}</td><td>
                      <button className="icon-btn" onClick={() => handleEdit(item)}><img src={editIcon} alt="Editar" style={{ width: '16px', height: '16px' }} /></button>
                      <button className="icon-btn" onClick={() => confirmDelete(item['ID-INV'])}><img src={deleteIcon} alt="Borrar" style={{ width: '16px', height: '16px' }} /></button>
                    </td></tr>
                  ))}
                </tbody>
              </table>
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
            </>
          )}
        </div>
      </div>
      <div className="bottom-green-strip green-strip"></div>

      {/* Modal para Crear/Editar Ítem */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingItem ? 'Editar Ítem' : 'Nuevo Ítem'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form>
            <div className="form-group">
              <label>MARCA</label>
              <input type="text" name="MARCA" value={formData.MARCA || ''} onChange={handleChange} className="form-control" required />
            </div>
            <div className="form-group">
              <label>DESCRIPCIÓN</label>
              <input type="text" name="DESCRIPCIÓN" value={formData.DESCRIPCIÓN || ''} onChange={handleChange} className="form-control" required />
            </div>
            <div className="form-group">
              <label>COD.BODEGA</label>
              <input type="text" name="COD.BODEGA" value={formData['COD.BODEGA'] || ''} onChange={handleChange} className="form-control" />
            </div>
            <div className="form-group">
              <label>CANTIDAD</label>
              <input type="number" name="CANTIDAD" value={formData.CANTIDAD || ''} onChange={handleChange} className="form-control" required />
            </div>
            <div className="form-group">
              <label>ESTADO</label>
              <select name="ESTADO" value={formData.ESTADO || ''} onChange={handleChange} className="form-control">
                <option value="Aceptable">Aceptable</option>
                <option value="Caducado">Caducado</option>
              </select>
            </div>
            <div className="form-group">
              <label>PRECIO UNITARIO</label>
              <input type="number" name="PRECIO UNITARIO" value={formData['PRECIO UNITARIO'] || ''} onChange={handleChange} className="form-control" step="0.01" />
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cerrar</Button>
          <Button className="btn-gradient text-white" onClick={handleSave} disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ModuloInventario;