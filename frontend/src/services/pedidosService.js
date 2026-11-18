
import { vaciarCarrito } from './carritoService.js'
import { calcularImpuestos, calcularDesgloseItem } from './impuestosService.js'
import { validarStockDisponible, descontarStock } from './productosService.js'
import { crearPedidoApi } from './pedidosApi.js'

const CLAVE_PEDIDOS = 'milSabores_pedidos'
const CLAVE_ULTIMO_PEDIDO = 'milSabores_ultimo_pedido'

function obtenerPedidosGuardados() {
    try {
        const datos = localStorage.getItem(CLAVE_PEDIDOS)
        if (datos === null) return []

        const parsed = JSON.parse(datos)
        return Array.isArray(parsed) ? parsed : []
    } catch (error) {
        console.error('No se pudieron leer los pedidos:', error)
        return []
    }
}

function guardarPedidos(pedidos) {
    try {
        localStorage.setItem(CLAVE_PEDIDOS, JSON.stringify(pedidos))
        return true
    } catch (error) {
        console.error('No se pudieron guardar los pedidos:', error)
        return false
    }
}

function validarEmail(email) {
    if (!email) return false
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return regex.test(email.trim())
}

function validarTelefono(telefono) {
    if (!telefono) return false

    const digitos = telefono.replace(/[\s+-]/g, '')
    return digitos.length >= 8 &&
        digitos.length <= 15 &&
        /^\d+$/.test(digitos)
}

export function validarDatosEntrega(datos) {
    const errores = {}

    if (!datos?.nombre || !datos.nombre.trim()) {
        errores.nombre = 'El nombre completo es obligatorio.'
    }

    if (!datos?.email || !datos.email.trim()) {
        errores.email = 'El correo electrónico es obligatorio.'
    } else if (!validarEmail(datos.email)) {
        errores.email = 'Ingresa un correo electrónico válido.'
    }

    if (!datos?.telefono || !datos.telefono.trim()) {
        errores.telefono = 'El teléfono de contacto es obligatorio.'
    } else if (!validarTelefono(datos.telefono)) {
        errores.telefono = 'Ingresa un número telefónico válido (entre 8 y 15 dígitos).'
    }

    if (!datos?.direccion || !datos.direccion.trim()) {
        errores.direccion = 'La dirección de entrega es obligatoria.'
    }

    if (!datos?.comuna || !datos.comuna.trim()) {
        errores.comuna = 'La comuna es obligatoria.'
    }

    if (!datos?.region || !datos.region.trim()) {
        errores.region = 'La región es obligatoria.'
    }

    return {
        esValido: Object.keys(errores).length === 0,
        errores,
    }
}

// Crear pedido de forma asíncrona.
export async function crearPedido(datosEntrega, productosCarrito) {
    if (!Array.isArray(productosCarrito) || productosCarrito.length === 0) {
        return {
            ok: false,
            error: 'No se puede crear un pedido con el carrito vacío.',
        }
    }

    const validacion = validarDatosEntrega(datosEntrega)

    if (!validacion.esValido) {
        return {
            ok: false,
            error: 'Los datos de entrega contienen errores.',
            errores: validacion.errores,
        }
    }

    const validacionStock = validarStockDisponible(productosCarrito)
    if (!validacionStock.ok) {
        return {
            ok: false,
            error: validacionStock.error || 'Stock insuficiente para procesar la orden.',
        }
    }

    try {
        // Preparar los datos que espera Spring Boot.
        const pedidoParaEnviar = {
            cliente: {
                nombre: datosEntrega.nombre.trim(),
                email: datosEntrega.email.trim().toLowerCase(),
                telefono: datosEntrega.telefono.trim(),
                direccion: datosEntrega.direccion.trim(),
                comuna: datosEntrega.comuna.trim(),
                region: datosEntrega.region.trim(),
                indicaciones: datosEntrega.indicaciones
                    ? datosEntrega.indicaciones.trim()
                    : '',
            },
            items: productosCarrito.map((item) => {
                const precio = Number(item.precio) || 0
                const cantidad = Number(item.cantidad)

                return {
                    productoId: Number(item.id),
                    nombre: item.nombre,
                    precio: precio,
                    cantidad: cantidad,
                    subtotal: precio * cantidad,
                }
            }),
        }

        // Enviar el pedido al backend.
        // Spring Boot calculará los precios y descontará el stock.
        const respuestaBackend = await crearPedidoApi(pedidoParaEnviar)

        // Calcular el desglose de IVA para mostrarlo en React.
        const items = (respuestaBackend.items || []).map((item) => {
            const desglose = calcularDesgloseItem(
                Number(item.precio),
                Number(item.cantidad)
            )

            return {
                id: item.productoId,
                productoId: item.productoId,
                nombre: item.nombre,
                precio: Number(item.precio),
                cantidad: Number(item.cantidad),
                subtotal: Number(item.subtotal),
                neto: desglose.neto,
                iva: desglose.iva,
            }
        })

        const desgloseTotal = calcularImpuestos(
            Number(respuestaBackend.total)
        )

        // Adaptar la respuesta del backend al formato del frontend.
        const nuevoPedido = {
            ...respuestaBackend,
            items,
            neto: desgloseTotal.neto,
            iva: desgloseTotal.iva,
            tasaIva: desgloseTotal.tasa,
            porcentajeIva: desgloseTotal.porcentaje,
            cliente: respuestaBackend.cliente,
        }

        // Guardar una copia local para las pantallas existentes.
        const pedidosExistentes = obtenerPedidosGuardados()

        const guardadoExitoso = guardarPedidos([...pedidosExistentes, nuevoPedido])

        if (!guardadoExitoso) {
            return {
                ok: false,
                error: 'No se pudo registrar el pedido en el almacenamiento.',
            }
        }

        descontarStock(items)

        try {
            localStorage.setItem(
                CLAVE_ULTIMO_PEDIDO,
                JSON.stringify(nuevoPedido)
            )
        } catch (e) {
            console.error('No se pudo guardar el último pedido en caché:', e)
        }

        // Vaciar el carrito solamente después de confirmar el pedido.
        vaciarCarrito()

        return {
            ok: true,
            pedido: nuevoPedido,
        }

    } catch (error) {
        console.error('Error al crear el pedido:', error)

        return {
            ok: false,
            error: error.message || 'No se pudo procesar la compra.',
        }
    }
}

export function obtenerPedidoPorId(id) {
    if (!id) return null

    try {
        const ultimo = localStorage.getItem(CLAVE_ULTIMO_PEDIDO)

        if (ultimo) {
            const parsed = JSON.parse(ultimo)

            if (parsed && parsed.id === id) {
                return parsed
            }
        }
    } catch (error) {
        console.error('Error al leer último pedido:', error)
    }

    const pedidos = obtenerPedidosGuardados()
    return pedidos.find((pedido) => pedido.id === id) || null
}

export function obtenerUltimoPedido() {
    try {
        const ultimo = localStorage.getItem(CLAVE_ULTIMO_PEDIDO)

        if (ultimo) {
            return JSON.parse(ultimo)
        }
    } catch (error) {
        console.error('Error al leer último pedido:', error)
    }

    const pedidos = obtenerPedidosGuardados()

    return pedidos.length > 0
        ? pedidos[pedidos.length - 1]
        : null
}

export function listarPedidos() {
    return obtenerPedidosGuardados()
}
