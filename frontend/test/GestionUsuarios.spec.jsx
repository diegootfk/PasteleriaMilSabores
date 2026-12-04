import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Admin from '../src/pages/Admin.jsx'
import GestionUsuarios from '../src/components/organisms/GestionUsuarios.jsx'

describe('Gestión de usuarios en Panel Administrativo', () => {
    beforeEach(() => {
        localStorage.clear()
        localStorage.setItem('milSabores_token', 'fake-admin-jwt')
        localStorage.setItem(
            'milSabores_sesion',
            JSON.stringify({
                id: 1,
                nombre: 'Admin Principal',
                email: 'admin@pasteleria.cl',
                rol: 'admin',
            })
        )
        vi.restoreAllMocks()
        window.confirm = vi.fn(() => true)
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('permite navegar a Gestión de usuarios desde Admin y mostrar la tabla', async () => {
        const usuariosMock = [
            {
                id: 1,
                nombre: 'Admin',
                apellido: 'Principal',
                nombreCompleto: 'Admin Principal',
                email: 'admin@pasteleria.cl',
                rol: 'ADMIN',
                activo: true,
                fechaRegistro: '2026-12-01T10:00:00',
            },
            {
                id: 2,
                nombre: 'Camila',
                apellido: 'Rojas',
                nombreCompleto: 'Camila Rojas',
                email: 'camila@pasteleria.cl',
                rol: 'VENDEDOR',
                activo: true,
                fechaRegistro: '2026-12-02T11:30:00',
            },
        ]

        global.fetch = vi.fn((url = '') => {
            if (String(url).includes('/api/usuarios')) {
                return Promise.resolve({
                    ok: true,
                    status: 200,
                    json: () => Promise.resolve(usuariosMock),
                })
            }
            return Promise.resolve({
                ok: true,
                status: 200,
                json: () => Promise.resolve([]),
            })
        })

        render(<Admin />)

        fireEvent.click(screen.getByRole('button', { name: /Gestión de usuarios/i }))

        await waitFor(() => {
            expect(screen.getByText('Camila Rojas')).toBeInTheDocument()
        })

        expect(screen.getByText('camila@pasteleria.cl')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /\+ Crear usuario/i })).toBeInTheDocument()
    })

    it('valida contraseñas y permite crear un vendedor con confirmación', async () => {
        let usuarios = []

        global.fetch = vi.fn((url = '', options = {}) => {
            const method = (options.method || 'GET').toUpperCase()
            if (String(url).includes('/api/usuarios') && method === 'POST') {
                const body = JSON.parse(options.body)
                const creado = {
                    id: 10,
                    nombre: body.nombre,
                    apellido: body.apellido,
                    nombreCompleto: `${body.nombre} ${body.apellido}`,
                    email: body.email,
                    rol: body.rol,
                    activo: true,
                    fechaRegistro: '2026-12-04T12:00:00',
                }
                usuarios = [creado]
                return Promise.resolve({
                    ok: true,
                    status: 201,
                    json: () => Promise.resolve(creado),
                })
            }
            return Promise.resolve({
                ok: true,
                status: 200,
                json: () => Promise.resolve(usuarios),
            })
        })

        render(
            <GestionUsuarios
                sesionActual={{ id: 1, nombre: 'Admin', email: 'admin@pasteleria.cl', rol: 'admin' }}
            />
        )

        await waitFor(() => {
            expect(screen.getByText('No hay usuarios registrados.')).toBeInTheDocument()
        })

        fireEvent.click(screen.getByRole('button', { name: /\+ Crear usuario/i }))

        fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Pedro' } })
        fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Soto' } })
        fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'pedro@pasteleria.cl' } })
        fireEvent.change(screen.getByLabelText('Rol'), { target: { value: 'VENDEDOR' } })
        fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'Password123!' } })
        fireEvent.change(screen.getByLabelText('Confirmación de contraseña'), { target: { value: 'Password123!' } })

        fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }))

        await waitFor(() => {
            expect(screen.getByText('Usuario registrado correctamente.')).toBeInTheDocument()
            expect(screen.getByText('Pedro Soto')).toBeInTheDocument()
        })
    })

    it('muestra error HTTP 409 cuando el correo ya existe y permite desactivar usuario', async () => {
        const usuarios = [
            {
                id: 3,
                nombre: 'Lucía',
                apellido: 'Mora',
                nombreCompleto: 'Lucía Mora',
                email: 'lucia@pasteleria.cl',
                rol: 'VENDEDOR',
                activo: true,
            },
        ]

        global.fetch = vi.fn((url = '', options = {}) => {
            const method = (options.method || 'GET').toUpperCase()
            if (String(url).includes('/api/usuarios') && method === 'POST') {
                return Promise.resolve({
                    ok: false,
                    status: 409,
                    json: () => Promise.resolve({ message: 'Ya existe una cuenta con ese correo electrónico.' }),
                })
            }
            if (String(url).includes('/estado') && method === 'PATCH') {
                usuarios[0] = { ...usuarios[0], activo: false }
                return Promise.resolve({
                    ok: true,
                    status: 200,
                    json: () => Promise.resolve(usuarios[0]),
                })
            }
            return Promise.resolve({
                ok: true,
                status: 200,
                json: () => Promise.resolve(usuarios),
            })
        })

        render(
            <GestionUsuarios
                sesionActual={{ id: 1, nombre: 'Admin', email: 'admin@pasteleria.cl', rol: 'admin' }}
            />
        )

        await waitFor(() => {
            expect(screen.getByText('Lucía Mora')).toBeInTheDocument()
        })

        fireEvent.click(screen.getByRole('button', { name: /\+ Crear usuario/i }))
        fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Lucía' } })
        fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Mora' } })
        fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'lucia@pasteleria.cl' } })
        fireEvent.change(screen.getByLabelText('Rol'), { target: { value: 'ADMIN' } })
        fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'Password123!' } })
        fireEvent.change(screen.getByLabelText('Confirmación de contraseña'), { target: { value: 'Password123!' } })

        fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }))

        await waitFor(() => {
            expect(screen.getByText('Ya existe una cuenta con ese correo electrónico.')).toBeInTheDocument()
        })

        fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
        fireEvent.click(screen.getByRole('button', { name: 'Desactivar' }))

        await waitFor(() => {
            expect(screen.getByText('Usuario "Lucía Mora" desactivado correctamente.')).toBeInTheDocument()
        })
    })
})
