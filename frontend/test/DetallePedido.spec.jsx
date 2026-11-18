import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import DetallePedido from '../src/pages/DetallePedido.jsx'
import * as pedidosApi from '../src/services/pedidosApi.js'

describe('Página DetallePedido', () => {
    beforeEach(() => {
        localStorage.clear()
        vi.restoreAllMocks()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    const pedidoMock = {
        id: 'PED-501',
        fecha: '2026-11-15T10:00:00.000Z',
        estado: 'entregado',
        total: 18980,
        cliente: {
            nombre: 'Camila Silva',
            email: 'camila@correo.cl',
            telefono: '+56977889900',
            direccion: 'Avenida Providencia 1234',
            comuna: 'Providencia',
            region: 'Región Metropolitana',
            indicaciones: 'Dejar con conserje',
        },
        items: [
            {
                id: 1,
                nombre: 'Torta de chocolate',
                cantidad: 1,
                precio: 15990,
                subtotal: 15990,
            },
            {
                id: 3,
                nombre: 'Galletas artesanales',
                cantidad: 1,
                precio: 2990,
                subtotal: 2990,
            },
        ],
    }

    function renderizarDetalle(id = 'PED-501') {
        return render(
            <MemoryRouter initialEntries={[`/mis-pedidos/${id}`]}>
                <Routes>
                    <Route path="/mis-pedidos/:id" element={<DetallePedido />} />
                    <Route path="/mis-pedidos" element={<div>Lista de Pedidos</div>} />
                </Routes>
            </MemoryRouter>
        )
    }

    it('renderiza la información completa del pedido y los datos de entrega', async () => {
        vi.spyOn(pedidosApi, 'obtenerMiPedidoPorIdApi').mockResolvedValue(pedidoMock)

        renderizarDetalle('PED-501')

        await waitFor(() => {
            expect(screen.getByRole('heading', { level: 2, name: 'PED-501' })).toBeInTheDocument()
        })

        expect(screen.getByText('ENTREGADO')).toBeInTheDocument()

        // Datos del cliente
        expect(screen.getByText('Camila Silva')).toBeInTheDocument()
        expect(screen.getByText('camila@correo.cl')).toBeInTheDocument()
        expect(screen.getByText('+56977889900')).toBeInTheDocument()
        expect(screen.getByText('Avenida Providencia 1234')).toBeInTheDocument()
        expect(screen.getByText('Providencia')).toBeInTheDocument()
        expect(screen.getByText('Región Metropolitana')).toBeInTheDocument()
        expect(screen.getByText('Dejar con conserje')).toBeInTheDocument()

        // Productos
        expect(screen.getByText('Torta de chocolate')).toBeInTheDocument()
        expect(screen.getByText('Galletas artesanales')).toBeInTheDocument()

        // Total
        expect(screen.getByText('Total de la compra')).toBeInTheDocument()
        expect(screen.getAllByText(/\$?\s*18\.980/).length).toBeGreaterThan(0)
    })

    it('muestra mensaje de error cuando no se puede cargar el pedido', async () => {
        vi.spyOn(pedidosApi, 'obtenerMiPedidoPorIdApi').mockRejectedValue(
            new Error('Pedido no encontrado o no autorizado')
        )

        renderizarDetalle('PED-999')

        await waitFor(() => {
            expect(screen.getByText('Pedido no encontrado o no autorizado')).toBeInTheDocument()
        })
    })

    it('incluye enlace para regresar a la lista de mis pedidos', async () => {
        vi.spyOn(pedidosApi, 'obtenerMiPedidoPorIdApi').mockResolvedValue(pedidoMock)

        renderizarDetalle('PED-501')

        await waitFor(() => {
            expect(screen.getByRole('link', { name: 'Volver a mis pedidos' })).toBeInTheDocument()
        })

        const enlaceVolver = screen.getByRole('link', { name: 'Volver a mis pedidos' })
        expect(enlaceVolver.getAttribute('href')).toBe('/mis-pedidos')
    })
})
