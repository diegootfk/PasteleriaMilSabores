import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import MisPedidos from '../src/pages/MisPedidos.jsx'
import * as pedidosApi from '../src/services/pedidosApi.js'

describe('Página MisPedidos', () => {
    beforeEach(() => {
        localStorage.clear()
        vi.restoreAllMocks()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    const pedidosMock = [
        {
            id: 'PED-101',
            fecha: '2026-11-15T14:30:00.000Z',
            estado: 'confirmado',
            total: 20980,
            cantidadTotal: 2,
            items: [
                {
                    id: 1,
                    nombre: 'Torta de chocolate',
                    cantidad: 1,
                    subtotal: 15990,
                },
                {
                    id: 2,
                    nombre: 'Cheesecake',
                    cantidad: 1,
                    subtotal: 4990,
                },
            ],
        },
        {
            id: 'PED-102',
            fecha: '2026-11-16T18:00:00.000Z',
            estado: 'entregado',
            total: 2990,
            cantidadTotal: 1,
            items: [
                {
                    id: 3,
                    nombre: 'Galletas artesanales',
                    cantidad: 1,
                    subtotal: 2990,
                },
            ],
        },
    ]

    it('muestra el estado vacío cuando el cliente no tiene pedidos', async () => {
        vi.spyOn(pedidosApi, 'listarMisPedidosApi').mockResolvedValue([])

        render(
            <MemoryRouter>
                <MisPedidos />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(
                screen.getByRole('heading', { level: 2, name: 'Todavía no tienes pedidos' })
            ).toBeInTheDocument()
        })

        expect(screen.getByRole('link', { name: 'Explorar productos' })).toBeInTheDocument()
    })

    it('renderiza la lista de pedidos con sus detalles y estados', async () => {
        vi.spyOn(pedidosApi, 'listarMisPedidosApi').mockResolvedValue(pedidosMock)

        render(
            <MemoryRouter>
                <MisPedidos />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('PED-101')).toBeInTheDocument()
        })

        expect(screen.getByText('PED-102')).toBeInTheDocument()
        expect(screen.getByText('Torta de chocolate')).toBeInTheDocument()
        expect(screen.getByText('Cheesecake')).toBeInTheDocument()
        expect(screen.getByText('Galletas artesanales')).toBeInTheDocument()
        expect(screen.getByText('CONFIRMADO')).toBeInTheDocument()
        expect(screen.getByText('ENTREGADO')).toBeInTheDocument()
        expect(screen.getByText(/2 pedido\(s\)/i)).toBeInTheDocument()

        const enlacesDetalle = screen.getAllByRole('link', { name: 'Ver detalle' })
        expect(enlacesDetalle.length).toBe(2)
        expect(enlacesDetalle[0].getAttribute('href')).toBe('/mis-pedidos/PED-101')
        expect(enlacesDetalle[1].getAttribute('href')).toBe('/mis-pedidos/PED-102')
    })

    it('muestra mensaje de alerta si ocurre un error al consultar la API', async () => {
        vi.spyOn(pedidosApi, 'listarMisPedidosApi').mockRejectedValue(
            new Error('Fallo al conectar con el servidor')
        )

        render(
            <MemoryRouter>
                <MisPedidos />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('Fallo al conectar con el servidor')).toBeInTheDocument()
        })
    })

    it('contiene el enlace para volver al catálogo de productos', async () => {
        vi.spyOn(pedidosApi, 'listarMisPedidosApi').mockResolvedValue([])

        render(
            <MemoryRouter>
                <MisPedidos />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toBeInTheDocument()
        })
    })
})
