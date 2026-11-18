
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { obtenerMiPedidoPorIdApi } from '../services/pedidosApi.js'
import PageHeader from '../components/templates/PageHeader.jsx'

function DetallePedido() {
    const { id } = useParams()

    const [pedido, setPedido] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function cargarPedido() {
            try {
                setCargando(true)
                setError('')

                const datos = await obtenerMiPedidoPorIdApi(id)
                setPedido(datos)
            } catch (err) {
                setError(err.message || 'No se pudo cargar el pedido')
            } finally {
                setCargando(false)
            }
        }

        cargarPedido()
    }, [id])

    function formatearPrecio(precio) {
        return (precio || 0).toLocaleString('es-CL', {
            style: 'currency',
            currency: 'CLP',
            maximumFractionDigits: 0,
        })
    }

    function formatearFecha(fecha) {
        if (!fecha) return 'No disponible'

        return new Date(fecha).toLocaleString('es-CL', {
            dateStyle: 'long',
            timeStyle: 'short',
        })
    }

    function obtenerColorEstado(estado) {
        switch (estado?.toLowerCase()) {
            case 'pendiente':
                return 'warning'
            case 'preparando':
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
                title="Detalle del pedido"
                description="Revisa la información de tu compra."
                centered
            />

            <section className="container py-4 py-lg-5">
                <div className="row justify-content-center">
                    <div className="col-12 col-lg-9">

                        {cargando && (
                            <div className="text-center py-5">
                                <div className="spinner-border" role="status">
                                    <span className="visually-hidden">
                                        Cargando...
                                    </span>
                                </div>
                                <p className="text-secondary mt-3">
                                    Cargando información del pedido...
                                </p>
                            </div>
                        )}

                        {!cargando && error && (
                            <div className="alert alert-danger text-center">
                                {error}
                            </div>
                        )}

                        {!cargando && pedido && (
                            <div className="d-flex flex-column gap-4">

                                <div className="card border-0 shadow-sm">
                                    <div className="card-body p-4">
                                        <div className="d-flex flex-wrap justify-content-between gap-3">
                                            <div>
                                                <span className="text-secondary small">
                                                    Número de pedido
                                                </span>
                                                <h2 className="h5 fw-bold mt-1">
                                                    {pedido.id}
                                                </h2>
                                            </div>

                                            <span className={`badge text-bg-${obtenerColorEstado(pedido.estado)} align-self-start px-3 py-2`}>
                                                {pedido.estado?.toUpperCase()}
                                            </span>
                                        </div>

                                        <hr />

                                        <span className="text-secondary small">
                                            Fecha de compra
                                        </span>
                                        <p className="fw-semibold mb-0">
                                            {formatearFecha(pedido.fecha)}
                                        </p>
                                    </div>
                                </div>

                                <div className="card border-0 shadow-sm">
                                    <div className="card-body p-4">
                                        <h3 className="h5 fw-bold mb-3">
                                            Datos de entrega
                                        </h3>

                                        <p className="mb-2">
                                            <strong>Nombre:</strong>{' '}
                                            {pedido.cliente?.nombre || 'No disponible'}
                                        </p>

                                        <p className="mb-2">
                                            <strong>Correo:</strong>{' '}
                                            {pedido.cliente?.email || 'No disponible'}
                                        </p>

                                        <p className="mb-2">
                                            <strong>Teléfono:</strong>{' '}
                                            {pedido.cliente?.telefono || 'No disponible'}
                                        </p>

                                        <p className="mb-2">
                                            <strong>Dirección:</strong>{' '}
                                            {pedido.cliente?.direccion || 'No disponible'}
                                        </p>

                                        <p className="mb-2">
                                            <strong>Comuna:</strong>{' '}
                                            {pedido.cliente?.comuna || 'No disponible'}
                                        </p>

                                        <p className="mb-2">
                                            <strong>Región:</strong>{' '}
                                            {pedido.cliente?.region || 'No disponible'}
                                        </p>

                                        {pedido.cliente?.indicaciones && (
                                            <p className="mb-0">
                                                <strong>Indicaciones:</strong>{' '}
                                                {pedido.cliente.indicaciones}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="card border-0 shadow-sm">
                                    <div className="card-body p-4">
                                        <h3 className="h5 fw-bold mb-4">
                                            Productos comprados
                                        </h3>

                                        {pedido.items?.map((item, index) => (
                                            <div
                                                key={item.id || index}
                                                className="d-flex justify-content-between gap-3 border-bottom pb-3 mb-3"
                                            >
                                                <div>
                                                    <strong>{item.nombre}</strong>
                                                    <span className="text-secondary small d-block">
                                                        {item.cantidad} unidad(es) × {formatearPrecio(item.precio)}
                                                    </span>
                                                </div>

                                                <strong className="text-nowrap">
                                                    {formatearPrecio(item.subtotal)}
                                                </strong>
                                            </div>
                                        ))}

                                        <div className="d-flex justify-content-between align-items-center">
                                            <span className="fw-bold">
                                                Total de la compra
                                            </span>
                                            <strong
                                                className="fs-4"
                                                style={{ color: '#75452f' }}
                                            >
                                                {formatearPrecio(pedido.total)}
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="text-center mt-4">
                            <Link
                                to="/mis-pedidos"
                                className="btn btn-outline-dark px-4"
                            >
                                Volver a mis pedidos
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </main>
    )
}

export default DetallePedido
