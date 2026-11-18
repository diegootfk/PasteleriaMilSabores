import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
    registrarUsuario,
    iniciarSesion,
    obtenerSesion,
    cerrarSesion,
} from '../src/services/usuariosService.js'

describe('Servicio de usuarios', () => {
    beforeEach(() => {
        localStorage.clear()
        vi.restoreAllMocks()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('debe registrar un nuevo usuario correctamente', async () => {
        const respuesta = await registrarUsuario({
            nombre: 'Juan Perez',
            email: 'JUAN@example.com',
            password: 'secretPassword',
        })

        expect(respuesta.ok).toBe(true)
        expect(respuesta.mensaje).toBe('Cuenta creada correctamente.')
    })

    it('no debe permitir registrar dos veces el mismo correo electrónico', async () => {
        await registrarUsuario({
            nombre: 'Usuario 1',
            email: 'duplicado@example.com',
            password: '123',
        })

        // Simular que el backend rechaza el duplicado
        global.fetch = vi.fn(() =>
            Promise.resolve({
                ok: false,
                status: 409,
                json: () =>
                    Promise.resolve({
                        mensaje: 'Ya existe una cuenta con ese correo electrónico.',
                    }),
            })
        )

        const respuestaDuplicado = await registrarUsuario({
            nombre: 'Usuario 2',
            email: ' DUPLICADO@example.com ',
            password: '456',
        })

        expect(respuestaDuplicado.ok).toBe(false)
        expect(respuestaDuplicado.mensaje).toBe(
            'Ya existe una cuenta con ese correo electrónico.'
        )
    })

    it('debe iniciar sesión con credenciales válidas', async () => {
        const respuesta = await iniciarSesion('MARIA@example.com', 'password123')

        expect(respuesta.ok).toBe(true)
        expect(respuesta.usuario.nombre).toBe('Usuario Test')
        expect(respuesta.usuario.email).toBe('maria@example.com')
        expect(obtenerSesion()).toEqual(respuesta.usuario)
    })

    it('debe fallar al iniciar sesión con contraseña incorrecta', async () => {
        // Simular respuesta del backend: credenciales inválidas
        global.fetch = vi.fn(() =>
            Promise.resolve({
                ok: false,
                status: 401,
                json: () =>
                    Promise.resolve({
                        mensaje: 'Correo electrónico o contraseña incorrectos.',
                    }),
            })
        )

        const respuesta = await iniciarSesion('maria@example.com', 'passwordErronea')

        expect(respuesta.ok).toBe(false)
        expect(respuesta.mensaje).toBe(
            'Correo electrónico o contraseña incorrectos.'
        )
        expect(obtenerSesion()).toBeNull()
    })

    it('debe fallar al iniciar sesión con un correo no registrado', async () => {
        // Simular respuesta del backend: usuario no encontrado
        global.fetch = vi.fn(() =>
            Promise.resolve({
                ok: false,
                status: 401,
                json: () =>
                    Promise.resolve({
                        mensaje: 'Correo electrónico o contraseña incorrectos.',
                    }),
            })
        )

        const respuesta = await iniciarSesion('noexiste@example.com', '123')

        expect(respuesta.ok).toBe(false)
        expect(respuesta.mensaje).toBe(
            'Correo electrónico o contraseña incorrectos.'
        )
    })

    it('debe cerrar la sesión activa correctamente', () => {
        localStorage.setItem(
            'milSabores_sesion',
            JSON.stringify({ id: 1, nombre: 'Test', email: 'test@example.com' })
        )
        expect(obtenerSesion()).not.toBeNull()

        const resultado = cerrarSesion()
        expect(resultado).toBe(true)
        expect(obtenerSesion()).toBeNull()
    })

    it('debe devolver null si la sesión almacenada es JSON inválido', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        localStorage.setItem('milSabores_sesion', '{invalido')

        expect(obtenerSesion()).toBeNull()
    })

    it('debe manejar errores si falla la conexión al registrar un usuario', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})

        // Simular error de red
        global.fetch = vi.fn(() => Promise.reject(new Error('Network error')))

        const respuesta = await registrarUsuario({
            nombre: 'Error User',
            email: 'err@example.com',
            password: '123',
        })

        expect(respuesta.ok).toBe(false)
        expect(respuesta.mensaje).toBe('No se pudo conectar con el servidor.')
    })
})
