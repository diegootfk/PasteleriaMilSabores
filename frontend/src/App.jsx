
import { Routes, Route } from 'react-router-dom'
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

function App() {
  return (
    <MainLayout>
      <Routes>
        {/* Páginas principales */}
        <Route path="/" element={<Home />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/productos/:id" element={<DetalleProducto />} />
        <Route path="/ofertas" element={<Ofertas />} />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<DetalleBlog />} />
        <Route path="/contacto" element={<Contacto />} />

        {/* Autenticación */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        {/* Carrito y compras */}
        <Route path="/carrito" element={<Carrito />} />
        <Route
          path="/checkout"
          element={
            <RutaProtegida rolesPermitidos={['cliente', 'admin']}>
              <Checkout />
            </RutaProtegida>
          }
        />
        <Route path="/compra-exitosa" element={<CompraExitosa />} />
        <Route path="/compra-fallida" element={<CompraFallida />} />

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
      </Routes>
    </MainLayout>
  )
}

export default App
