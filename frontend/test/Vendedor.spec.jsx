import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Vendedor from '../src/pages/Vendedor.jsx'
import Navbar from '../src/components/organisms/Navbar.jsx'
import RutaProtegida from '../src/components/organisms/RutaProtegida.jsx'

describe('Funcionalidades y permisos del rol VENDEDOR', () => {
    beforeEach(() => {
        localStorage.clear()
        vi.restoreAllMocks()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('Navbar muestra exclusivamente Productos, Pedidos y Cerrar sesión para el vendedor', () => {
        localStorage.setItem(
            'milSabores_sesion',
            JSON.stringify({ id: 5, nombre: 'Vendedor', email: 'vendedor@pasteleria.cl', rol: 'vendedor' })
        )

        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        )

        expect(screen.getByRole('link', { name: 'Productos' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Pedidos' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()

        expect(screen.queryByRole('link', { name: 'Administración' })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: 'Carrito' })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: 'Mis pedidos' })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: 'Inicio' })).not.toBeInTheDocument()
    })

    it('RutaProtegida bloquea al vendedor en /admin y /checkout, pero permite /vendedor', () => {
        localStorage.setItem(
            'milSabores_sesion',
            JSON.stringify({ id: 5, nombre: 'Vendedor', email: 'vendedor@pasteleria.cl', rol: 'vendedor' })
        )

        const { unmount } = render(
            <MemoryRouter initialEntries={['/admin']}>
                <Routes>
                    <Route
                        path="/admin"
                        element={
                            <RutaProtegida soloAdmin>
                                <div>Panel Admin</div>
                            </RutaProtegida>
                        }
                    />
                    <Route path="/vendedor" element={<div>Panel Vendedor</div>} />
                </Routes>
            </MemoryRouter>
        )

        expect(screen.getByText('Panel Vendedor')).toBeInTheDocument()
        expect(screen.queryByText('Panel Admin')).not.toBeInTheDocument()
        unmount()

        render(
            <MemoryRouter initialEntries={['/checkout']}>
                <Routes>
                    <Route
                        path="/checkout"
                        element={
                            <RutaProtegida rolesPermitidos={['cliente', 'admin']}>
                                <div>Checkout</div>
                            </RutaProtegida>
                        }
                    />
                    <Route path="/vendedor" element={<div>Panel Vendedor</div>} />
                </Routes>
            </MemoryRouter>
        )

        expect(screen.getByText('Panel Vendedor')).toBeInTheDocument()
        expect(screen.queryByText('Checkout')).not.toBeInTheDocument()
    })

    it('Vendedor puede consultar productos y pedidos con sus detalles en modo solo lectura', async () => {
        localStorage.setItem(
            'milSabores_sesion',
            JSON.stringify({ id: 5, nombre: 'Vendedor', email: 'vendedor@pasteleria.cl', rol: 'vendedor' })
        )
        localStorage.setItem('milSabores_token', 'fake-vendedor-token')

        const productosMock = [
            {
                id: 1,
                nombre: 'Torta de chocolate',
                categoria: 'Tortas',
                precio: 15990,
                stock: 10,
                descripcion: 'Torta artesanal de chocolate',
                enOferta: false,
            },
        ]

        const pedidosMock = [
            {
                id: 'PED-100',
                fecha: '2026-12-01T10:00:00',
                total: 15990,
                estado: 'Pendiente',
                cliente: {
                    nombre: 'María Pérez',
                    email: 'maria@correo.cl',
                    telefono: '912345678',
                    direccion: 'Av. Principal 123',
                    comuna: 'Santiago',
                    region: 'Metropolitana',
                },
                items: [
                    {
                        id: 1,
                        productoId: 1,
                        nombre: 'Torta de chocolate',
                        precio: 15990,
                        cantidad: 1,
                        subtotal: 15990,
                    },
                ],
            },
        ]

        global.fetch = vi.fn((url) => {
            if (url.endsWith('/api/productos/1')) {
                return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(productosMock[0]) })
            }
            if (url.endsWith('/api/productos')) {
                return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(productosMock) })
            }
            if (url.endsWith('/api/pedidos/PED-100')) {
                return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(pedidosMock[0]) })
            }
            if (url.endsWith('/api/pedidos')) {
                return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(pedidosMock) })
            }
            return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) })
        })

        render(
            <MemoryRouter initialEntries={['/vendedor']}>
                <Vendedor seccionInicial="productos" />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('Torta de chocolate')).toBeInTheDocument()
        })

        // No debe haber botones de crear, editar o eliminar
        expect(screen.queryByText(/Agregar producto/i)).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /Editar/i })).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /Eliminar/i })).not.toBeInTheDocument()

        // Ver detalle de producto
        fireEvent.click(screen.getByRole('button', { name: 'Ver detalle' }))
        await waitFor(() => {
            expect(screen.getByText('Detalle del producto')).toBeInTheDocument()
            expect(screen.getByText('Torta artesanal de chocolate')).toBeInTheDocument()
        })

        // Cambiar a pestaña de Pedidos y ver detalle del pedido
        fireEvent.click(screen.getByRole('button', { name: /Pedidos/i }))
        await waitFor(() => {
            expect(screen.getByText('PED-100')).toBeInTheDocument()
            expect(screen.getByText('María Pérez')).toBeInTheDocument()
        })

        fireEvent.click(screen.getByRole('button', { name: 'Ver detalle' }))
        await waitFor(() => {
            expect(screen.getByText('Detalle del pedido')).toBeInTheDocument()
            expect(screen.getByText('Av. Principal 123')).toBeInTheDocument()
        })
    })
})
