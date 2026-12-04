
import { manejarSesionExpirada } from './usuariosService.js'

const BASE_API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:8080/api').replace(/\/$/, '')
const API_URL = `${BASE_API_URL}/pedidos`
const TOKEN_KEY = 'milSabores_token'

// Obtener el token y preparar los encabezados
function obtenerHeadersAutenticacion() {
    const token = localStorage.getItem(TOKEN_KEY)

    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
}

// Manejar errores de autenticación y permisos
async function verificarRespuesta(respuesta, mensajeError) {
    if (respuesta.status === 401) {
        manejarSesionExpirada()
        throw new Error('Debes iniciar sesión para realizar esta operación')
    }

    if (respuesta.status === 403) {
        throw new Error('No tienes permisos para realizar esta operación')
    }

    if (!respuesta.ok) {
        try {
            const datos = await respuesta.json()
            throw new Error(datos.message || datos.mensaje || datos.detail || datos.error || mensajeError)
        } catch (e) {
            if (e.message !== mensajeError) throw e
            throw new Error(mensajeError)
        }
    }
}

// ADMIN o VENDEDOR: obtener todos los pedidos
export async function listarPedidosApi() {
    const respuesta = await fetch(API_URL, {
        headers: obtenerHeadersAutenticacion(),
    })

    await verificarRespuesta(respuesta, 'No se pudieron obtener los pedidos')

    return await respuesta.json()
}

// ADMIN o VENDEDOR: obtener un pedido por ID
export async function obtenerPedidoPorIdApi(id) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        headers: obtenerHeadersAutenticacion(),
    })

    await verificarRespuesta(respuesta, 'No se pudo encontrar el pedido')

    return await respuesta.json()
}

// CLIENTE: obtener solamente sus propios pedidos
export async function listarMisPedidosApi() {
    const respuesta = await fetch(`${API_URL}/mis-pedidos`, {
        headers: obtenerHeadersAutenticacion(),
    })

    await verificarRespuesta(
        respuesta,
        'No se pudieron obtener tus pedidos'
    )

    return await respuesta.json()
}

// CLIENTE: obtener uno de sus propios pedidos
export async function obtenerMiPedidoPorIdApi(id) {
    const respuesta = await fetch(`${API_URL}/mis-pedidos/${id}`, {
        headers: obtenerHeadersAutenticacion(),
    })

    await verificarRespuesta(
        respuesta,
        'No se pudo encontrar tu pedido'
    )

    return await respuesta.json()
}

// CLIENTE o ADMIN: crear un pedido
export async function crearPedidoApi(pedido) {
    const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: obtenerHeadersAutenticacion(),
        body: JSON.stringify(pedido),
    })

    await verificarRespuesta(respuesta, 'No se pudo crear el pedido')

    return await respuesta.json()
}

// ADMIN: actualizar estado de un pedido
export async function actualizarEstadoPedidoApi(id, estado) {
    const respuesta = await fetch(`${API_URL}/${id}/estado`, {
        method: 'PATCH',
        headers: obtenerHeadersAutenticacion(),
        body: JSON.stringify({ estado }),
    })

    await verificarRespuesta(
        respuesta,
        'No se pudo actualizar el estado del pedido'
    )

    return await respuesta.json()
}
