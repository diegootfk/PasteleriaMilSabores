
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listarMisPedidosApi } from '../services/pedidosApi.js'
import PageHeader from '../components/templates/PageHeader.jsx'

function MisPedidos() {
    const [pedidos, setPedidos] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function cargarPedidos() {
            try {
                setCargando(true)
                setError('')

                const datos = await listarMisPedidosApi()
                setPedidos(datos)
            } catch (err) {
                setError(err.message || 'No se pudieron cargar tus pedidos')
            } finally {
                setCargando(false)
            }
        }

        cargarPedidos()
    }, [])

    function formatearPrecio(precio) {
        return (precio || 0).toLocaleString('es-CL', {
            style: 'currency',
            currency: 'CLP',
            maximumFractionDigits: 0,
        })
    }

    function formatearFecha(fecha) {
        if (!fecha) return 'Fecha no disponible'

        return new Date(fecha).toLocaleDateString('es-CL', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    function obtenerColorEstado(estado) {
        const estadoNormalizado = estado?.toLowerCase()

        switch (estadoNormalizado) {
            case 'pendiente':
                return 'warning'

            case 'preparando':
                return 'info'

            case 'en preparación':
            case 'en preparacion':
                return 'info'

            case 'entregado':
                return 'success'

            case 'cancelado':
                return 'danger'

            default:
                return 'secondary'
        }
    }

    return (
        <main>
            <PageHeader
                subtitle="Tu cuenta"
                title="Mis pedidos"
                description="Consulta tus compras y revisa el estado de cada pedido."
                centered
            />

            <section className="container py-4 py-lg-5">
                <div className="row justify-content-center">
                    <div className="col-12 col-lg-10">

                        {cargando && (
                            <div className="text-center py-5">
                                <div
                                    className="spinner-border"
                                    role="status"
                                    style={{ color: '#75452f' }}
                                >
                                    <span className="visually-hidden">
                                        Cargando...
                                    </span>
                                </div>

                                <p className="text-secondary mt-3">
                                    Estamos buscando tus pedidos...
                                </p>
                            </div>
                        )}

                        {!cargando && error && (
                            <div className="alert alert-danger text-center">
                                {error}
                            </div>
                        )}

                        {!cargando && !error && pedidos.length === 0 && (
                            <div className="card border-0 shadow-sm p-5 text-center">
                                <div className="mb-3">
                                    <span style={{ fontSize: '3rem' }}>
                                        🧁
                                    </span>
                                </div>

                                <h2
                                    className="h4 fw-bold"
                                    style={{ color: '#4b2e25' }}
                                >
                                    Todavía no tienes pedidos
                                </h2>

                                <p className="text-secondary mb-4">
                                    Cuando realices una compra, podrás
                                    consultar aquí su información y estado.
                                </p>

                                <div>
                                    <Link
                                        to="/productos"
                                        className="btn text-white px-4"
                                        style={{ backgroundColor: '#75452f' }}
                                    >
                                        Explorar productos
                                    </Link>
                                </div>
                            </div>
                        )}

                        {!cargando && !error && pedidos.length > 0 && (
                            <>
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <h2
                                        className="h5 fw-bold mb-0"
                                        style={{ color: '#4b2e25' }}
                                    >
                                        Historial de compras
                                    </h2>

                                    <span className="badge rounded-pill text-bg-light border">
                                        {pedidos.length} pedido(s)
                                    </span>
                                </div>

                                <div className="d-flex flex-column gap-4">
                                    {pedidos.map((pedido) => (
                                        <article
                                            key={pedido.id}
                                            className="card border-0 shadow-sm"
                                        >
                                            <div className="card-body p-4">

                                                <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 border-bottom">
                                                    <div>
                                                        <span className="text-secondary small">
                                                            Número de pedido
                                                        </span>

                                                        <h3
                                                            className="h6 fw-bold mt-1 mb-1"
                                                            style={{ color: '#4b2e25' }}
                                                        >
                                                            {pedido.id}
                                                        </h3>

                                                        <span className="text-secondary small">
                                                            {formatearFecha(pedido.fecha)}
                                                        </span>
                                                    </div>

                                                    <span
                                                        className={`badge text-bg-${obtenerColorEstado(pedido.estado)} px-3 py-2`}
                                                    >
                                                        {pedido.estado?.toUpperCase() || 'SIN ESTADO'}
                                                    </span>
                                                </div>

                                                <div className="py-3">
                                                    <h4 className="h6 fw-bold mb-3">
                                                        Productos comprados
                                                    </h4>

                                                    {pedido.items?.map((item, index) => (
                                                        <div
                                                            key={item.id || index}
                                                            className="d-flex justify-content-between align-items-center gap-3 mb-2"
                                                        >
                                                            <div>
                                                                <span className="fw-semibold">
                                                                    {item.nombre}
                                                                </span>

                                                                <span className="text-secondary small d-block">
                                                                    Cantidad: {item.cantidad}
                                                                </span>
                                                            </div>

                                                            <span className="fw-semibold text-nowrap">
                                                                {formatearPrecio(item.subtotal)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3 border-top">
                                                    <span className="text-secondary">
                                                        {pedido.cantidadTotal} producto(s)
                                                    </span>

                                                    <div className="text-end">
                                                        <span className="text-secondary small d-block">
                                                            Total del pedido
                                                        </span>

                                                        <strong
                                                            className="fs-5"
                                                            style={{ color: '#75452f' }}
                                                        >
                                                            {formatearPrecio(pedido.total)}
                                                        </strong>
                                                    </div>
                                                </div>

                                                {/* Botón para consultar el detalle */}
                                                <div className="text-end mt-3">
                                                    <Link
                                                        to={`/mis-pedidos/${pedido.id}`}
                                                        className="btn btn-outline-dark btn-sm px-3"
                                                    >
                                                        Ver detalle
                                                    </Link>
                                                </div>

                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </>
                        )}

                        <div className="text-center mt-5">
                            <Link
                                to="/productos"
                                className="btn btn-outline-dark px-4"
                            >
                                Volver al catálogo
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </main>
    )
}

export default MisPedidos
