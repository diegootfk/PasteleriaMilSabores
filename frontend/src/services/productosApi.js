import { manejarSesionExpirada } from './usuariosService.js'

const BASE_API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:8080/api').replace(/\/$/, '')
const API_URL = `${BASE_API_URL}/productos`
const TOKEN_KEY = 'milSabores_token'

// Obtener el token de la sesión
function obtenerHeadersAutenticacion() {
    const token = localStorage.getItem(TOKEN_KEY)

    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
}

// Obtener todos los productos (público)
export async function listarProductosApi() {
    const respuesta = await fetch(API_URL)

    if (!respuesta.ok) {
        throw new Error('No se pudieron obtener los productos')
    }

    return await respuesta.json()
}

// Obtener un producto por ID (público)
export async function obtenerProductoPorIdApi(id) {
    const respuesta = await fetch(`${API_URL}/${id}`)

    if (!respuesta.ok) {
        throw new Error('No se pudo encontrar el producto')
    }

    return await respuesta.json()
}

// Crear un producto (requiere ADMIN)
export async function crearProductoApi(producto) {
    const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: obtenerHeadersAutenticacion(),
        body: JSON.stringify(producto),
    })

    if (respuesta.status === 401) {
        manejarSesionExpirada()
        throw new Error('Debes iniciar sesión para realizar esta operación')
    }

    if (respuesta.status === 403) {
        throw new Error('No tienes permisos para crear productos')
    }

    if (!respuesta.ok) {
        const errorData = await respuesta.json().catch(() => ({}))
        throw new Error(errorData.message || errorData.mensaje || errorData.detail || errorData.error || 'No se pudo crear el producto')
    }

    return await respuesta.json()
}

// Actualizar un producto (requiere ADMIN)
export async function actualizarProductoApi(id, producto) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: obtenerHeadersAutenticacion(),
        body: JSON.stringify(producto),
    })

    if (respuesta.status === 401) {
        manejarSesionExpirada()
        throw new Error('Debes iniciar sesión para realizar esta operación')
    }

    if (respuesta.status === 403) {
        throw new Error('No tienes permisos para actualizar productos')
    }

    if (!respuesta.ok) {
        const errorData = await respuesta.json().catch(() => ({}))
        throw new Error(errorData.message || errorData.mensaje || errorData.detail || errorData.error || 'No se pudo actualizar el producto')
    }

    return await respuesta.json()
}

// Eliminar un producto (requiere ADMIN)
export async function eliminarProductoApi(id) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: obtenerHeadersAutenticacion(),
    })

    if (respuesta.status === 401) {
        manejarSesionExpirada()
        throw new Error('Debes iniciar sesión para realizar esta operación')
    }

    if (respuesta.status === 403) {
        throw new Error('No tienes permisos para eliminar productos')
    }

    if (!respuesta.ok) {
        const errorData = await respuesta.json().catch(() => ({}))
        throw new Error(errorData.message || errorData.mensaje || errorData.detail || errorData.error || 'No se pudo eliminar el producto')
    }
}
