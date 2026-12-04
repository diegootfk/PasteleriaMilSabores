import { Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import MainLayout from './components/templates/MainLayout.jsx'
import RutaProtegida from './components/organisms/RutaProtegida.jsx'

import Home from './pages/Home.jsx'
import Productos from './pages/Productos.jsx'
import DetalleProducto from './pages/DetalleProducto.jsx'
import Ofertas from './pages/Ofertas.jsx'
import Categorias from './pages/Categorias.jsx'
import Nosotros from './pages/Nosotros.jsx'
import Blog from './pages/Blog.jsx'
import DetalleBlog from './pages/DetalleBlog.jsx'
import Contacto from './pages/Contacto.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import Carrito from './pages/Carrito.jsx'
import Admin from './pages/Admin.jsx'
import Vendedor from './pages/Vendedor.jsx'
import Checkout from './pages/Checkout.jsx'
import CompraExitosa from './pages/CompraExitosa.jsx'
import CompraFallida from './pages/CompraFallida.jsx'
import MisPedidos from './pages/MisPedidos.jsx'
import DetallePedido from './pages/DetallePedido.jsx'

function RutaTienda({ children }) {
  return (
    <RutaProtegida permitirVisitantes rolesPermitidos={['cliente', 'admin']}>
      {children}
    </RutaProtegida>
  )
}

function App() {
  return (
    <MainLayout>
      <Routes>
        {/* Páginas de tienda (visitantes, clientes y administradores; vendedores redirigidos a /vendedor) */}
        <Route path="/" element={<RutaTienda><Home /></RutaTienda>} />
        <Route path="/productos" element={<RutaTienda><Productos /></RutaTienda>} />
        <Route path="/productos/:id" element={<RutaTienda><DetalleProducto /></RutaTienda>} />
        <Route path="/ofertas" element={<RutaTienda><Ofertas /></RutaTienda>} />
        <Route path="/categorias" element={<RutaTienda><Categorias /></RutaTienda>} />
        <Route path="/nosotros" element={<RutaTienda><Nosotros /></RutaTienda>} />
        <Route path="/blog" element={<RutaTienda><Blog /></RutaTienda>} />
        <Route path="/blog/:id" element={<RutaTienda><DetalleBlog /></RutaTienda>} />
        <Route path="/contacto" element={<RutaTienda><Contacto /></RutaTienda>} />

        {/* Autenticación */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<RutaTienda><Registro /></RutaTienda>} />

        {/* Carrito y compras */}
        <Route path="/carrito" element={<RutaTienda><Carrito /></RutaTienda>} />
        <Route
          path="/checkout"
          element={
            <RutaProtegida rolesPermitidos={['cliente', 'admin']}>
              <Checkout />
            </RutaProtegida>
          }
        />
        <Route path="/compra-exitosa" element={<RutaTienda><CompraExitosa /></RutaTienda>} />
        <Route path="/compra-fallida" element={<RutaTienda><CompraFallida /></RutaTienda>} />

        {/* Historial de compras del cliente */}
        <Route
          path="/mis-pedidos"
          element={
            <RutaProtegida rolesPermitidos={['cliente', 'admin']}>
              <MisPedidos />
            </RutaProtegida>
          }
        />

        {/* Detalle de un pedido específico */}
        <Route
          path="/mis-pedidos/:id"
          element={
            <RutaProtegida rolesPermitidos={['cliente', 'admin']}>
              <DetallePedido />
            </RutaProtegida>
          }
        />

        {/* Panel de vendedor */}
        <Route
          path="/vendedor"
          element={
            <RutaProtegida rolesPermitidos={['vendedor']}>
              <Vendedor seccionInicial="productos" />
            </RutaProtegida>
          }
        />
        <Route
          path="/vendedor/pedidos"
          element={
            <RutaProtegida rolesPermitidos={['vendedor']}>
              <Vendedor seccionInicial="pedidos" />
            </RutaProtegida>
          }
        />

        {/* Panel de administración */}
        <Route
          path="/admin"
          element={
            <RutaProtegida soloAdmin>
              <Admin />
            </RutaProtegida>
          }
        />

        {/* Cualquier otra ruta redirige según el rol */}
        <Route path="*" element={<RutaTienda><Navigate to="/" replace /></RutaTienda>} />
      </Routes>
    </MainLayout>
  )
}

export default App
