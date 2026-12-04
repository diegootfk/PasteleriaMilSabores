import { Navigate } from 'react-router-dom'
import { obtenerSesion } from '../../services/usuariosService.js'

function RutaProtegida({
    children,
    soloAdmin = false,
    rolesPermitidos = null,
    permitirVisitantes = false,
}) {
    const usuario = obtenerSesion()

    if (!usuario) {
        return permitirVisitantes ? children : <Navigate to="/login" replace />
    }

    const rolActual = usuario.rol?.toLowerCase()
    const redireccionPorDefecto = rolActual === 'vendedor' ? '/vendedor' : '/'

    if (soloAdmin && rolActual !== 'admin') {
        return <Navigate to={redireccionPorDefecto} replace />
    }

    if (Array.isArray(rolesPermitidos) && rolesPermitidos.length > 0) {
        const permitidos = rolesPermitidos.map((rol) => rol.toLowerCase())
        if (!permitidos.includes(rolActual)) {
            if (rolActual === 'admin') {
                return <Navigate to="/admin" replace />
            }
            return <Navigate to={redireccionPorDefecto} replace />
        }
    }

    return children
}

export default RutaProtegida
