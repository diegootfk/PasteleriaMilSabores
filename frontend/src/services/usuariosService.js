
const BASE_API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:8080/api').replace(/\/$/, '')
const API_URL = `${BASE_API_URL}/auth`

const CLAVE_SESION = 'milSabores_sesion'
const CLAVE_TOKEN = 'milSabores_token'

// Registrar un usuario en Spring Boot
export async function registrarUsuario({ nombre, email, password }) {
    try {
        const respuesta = await fetch(`${API_URL}/registro`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                nombre: nombre.trim(),
                email: email.trim().toLowerCase(),
                password,
            }),
        })

        const datos = await respuesta.json().catch(() => ({}))

        if (!respuesta.ok) {
            return {
                ok: false,
                status: respuesta.status,
                mensaje: datos.detail || datos.message ||
                    datos.mensaje || 'No se pudo registrar el usuario.',
            }
        }

        return {
            ok: true,
            mensaje: datos.mensaje || 'Cuenta creada correctamente.',
        }
    } catch (error) {
        console.error('Error al registrar usuario:', error)

        return {
            ok: false,
            mensaje: 'No se pudo conectar con el servidor.',
        }
    }
}

// Iniciar sesión mediante Spring Boot y obtener JWT
export async function iniciarSesion(email, password) {
    try {
        const respuesta = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: (email || '').trim().toLowerCase(),
                password: password || '',
            }),
        })

        const datos = await respuesta.json().catch(() => ({}))

        if (!respuesta.ok) {
            return {
                ok: false,
                status: respuesta.status,
                mensaje: datos.detail || datos.message ||
                    datos.mensaje || (respuesta.status === 403
                        ? 'Tu cuenta se encuentra desactivada. Contacta al administrador.'
                        : 'Correo electrónico o contraseña incorrectos.'),
            }
        }

        // Adaptamos el rol del backend al formato del frontend
        const sesion = {
            id: datos.id,
            nombre: datos.nombre,
            email: datos.email,
            rol: datos.rol.toLowerCase(),
        }

        // Guardamos el token JWT y los datos de sesión
        localStorage.setItem(CLAVE_TOKEN, datos.token)
        localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))

        return {
            ok: true,
            mensaje: datos.mensaje || 'Inicio de sesión correcto.',
            usuario: sesion,
        }
    } catch (error) {
        console.error('Error al iniciar sesión:', error)

        return {
            ok: false,
            mensaje: 'No se pudo conectar con el servidor.',
        }
    }
}

// Obtener los datos del usuario que inició sesión
export function obtenerSesion() {
    try {
        const datos = localStorage.getItem(CLAVE_SESION)
        return datos ? JSON.parse(datos) : null
    } catch (error) {
        console.error('No se pudo leer la sesión:', error)
        return null
    }
}


export function obtenerToken() {
    return localStorage.getItem(CLAVE_TOKEN)
}

export function cerrarSesion() {
    try {
        localStorage.removeItem(CLAVE_SESION)
        localStorage.removeItem(CLAVE_TOKEN)
        return true
    } catch (error) {
        console.error('No se pudo cerrar la sesión:', error)
        return false
    }
}

// Cierra la sesión activa cuando el backend responde 401 (JWT expirado o inválido)
export function manejarSesionExpirada() {
    cerrarSesion()
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('milSabores:sesionExpirada'))
        try {
            if (
                window.location &&
                window.location.pathname &&
                !window.location.pathname.includes('/login') &&
                import.meta.env?.MODE !== 'test'
            ) {
                window.location.href = '/login'
            }
        } catch {
            // Ignorar en entornos sin soporte de navegación directa
        }
    }
}
