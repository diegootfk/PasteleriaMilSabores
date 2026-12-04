import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import {
  listarProductos,
  obtenerProductoPorId,
  agregarProducto,
  editarProducto,
  eliminarProducto,
  actualizarStock,
} from '../src/services/productosService.js'
import { listarPedidos } from '../src/services/pedidosService.js'

afterEach(() => {
  cleanup()
})

/*
 * Mock global de fetch
 *
 * Simula respuestas del backend para que los tests puedan ejecutarse
 * sin conexión al servidor. Los endpoints de productos devuelven los
 * datos de PRODUCTOS_INICIALES a través de productosService.js (local).
 */
beforeEach(() => {
  global.fetch = vi.fn((url = '', options = {}) => {
    const method = (options.method || 'GET').toUpperCase()
    const urlStr = String(url)

    // ───── Auth ─────

    if (urlStr.includes('/auth/registro')) {
      let body = {}
      try { body = JSON.parse(options.body || '{}') } catch {}
      const email = (body.email || '').toLowerCase().trim()

      let usuariosLocales = []
      try {
        usuariosLocales = JSON.parse(localStorage.getItem('milSabores_usuarios') || '[]')
      } catch {}

      if (
        email.includes('duplicado') ||
        email.includes('existente') ||
        usuariosLocales.some((u) => (u.email || '').toLowerCase() === email)
      ) {
        return Promise.resolve({
          ok: false,
          status: 409,
          json: () =>
            Promise.resolve({
              mensaje: 'Ya existe una cuenta con ese correo electrónico.',
            }),
        })
      }

      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ mensaje: 'Cuenta creada correctamente.' }),
      })
    }

    if (urlStr.includes('/auth/login')) {
      let body = {}
      try { body = JSON.parse(options.body || '{}') } catch {}
      const email = (body.email || '').toLowerCase().trim()
      const password = body.password || ''

      let usuariosLocales = []
      try {
        usuariosLocales = JSON.parse(localStorage.getItem('milSabores_usuarios') || '[]')
      } catch {}

      if (usuariosLocales.length > 0) {
        const found = usuariosLocales.find(
          (u) => (u.email || '').toLowerCase() === email && u.password === password
        )
        if (!found) {
          return Promise.resolve({
            ok: false,
            status: 401,
            json: () =>
              Promise.resolve({
                mensaje: 'Correo electrónico o contraseña incorrectos.',
              }),
          })
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              id: found.id || 1,
              nombre: found.nombre || 'Usuario Demo',
              email: found.email,
              rol: (found.rol || 'cliente').toUpperCase(),
              token: 'fake-jwt-token',
              mensaje: 'Inicio de sesión correcto.',
            }),
        })
      }

      if (email.includes('noexiste') || password === 'passwordErronea' || password === 'clave123') {
        return Promise.resolve({
          ok: false,
          status: 401,
          json: () =>
            Promise.resolve({
              mensaje: 'Correo electrónico o contraseña incorrectos.',
            }),
        })
      }

      const esAdmin = email.includes('admin')
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            id: esAdmin ? 9001 : 1,
            nombre: esAdmin ? 'Administrador' : 'Usuario Test',
            email: email || 'test@example.com',
            rol: esAdmin ? 'ADMIN' : 'CLIENTE',
            token: 'fake-jwt-token',
            mensaje: 'Inicio de sesión correcto.',
          }),
      })
    }

    // ───── Productos: obtener por ID ─────

    const matchProductoId = urlStr.match(/\/api\/productos\/(\d+)$/)
    if (matchProductoId && method === 'GET') {
      const id = Number(matchProductoId[1])
      const producto = obtenerProductoPorId(id)
      if (producto) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve(producto),
        })
      }
      return Promise.resolve({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ message: 'Producto no encontrado' }),
      })
    }

    // ───── Productos: eliminar ─────

    const matchProductoDelete = urlStr.match(/\/api\/productos\/(\d+)$/)
    if (matchProductoDelete && method === 'DELETE') {
      const id = Number(matchProductoDelete[1])
      eliminarProducto(id)
      return Promise.resolve({
        ok: true,
        status: 204,
        json: () => Promise.resolve({}),
      })
    }

    // ───── Productos: actualizar ─────

    const matchProductoUpdate = urlStr.match(/\/api\/productos\/(\d+)$/)
    if (matchProductoUpdate && method === 'PUT') {
      let body = {}
      try { body = JSON.parse(options.body || '{}') } catch {}
      const id = Number(matchProductoUpdate[1])
      if (body.stock !== undefined) {
        actualizarStock(id, body.stock)
      }
      editarProducto(id, body)
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ id, ...body }),
      })
    }

    // ───── Productos: crear ─────

    if (urlStr.includes('/api/productos') && method === 'POST') {
      let body = {}
      try { body = JSON.parse(options.body || '{}') } catch {}
      const creado = agregarProducto(body)
      return Promise.resolve({
        ok: true,
        status: 201,
        json: () => Promise.resolve(creado || { id: Date.now(), ...body }),
      })
    }

    // ───── Productos: listar todos ─────

    if (urlStr.includes('/api/productos') && method === 'GET') {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(listarProductos()),
      })
    }

    // ───── Pedidos: crear ─────

    if (urlStr.includes('/api/pedidos') && method === 'POST') {
      let body = {}
      try { body = JSON.parse(options.body || '{}') } catch {}
      const items = (body.items || []).map((item) => ({
        productoId: item.productoId,
        nombre: item.nombre,
        precio: Number(item.precio) || 0,
        cantidad: Number(item.cantidad) || 1,
        subtotal: (Number(item.precio) || 0) * (Number(item.cantidad) || 1),
      }))
      const total = items.reduce((s, i) => s + i.subtotal, 0)
      return Promise.resolve({
        ok: true,
        status: 201,
        json: () =>
          Promise.resolve({
            id: `PED-${Date.now()}-1`,
            estado: 'confirmado',
            fecha: new Date().toISOString(),
            total,
            cantidadTotal: items.reduce((s, i) => s + i.cantidad, 0),
            cliente: body.cliente || {},
            items,
          }),
      })
    }

    // ───── Pedidos: actualizar estado ─────

    if (urlStr.includes('/estado') && method === 'PATCH') {
      let body = {}
      try { body = JSON.parse(options.body || '{}') } catch {}
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ estado: body.estado || 'actualizado' }),
      })
    }

    // ───── Pedidos: mis-pedidos por ID ─────

    if (urlStr.includes('/mis-pedidos/')) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            id: urlStr.split('/').pop(),
            items: [],
            total: 0,
            estado: 'confirmado',
            fecha: new Date().toISOString(),
            cliente: {},
          }),
      })
    }

    // ───── Pedidos: mis-pedidos lista ─────

    if (urlStr.includes('/mis-pedidos')) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve([]),
      })
    }

    // ───── Pedidos: lista admin ─────

    if (urlStr.includes('/api/pedidos')) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(listarPedidos()),
      })
    }

    // ───── Usuarios (ADMIN) ─────

    if (urlStr.includes('/api/usuarios') && method === 'GET') {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve([]),
      })
    }

    // ───── Default ─────

    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({}),
    })
  })
})
