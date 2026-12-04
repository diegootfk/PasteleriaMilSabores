import { manejarSesionExpirada } from './usuariosService.js'

const BASE_API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:8080/api').replace(/\/$/, '')
const API_URL = `${BASE_API_URL}/usuarios`
const TOKEN_KEY = 'milSabores_token'

function obtenerHeadersAutenticacion() {
    const token = localStorage.getItem(TOKEN_KEY)

    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
}

async function procesarRespuestaUsuario(respuesta, mensajePorDefecto) {
    if (respuesta.status === 401) {
        manejarSesionExpirada()
        const error = new Error('Tu sesión expiró o no estás autenticado. Inicia sesión nuevamente.')
        error.status = 401
        throw error
    }

    const datos = await respuesta.json().catch(() => ({}))

    if (!respuesta.ok) {
        let mensaje = datos.message || datos.mensaje || datos.detail || datos.error || mensajePorDefecto

        if (respuesta.status === 403 && !datos.message && !datos.mensaje) {
            mensaje = 'No tienes permisos suficientes para gestionar usuarios.'
        }

        if (respuesta.status === 409 && !datos.message && !datos.mensaje) {
            mensaje = 'Ya existe una cuenta registrada con ese correo electrónico.'
        }

        const error = new Error(mensaje)
        error.status = respuesta.status
        if (datos.errors && typeof datos.errors === 'object') {
            error.fieldErrors = datos.errors
        }
        throw error
    }

    return datos
}

export async function listarUsuariosApi() {
    const respuesta = await fetch(API_URL, {
        headers: obtenerHeadersAutenticacion(),
    })
    return await procesarRespuestaUsuario(respuesta, 'No se pudieron obtener los usuarios.')
}

export async function obtenerUsuarioPorIdApi(id) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        headers: obtenerHeadersAutenticacion(),
    })
    return await procesarRespuestaUsuario(respuesta, 'No se pudo obtener la información del usuario.')
}

export async function crearUsuarioApi(usuario) {
    const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: obtenerHeadersAutenticacion(),
        body: JSON.stringify(usuario),
    })
    return await procesarRespuestaUsuario(respuesta, 'No se pudo crear el usuario.')
}

export async function actualizarUsuarioApi(id, usuario) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: obtenerHeadersAutenticacion(),
        body: JSON.stringify(usuario),
    })
    return await procesarRespuestaUsuario(respuesta, 'No se pudo actualizar el usuario.')
}

export async function cambiarEstadoUsuarioApi(id, activo) {
    const respuesta = await fetch(`${API_URL}/${id}/estado`, {
        method: 'PATCH',
        headers: obtenerHeadersAutenticacion(),
        body: JSON.stringify({ activo }),
    })
    return await procesarRespuestaUsuario(respuesta, 'No se pudo actualizar el estado del usuario.')
}
