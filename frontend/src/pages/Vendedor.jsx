import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { listarProductosApi, obtenerProductoPorIdApi } from '../services/productosApi.js'
import { listarPedidosApi, obtenerPedidoPorIdApi } from '../services/pedidosApi.js'
import { obtenerSesion, cerrarSesion } from '../services/usuariosService.js'
import PageHeader from '../components/templates/PageHeader.jsx'
import Alert from '../components/atoms/Alert.jsx'
import Badge from '../components/atoms/Badge.jsx'
import Button from '../components/atoms/Button.jsx'
import SearchBar from '../components/molecules/SearchBar.jsx'

function Vendedor({ seccionInicial = 'productos' }) {
    const navigate = useNavigate()
    const sesion = obtenerSesion() || {
        nombre: 'Vendedor',
        email: 'vendedor@pasteleria.cl',
        rol: 'vendedor',
    }

    const [seccionActiva, setSeccionActiva] = useState(seccionInicial)

    // Estado de productos
    const [productos, setProductos] = useState([])
    const [cargandoProductos, setCargandoProductos] = useState(true)
    const [busquedaProducto, setBusquedaProducto] = useState('')
    const [categoriaFiltro, setCategoriaFiltro] = useState('Todas')
    const [productoSeleccionado, setProductoSeleccionado] = useState(null)
    const [cargandoDetalleProducto, setCargandoDetalleProducto] = useState(false)

    // Estado de pedidos
    const [pedidos, setPedidos] = useState([])
    const [cargandoPedidos, setCargandoPedidos] = useState(true)
    const [busquedaPedido, setBusquedaPedido] = useState('')
    const [estadoFiltro, setEstadoFiltro] = useState('Todos')
    const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null)
    const [cargandoDetallePedido, setCargandoDetallePedido] = useState(false)

    const [mensaje, setMensaje] = useState('')
    const [tipoMensaje, setTipoMensaje] = useState('danger')

    useEffect(() => {
        setSeccionActiva(seccionInicial)
        setProductoSeleccionado(null)
        setPedidoSeleccionado(null)
    }, [seccionInicial])

    useEffect(() => {
        cargarProductos()
        cargarPedidos()
    }, [])

    async function cargarProductos() {
        try {
            setCargandoProductos(true)
            const datos = await listarProductosApi()
            setProductos(Array.isArray(datos) ? datos : [])
        } catch (error) {
            console.error('Error al cargar productos:', error)
            setMensaje(error.message || 'No se pudieron cargar los productos.')
            setTipoMensaje('danger')
        } finally {
            setCargandoProductos(false)
        }
    }

    async function cargarPedidos() {
        try {
            setCargandoPedidos(true)
            const datos = await listarPedidosApi()
            setPedidos(Array.isArray(datos) ? datos : [])
        } catch (error) {
            console.error('Error al cargar pedidos:', error)
            setMensaje(error.message || 'No se pudieron cargar los pedidos.')
            setTipoMensaje('danger')
        } finally {
            setCargandoPedidos(false)
        }
    }

    async function verDetalleProducto(id) {
        try {
            setCargandoDetalleProducto(true)
            setMensaje('')
            const detalle = await obtenerProductoPorIdApi(id)
            setProductoSeleccionado(detalle)
        } catch (error) {
            console.error('Error al obtener detalle del producto:', error)
            setMensaje(error.message || 'No se pudo cargar el detalle del producto.')
            setTipoMensaje('danger')
        } finally {
            setCargandoDetalleProducto(false)
        }
    }

    async function verDetallePedido(id) {
        try {
            setCargandoDetallePedido(true)
            setMensaje('')
            const detalle = await obtenerPedidoPorIdApi(id)
            setPedidoSeleccionado(detalle)
        } catch (error) {
            console.error('Error al obtener detalle del pedido:', error)
            setMensaje(error.message || 'No se pudo cargar el detalle del pedido.')
            setTipoMensaje('danger')
        } finally {
            setCargandoDetallePedido(false)
        }
    }

    function handleCerrarSesion() {
        cerrarSesion()
        navigate('/')
        window.location.reload()
    }

    function formatearPrecio(precio) {
        return (Number(precio) || 0).toLocaleString('es-CL', {
            style: 'currency',
            currency: 'CLP',
            maximumFractionDigits: 0,
        })
    }

    function formatearFecha(fecha) {
        if (!fecha) return 'No disponible'
        return new Date(fecha).toLocaleString('es-CL', {
            dateStyle: 'medium',
            timeStyle: 'short',
        })
    }

    function obtenerColorEstado(estado) {
        switch (estado?.toLowerCase()) {
            case 'pendiente':
                return 'warning'
            case 'confirmado':
                return 'primary'
            case 'preparando':
            case 'en preparación':
            case 'en preparacion':
            case 'enviado':
                return 'info'
            case 'entregado':
                return 'success'
            case 'cancelado':
                return 'danger'
            default:
                return 'secondary'
        }
    }

    function cambiarSeccion(seccion) {
        setSeccionActiva(seccion)
        setProductoSeleccionado(null)
        setPedidoSeleccionado(null)
        navigate(seccion === 'pedidos' ? '/vendedor/pedidos' : '/vendedor')
    }

    const categorias = ['Todas', ...new Set(productos.map((p) => p.categoria).filter(Boolean))]

    const productosFiltrados = productos.filter((p) => {
        const coincideTexto = `${p.nombre || ''} ${p.categoria || ''}`
            .toLowerCase()
            .includes(busquedaProducto.trim().toLowerCase())
        const coincideCategoria = categoriaFiltro === 'Todas' || p.categoria === categoriaFiltro
        return coincideTexto && coincideCategoria
    })

    const pedidosFiltrados = pedidos.filter((ped) => {
        const coincideTexto = `${ped.id || ''} ${ped.cliente?.nombre || ''} ${ped.cliente?.email || ''}`
            .toLowerCase()
            .includes(busquedaPedido.trim().toLowerCase())
        const coincideEstado =
            estadoFiltro === 'Todos' ||
            (ped.estado || '').toLowerCase() === estadoFiltro.toLowerCase()
        return coincideTexto && coincideEstado
    })

    return (
        <main>
            <PageHeader
                subtitle="Panel de Ventas"
                title="Consulta de Productos y Pedidos"
                description="Visualiza el catálogo disponible y el detalle de los pedidos registrados."
            />

            <section className="container py-4">
                {/* Barra de perfil y sesión del Vendedor */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <div>
                            <span className="badge text-bg-secondary me-2">VENDEDOR</span>
                            <strong>{sesion.nombre}</strong>
                            <span className="text-secondary ms-2 small">({sesion.email})</span>
                        </div>
                        <Button
                            variant="outline-dark"
                            size="sm"
                            onClick={handleCerrarSesion}
                        >
                            Cerrar sesión
                        </Button>
                    </div>
                </div>

                <Alert
                    tipo={tipoMensaje}
                    mensaje={mensaje}
                    onCerrar={() => setMensaje('')}
                />

                {/* Navegación interna de secciones permitidas */}
                <ul className="nav nav-pills mb-4 gap-2">
                    <li className="nav-item">
                        <button
                            type="button"
                            className={`nav-link ${seccionActiva === 'productos' ? 'active' : 'text-dark bg-light border'}`}
                            style={seccionActiva === 'productos' ? { backgroundColor: '#75452f' } : undefined}
                            onClick={() => cambiarSeccion('productos')}
                        >
                            Productos ({productos.length})
                        </button>
                    </li>
                    <li className="nav-item">
                        <button
                            type="button"
                            className={`nav-link ${seccionActiva === 'pedidos' ? 'active' : 'text-dark bg-light border'}`}
                            style={seccionActiva === 'pedidos' ? { backgroundColor: '#75452f' } : undefined}
                            onClick={() => cambiarSeccion('pedidos')}
                        >
                            Pedidos ({pedidos.length})
                        </button>
                    </li>
                </ul>

                {/* Sección Productos (solo lectura) */}
                {seccionActiva === 'productos' && (
                    <div className="row g-4">
                        <div className={productoSeleccionado ? 'col-12 col-lg-7' : 'col-12'}>
                            <div className="card border-0 shadow-sm">
                                <div className="card-body p-4">
                                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                                        <h2 className="h5 fw-bold mb-0">Listado de productos</h2>
                                        <div className="d-flex flex-wrap gap-2">
                                            <SearchBar
                                                id="buscarProductoVendedor"
                                                placeholder="Buscar producto..."
                                                value={busquedaProducto}
                                                onChange={(e) => setBusquedaProducto(e.target.value)}
                                            />
                                            <select
                                                className="form-select"
                                                aria-label="Filtrar por categoría"
                                                value={categoriaFiltro}
                                                onChange={(e) => setCategoriaFiltro(e.target.value)}
                                                style={{ width: 'auto' }}
                                            >
                                                {categorias.map((cat) => (
                                                    <option key={cat} value={cat}>
                                                        {cat}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {cargandoProductos ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-secondary" role="status">
                                                <span className="visually-hidden">Cargando productos...</span>
                                            </div>
                                        </div>
                                    ) : productosFiltrados.length === 0 ? (
                                        <p className="text-secondary text-center py-4 mb-0">
                                            No se encontraron productos con los filtros aplicados.
                                        </p>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-hover align-middle mb-0">
                                                <thead className="table-light">
                                                    <tr>
                                                        <th>Producto</th>
                                                        <th>Categoría</th>
                                                        <th>Precio</th>
                                                        <th>Stock</th>
                                                        <th className="text-end">Acción</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {productosFiltrados.map((producto) => {
                                                        const ofertaValida =
                                                            producto.enOferta === true &&
                                                            typeof producto.precioOferta === 'number' &&
                                                            producto.precioOferta > 0 &&
                                                            producto.precioOferta < producto.precio
                                                        const stock = typeof producto.stock === 'number' ? producto.stock : 0

                                                        return (
                                                            <tr key={producto.id}>
                                                                <td>
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <img
                                                                            src={producto.imagen || '/images/productos/default-pasteleria.jpg'}
                                                                            alt={producto.nombre}
                                                                            width={44}
                                                                            height={44}
                                                                            className="rounded object-fit-cover"
                                                                        />
                                                                        <div>
                                                                            <div className="fw-semibold">{producto.nombre}</div>
                                                                            {ofertaValida && (
                                                                                <Badge variant="danger" className="small">
                                                                                    En oferta
                                                                                </Badge>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td>{producto.categoria}</td>
                                                                <td>
                                                                    {ofertaValida ? (
                                                                        <div>
                                                                            <span className="fw-bold text-danger">
                                                                                {formatearPrecio(producto.precioOferta)}
                                                                            </span>
                                                                            <div className="small text-decoration-line-through text-secondary">
                                                                                {formatearPrecio(producto.precio)}
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <span className="fw-semibold">
                                                                            {formatearPrecio(producto.precio)}
                                                                        </span>
                                                                    )}
                                                                </td>
                                                                <td>
                                                                    <Badge
                                                                        variant={
                                                                            stock <= 0
                                                                                ? 'danger'
                                                                                : stock <= 5
                                                                                ? 'warning'
                                                                                : 'success'
                                                                        }
                                                                    >
                                                                        {stock <= 0 ? 'Agotado' : `${stock} uds.`}
                                                                    </Badge>
                                                                </td>
                                                                <td className="text-end">
                                                                    <Button
                                                                        size="sm"
                                                                        variant="outline-dark"
                                                                        onClick={() => verDetalleProducto(producto.id)}
                                                                    >
                                                                        Ver detalle
                                                                    </Button>
                                                                </td>
                                                            </tr>
                                                        )
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Panel de detalle del producto (solo lectura) */}
                        {productoSeleccionado && (
                            <div className="col-12 col-lg-5">
                                <div className="card border-0 shadow-sm">
                                    <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
                                        <h3 className="h6 fw-bold mb-0">Detalle del producto</h3>
                                        <button
                                            type="button"
                                            className="btn-close"
                                            aria-label="Cerrar detalle"
                                            onClick={() => setProductoSeleccionado(null)}
                                        />
                                    </div>
                                    <div className="card-body p-4">
                                        {cargandoDetalleProducto ? (
                                            <div className="text-center py-4">
                                                <div className="spinner-border text-secondary" role="status" />
                                            </div>
                                        ) : (
                                            <>
                                                <img
                                                    src={productoSeleccionado.imagen || '/images/productos/default-pasteleria.jpg'}
                                                    alt={productoSeleccionado.nombre}
                                                    className="img-fluid rounded mb-3 w-100"
                                                    style={{ maxHeight: '240px', objectFit: 'cover' }}
                                                />
                                                <span className="badge text-bg-light border mb-2">
                                                    {productoSeleccionado.categoria}
                                                </span>
                                                <h4 className="h5 fw-bold">{productoSeleccionado.nombre}</h4>
                                                <p className="text-secondary small mb-3">
                                                    {productoSeleccionado.descripcion || 'Sin descripción disponible.'}
                                                </p>

                                                <ul className="list-group list-group-flush">
                                                    <li className="list-group-item px-0 d-flex justify-content-between">
                                                        <span className="text-secondary">ID</span>
                                                        <span className="fw-semibold">#{productoSeleccionado.id}</span>
                                                    </li>
                                                    <li className="list-group-item px-0 d-flex justify-content-between">
                                                        <span className="text-secondary">Precio normal</span>
                                                        <span className="fw-semibold">
                                                            {formatearPrecio(productoSeleccionado.precio)}
                                                        </span>
                                                    </li>
                                                    {productoSeleccionado.enOferta && productoSeleccionado.precioOferta && (
                                                        <li className="list-group-item px-0 d-flex justify-content-between">
                                                            <span className="text-secondary">Precio oferta</span>
                                                            <span className="fw-bold text-danger">
                                                                {formatearPrecio(productoSeleccionado.precioOferta)}
                                                            </span>
                                                        </li>
                                                    )}
                                                    <li className="list-group-item px-0 d-flex justify-content-between">
                                                        <span className="text-secondary">Stock disponible</span>
                                                        <span className="fw-semibold">
                                                            {productoSeleccionado.stock ?? 0} unidades
                                                        </span>
                                                    </li>
                                                </ul>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Sección Pedidos (solo lectura) */}
                {seccionActiva === 'pedidos' && (
                    <div className="row g-4">
                        <div className={pedidoSeleccionado ? 'col-12 col-lg-7' : 'col-12'}>
                            <div className="card border-0 shadow-sm">
                                <div className="card-body p-4">
                                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                                        <h2 className="h5 fw-bold mb-0">Listado de pedidos</h2>
                                        <div className="d-flex flex-wrap gap-2">
                                            <SearchBar
                                                id="buscarPedidoVendedor"
                                                placeholder="Buscar por ID o cliente..."
                                                value={busquedaPedido}
                                                onChange={(e) => setBusquedaPedido(e.target.value)}
                                            />
                                            <select
                                                className="form-select"
                                                aria-label="Filtrar por estado"
                                                value={estadoFiltro}
                                                onChange={(e) => setEstadoFiltro(e.target.value)}
                                                style={{ width: 'auto' }}
                                            >
                                                <option value="Todos">Todos los estados</option>
                                                <option value="Pendiente">Pendiente</option>
                                                <option value="En preparación">En preparación</option>
                                                <option value="Entregado">Entregado</option>
                                                <option value="Cancelado">Cancelado</option>
                                            </select>
                                        </div>
                                    </div>

                                    {cargandoPedidos ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-secondary" role="status">
                                                <span className="visually-hidden">Cargando pedidos...</span>
                                            </div>
                                        </div>
                                    ) : pedidosFiltrados.length === 0 ? (
                                        <p className="text-secondary text-center py-4 mb-0">
                                            No hay pedidos que coincidan con la búsqueda.
                                        </p>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-hover align-middle mb-0">
                                                <thead className="table-light">
                                                    <tr>
                                                        <th>Pedido</th>
                                                        <th>Cliente</th>
                                                        <th>Fecha</th>
                                                        <th>Total</th>
                                                        <th>Estado</th>
                                                        <th className="text-end">Acción</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {pedidosFiltrados.map((pedido) => (
                                                        <tr key={pedido.id}>
                                                            <td className="fw-semibold small">{pedido.id}</td>
                                                            <td>
                                                                <div className="fw-semibold">{pedido.cliente?.nombre || 'Sin nombre'}</div>
                                                                <div className="small text-secondary">{pedido.cliente?.email || ''}</div>
                                                            </td>
                                                            <td className="small">{formatearFecha(pedido.fecha)}</td>
                                                            <td className="fw-semibold">{formatearPrecio(pedido.total)}</td>
                                                            <td>
                                                                <span className={`badge text-bg-${obtenerColorEstado(pedido.estado)}`}>
                                                                    {pedido.estado || 'Pendiente'}
                                                                </span>
                                                            </td>
                                                            <td className="text-end">
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline-dark"
                                                                    onClick={() => verDetallePedido(pedido.id)}
                                                                >
                                                                    Ver detalle
                                                                </Button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Panel de detalle del pedido (solo lectura) */}
                        {pedidoSeleccionado && (
                            <div className="col-12 col-lg-5">
                                <div className="card border-0 shadow-sm">
                                    <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
                                        <h3 className="h6 fw-bold mb-0">Detalle del pedido</h3>
                                        <button
                                            type="button"
                                            className="btn-close"
                                            aria-label="Cerrar detalle"
                                            onClick={() => setPedidoSeleccionado(null)}
                                        />
                                    </div>
                                    <div className="card-body p-4">
                                        {cargandoDetallePedido ? (
                                            <div className="text-center py-4">
                                                <div className="spinner-border text-secondary" role="status" />
                                            </div>
                                        ) : (
                                            <>
                                                <div className="d-flex justify-content-between align-items-start mb-3">
                                                    <div>
                                                        <span className="text-secondary small">ID Pedido</span>
                                                        <h4 className="h6 fw-bold mb-0">{pedidoSeleccionado.id}</h4>
                                                        <span className="text-secondary small">
                                                            {formatearFecha(pedidoSeleccionado.fecha)}
                                                        </span>
                                                    </div>
                                                    <span className={`badge text-bg-${obtenerColorEstado(pedidoSeleccionado.estado)}`}>
                                                        {pedidoSeleccionado.estado}
                                                    </span>
                                                </div>

                                                <hr />

                                                <h5 className="h6 fw-bold mb-2">Datos del cliente</h5>
                                                <div className="small text-secondary mb-3">
                                                    <div><strong>Nombre:</strong> {pedidoSeleccionado.cliente?.nombre || 'No disponible'}</div>
                                                    <div><strong>Correo:</strong> {pedidoSeleccionado.cliente?.email || 'No disponible'}</div>
                                                    <div><strong>Teléfono:</strong> {pedidoSeleccionado.cliente?.telefono || 'No disponible'}</div>
                                                    <div><strong>Dirección:</strong> {pedidoSeleccionado.cliente?.direccion || 'No disponible'}</div>
                                                    <div>
                                                        <strong>Comuna / Región:</strong>{' '}
                                                        {pedidoSeleccionado.cliente?.comuna || 'No disponible'},{' '}
                                                        {pedidoSeleccionado.cliente?.region || 'No disponible'}
                                                    </div>
                                                    {pedidoSeleccionado.cliente?.indicaciones && (
                                                        <div>
                                                            <strong>Indicaciones:</strong> {pedidoSeleccionado.cliente.indicaciones}
                                                        </div>
                                                    )}
                                                </div>

                                                <h5 className="h6 fw-bold mb-2">Productos del pedido</h5>
                                                <div className="table-responsive mb-3">
                                                    <table className="table table-sm align-middle mb-0">
                                                        <thead>
                                                            <tr>
                                                                <th>Producto</th>
                                                                <th className="text-center">Cant.</th>
                                                                <th className="text-end">Subtotal</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {Array.isArray(pedidoSeleccionado.items) &&
                                                                pedidoSeleccionado.items.map((item, idx) => (
                                                                    <tr key={item.id || `${item.productoId}-${idx}`}>
                                                                        <td>
                                                                            <div className="fw-semibold small">{item.nombre}</div>
                                                                            <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                                                                                {formatearPrecio(item.precio)} c/u
                                                                            </div>
                                                                        </td>
                                                                        <td className="text-center">{item.cantidad}</td>
                                                                        <td className="text-end fw-semibold">
                                                                            {formatearPrecio(item.subtotal)}
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                        </tbody>
                                                    </table>
                                                </div>

                                                <div className="d-flex justify-content-between align-items-center border-top pt-3">
                                                    <span className="fw-bold">Total del pedido</span>
                                                    <span className="h5 fw-bold mb-0" style={{ color: '#75452f' }}>
                                                        {formatearPrecio(pedidoSeleccionado.total)}
                                                    </span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </section>
        </main>
    )
}

export default Vendedor
