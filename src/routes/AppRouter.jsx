import { Route, Routes } from 'react-router-dom'
import PlantillaPrincipal from '../components/templates/PlantillaPrincipal'
import RutaProtegida from '../components/templates/RutaProtegida'
import RutaComprador from '../components/templates/RutaComprador'
import PaginaPendiente from '../pages/PaginaPendiente'
import Home from '../pages/Home'
import Productos from '../pages/Productos'
import DetalleProducto from '../pages/DetalleProducto'
import Categorias from '../pages/Categorias'
import Carrito from '../pages/Carrito'
import Login from '../pages/Login'
import Ofertas from '../pages/Ofertas'
import Pago from '../pages/Pago'
import PagoExitoso from '../pages/PagoExitoso'
import PagoFallido from '../pages/PagoFallido'
import Contacto from '../pages/Contacto'
import Blog from '../pages/Blog'
import DetalleNoticia from '../pages/DetalleNoticia'
import Nosotros from '../pages/Nosotros'
import Terminos from '../pages/Terminos'
import MiCuenta from '../pages/MiCuenta'
import Dashboard from '../pages/admin/Dashboard'
import GestionUsuarios from '../pages/admin/GestionUsuarios'
import SolicitudesPublicacion from '../pages/admin/SolicitudesPublicacion'
import ConsultarStock from '../pages/vendedor/ConsultarStock'
import ListaOrdenes from '../pages/vendedor/ListaOrdenes'
import DetalleOrden from '../pages/vendedor/DetalleOrden'
import GestionStock from '../pages/inventario/GestionStock'
import NuevoPedido from '../pages/compras/NuevoPedido'
import SeguimientoProveedores from '../pages/compras/SeguimientoProveedores'
import MisPedidos from '../pages/cliente/MisPedidos'
import NuevoUsuario from '../pages/admin/NuevoUsuario'
import GestionProductos from '../pages/admin/GestionProductos'
import PaginaProducto from '../pages/admin/PaginaProducto'
import ProductosCriticos from '../pages/admin/ProductosCriticos'
import GestionCategorias from '../pages/admin/GestionCategorias'
import HistorialCompras from '../pages/admin/HistorialCompras'
import Reportes from '../pages/admin/Reportes'
import PerfilAdmin from '../pages/admin/PerfilAdmin'

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<PlantillaPrincipal />}>
        <Route path="/" element={<Home />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/productos/:id" element={<DetalleProducto />} />
        <Route path="/ofertas" element={<Ofertas />} />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<DetalleNoticia />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/terminos" element={<Terminos />} />
        <Route path="/login" element={<Login />} />

        <Route element={<RutaComprador />}>
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/pago" element={<Pago />} />
          <Route path="/pago/exito" element={<PagoExitoso />} />
          <Route path="/pago/error" element={<PagoFallido />} />
        </Route>

        <Route element={<RutaProtegida />}>
          <Route path="/mi-cuenta" element={<MiCuenta />} />

          <Route element={<RutaProtegida roles={['CLIENTE']} />}>
            <Route path="/mi-cuenta/pedidos" element={<MisPedidos />} />
          </Route>

          <Route element={<RutaProtegida roles={['ADMIN']} />}>
            <Route path="/panel/admin" element={<Dashboard />} />
            <Route path="/panel/admin/usuarios" element={<GestionUsuarios />} />
            <Route path="/panel/admin/solicitudes" element={<SolicitudesPublicacion />} />
            <Route path="/panel/admin/usuarios/nuevo" element={<NuevoUsuario />} />
            <Route path="/panel/admin/usuarios/:id/compras" element={<HistorialCompras />} />
            <Route path="/panel/admin/productos" element={<GestionProductos />} />
            <Route path="/panel/admin/productos/nuevo" element={<PaginaProducto />} />
            <Route path="/panel/admin/productos/criticos" element={<ProductosCriticos />} />
            <Route path="/panel/admin/productos/:id/editar" element={<PaginaProducto />} />
            <Route path="/panel/admin/categorias" element={<GestionCategorias />} />
            <Route path="/panel/admin/reportes" element={<Reportes />} />
            <Route path="/panel/admin/perfil" element={<PerfilAdmin />} />

          </Route>

          <Route element={<RutaProtegida roles={['VENDEDOR']} />}>
            <Route path="/panel/vendedor/stock" element={<ConsultarStock />} />
            <Route path="/panel/vendedor/ordenes" element={<ListaOrdenes />} />
            <Route path="/panel/vendedor/ordenes/:id" element={<DetalleOrden />} />
          </Route>

          <Route element={<RutaProtegida roles={['ADMIN']} />}>
            <Route path="/panel/inventario/stock" element={<GestionStock />} />
          </Route>

          <Route element={<RutaProtegida roles={['ADMIN']} />}>
            <Route path="/panel/compras/nuevo-pedido" element={<NuevoPedido />} />
            <Route path="/panel/compras/seguimiento" element={<SeguimientoProveedores />} />
          </Route>
        </Route>

        <Route path="/publicar" element={<PaginaPendiente titulo="Publica con Nosotros" />} />
        <Route path="*" element={<PaginaPendiente titulo="Página no encontrada" />} />
      </Route>
    </Routes>
  )
}