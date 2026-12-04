import { useState, useEffect } from 'react'
import {
    listarUsuariosApi,
    crearUsuarioApi,
    actualizarUsuarioApi,
    cambiarEstadoUsuarioApi,
} from '../../services/usuariosApi.js'
import Alert from '../atoms/Alert.jsx'
import Badge from '../atoms/Badge.jsx'
import Button from '../atoms/Button.jsx'
import FormField from '../molecules/FormField.jsx'
import SearchBar from '../molecules/SearchBar.jsx'

const FORMULARIO_USUARIO_VACIO = {
    nombre: '',
    apellido: '',
    email: '',
    rol: '',
    password: '',
    confirmarPassword: '',
}

const PASSWORD_FUERTE_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])[^\s]{8,100}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function GestionUsuarios({ sesionActual }) {
    const [usuarios, setUsuarios] = useState([])
    const [cargando, setCargando] = useState(true)
    const [guardando, setGuardando] = useState(false)
    const [cambiandoEstadoId, setCambiandoEstadoId] = useState(null)

    const [busqueda, setBusqueda] = useState('')
    const [filtroRol, setFiltroRol] = useState('TODOS')

    const [mensaje, setMensaje] = useState('')
    const [tipoMensaje, setTipoMensaje] = useState('info')

    const [modalAbierto, setModalAbierto] = useState(false)
    const [usuarioEditandoId, setUsuarioEditandoId] = useState(null)
    const [formulario, setFormulario] = useState({ ...FORMULARIO_USUARIO_VACIO })
    const [errorModal, setErrorModal] = useState('')

    useEffect(() => {
        cargarUsuarios()
    }, [])

    async function cargarUsuarios() {
        try {
            setCargando(true)
            const datos = await listarUsuariosApi()
            setUsuarios(Array.isArray(datos) ? datos : [])
        } catch (error) {
            console.error('Error al cargar usuarios:', error)
            setMensaje(error.message || 'No se pudieron cargar los usuarios.')
            setTipoMensaje('danger')
        } finally {
            setCargando(false)
        }
    }

    function abrirModalCrear() {
        setUsuarioEditandoId(null)
        setFormulario({ ...FORMULARIO_USUARIO_VACIO })
        setErrorModal('')
        setModalAbierto(true)
    }

    function abrirModalEditar(usuario) {
        setUsuarioEditandoId(usuario.id)
        setFormulario({
            nombre: usuario.nombre || '',
            apellido: usuario.apellido || '',
            email: usuario.email || '',
            rol: (usuario.rol || 'VENDEDOR').toUpperCase(),
            password: '',
            confirmarPassword: '',
        })
        setErrorModal('')
        setModalAbierto(true)
    }

    function cerrarModal() {
        if (guardando) return
        setModalAbierto(false)
        setUsuarioEditandoId(null)
        setFormulario({ ...FORMULARIO_USUARIO_VACIO })
        setErrorModal('')
    }

    function manejarCambio(evento) {
        const { name, value } = evento.target
        setFormulario((prev) => ({ ...prev, [name]: value }))
    }

    function validarFormulario() {
        const esEdicion = usuarioEditandoId !== null
        const nombre = formulario.nombre.trim()
        const apellido = formulario.apellido.trim()
        const email = formulario.email.trim().toLowerCase()
        const rol = formulario.rol.trim().toUpperCase()
        const password = formulario.password
        const confirmarPassword = formulario.confirmarPassword

        if (!nombre || !email || !rol) {
            return 'Completa todos los campos obligatorios.'
        }

        if (!esEdicion && !apellido) {
            return 'El apellido es obligatorio.'
        }

        if (esEdicion && rol !== 'CLIENTE' && !apellido) {
            return 'El apellido es obligatorio para administradores y vendedores.'
        }

        if (!EMAIL_REGEX.test(email)) {
            return 'Ingresa un correo electrónico válido.'
        }

        const rolesPermitidos = esEdicion ? ['ADMIN', 'VENDEDOR', 'CLIENTE'] : ['ADMIN', 'VENDEDOR']
        if (!rolesPermitidos.includes(rol)) {
            return esEdicion
                ? 'Selecciona un rol válido.'
                : 'Solo se permite registrar usuarios con rol ADMIN o VENDEDOR.'
        }

        if (!esEdicion || password.length > 0 || confirmarPassword.length > 0) {
            if (!password || !confirmarPassword) {
                return 'Ingresa la contraseña y su confirmación.'
            }
            if (!PASSWORD_FUERTE_REGEX.test(password)) {
                return 'La contraseña debe tener al menos 8 caracteres e incluir mayúscula, minúscula, número y carácter especial.'
            }
            if (password !== confirmarPassword) {
                return 'Las contraseñas no coinciden.'
            }
        }

        return ''
    }

    async function manejarSubmit(evento) {
        evento.preventDefault()
        setErrorModal('')

        const errorValidacion = validarFormulario()
        if (errorValidacion) {
            setErrorModal(errorValidacion)
            return
        }

        const esEdicion = usuarioEditandoId !== null
        const payload = {
            nombre: formulario.nombre.trim(),
            apellido: formulario.apellido.trim(),
            email: formulario.email.trim().toLowerCase(),
            rol: formulario.rol.trim().toUpperCase(),
        }

        if (!esEdicion || formulario.password.length > 0) {
            payload.password = formulario.password
            payload.confirmarPassword = formulario.confirmarPassword
        }

        try {
            setGuardando(true)
            if (esEdicion) {
                await actualizarUsuarioApi(usuarioEditandoId, payload)
                setMensaje('Usuario actualizado correctamente.')
            } else {
                await crearUsuarioApi(payload)
                setMensaje('Usuario registrado correctamente.')
            }
            setTipoMensaje('success')
            setModalAbierto(false)
            setUsuarioEditandoId(null)
            setFormulario({ ...FORMULARIO_USUARIO_VACIO })
            await cargarUsuarios()
        } catch (error) {
            console.error('Error al guardar usuario:', error)
            setErrorModal(error.message || 'No se pudo guardar el usuario.')
        } finally {
            setGuardando(false)
        }
    }

    async function manejarToggleEstado(usuario) {
        const nuevoEstado = !usuario.activo
        const accion = nuevoEstado ? 'activar' : 'desactivar'
        const nombreMostrar = usuario.nombreCompleto || `${usuario.nombre} ${usuario.apellido || ''}`.trim()

        if (!window.confirm(`¿Seguro que deseas ${accion} a "${nombreMostrar}"?`)) {
            return
        }

        try {
            setCambiandoEstadoId(usuario.id)
            setMensaje('')
            await cambiarEstadoUsuarioApi(usuario.id, nuevoEstado)
            setMensaje(
                nuevoEstado
                    ? `Usuario "${nombreMostrar}" activado correctamente.`
                    : `Usuario "${nombreMostrar}" desactivado correctamente.`
            )
            setTipoMensaje('success')
            await cargarUsuarios()
        } catch (error) {
            console.error('Error al cambiar estado del usuario:', error)
            setMensaje(error.message || 'No se pudo cambiar el estado del usuario.')
            setTipoMensaje('danger')
        } finally {
            setCambiandoEstadoId(null)
        }
    }

    function formatearFecha(fecha) {
        if (!fecha) return 'No disponible'
        const date = new Date(fecha)
        if (Number.isNaN(date.getTime())) return 'No disponible'
        return date.toLocaleString('es-CL', {
            dateStyle: 'medium',
            timeStyle: 'short',
        })
    }

    function badgeRol(rol) {
        const rolUpper = (rol || '').toUpperCase()
        if (rolUpper === 'ADMIN') {
            return <Badge backgroundColor="#75452f" color="#ffffff">ADMIN</Badge>
        }
        if (rolUpper === 'VENDEDOR') {
            return <Badge backgroundColor="#d9ecff" color="#0d47a1">VENDEDOR</Badge>
        }
        return <Badge>CLIENTE</Badge>
    }

    const usuariosFiltrados = usuarios.filter((usuario) => {
        const nombreCompleto = usuario.nombreCompleto || `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim()
        const coincideTexto = `${nombreCompleto} ${usuario.email || ''}`
            .toLowerCase()
            .includes(busqueda.trim().toLowerCase())
        const coincideRol = filtroRol === 'TODOS' || (usuario.rol || '').toUpperCase() === filtroRol
        return coincideTexto && coincideRol
    })

    return (
        <div className="card border-0 shadow-sm p-4 p-lg-5 mb-5">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h2 className="h4 fw-bold mb-1" style={{ color: '#4b2e25' }}>
                        Gestión de usuarios
                    </h2>
                    <p className="text-secondary small mb-0">
                        Administra cuentas de administradores, vendedores y clientes registrados en el sistema.
                    </p>
                </div>

                <Button
                    type="button"
                    onClick={abrirModalCrear}
                >
                    + Crear usuario
                </Button>
            </div>

            <Alert
                tipo={tipoMensaje}
                mensaje={mensaje}
                role="alert"
                onCerrar={() => setMensaje('')}
            />

            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
                <div style={{ maxWidth: '380px', width: '100%' }}>
                    <SearchBar
                        id="buscarUsuariosAdmin"
                        label="Buscar usuario"
                        placeholder="Nombre completo o correo..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>

                <div className="d-flex flex-wrap gap-2">
                    {['TODOS', 'ADMIN', 'VENDEDOR', 'CLIENTE'].map((rolOpt) => (
                        <button
                            key={rolOpt}
                            type="button"
                            className={`btn btn-sm ${filtroRol === rolOpt ? 'btn-dark' : 'btn-outline-dark'}`}
                            onClick={() => setFiltroRol(rolOpt)}
                        >
                            {rolOpt === 'TODOS' ? `Todos (${usuarios.length})` : rolOpt}
                        </button>
                    ))}
                </div>
            </div>

            <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                    <thead style={{ backgroundColor: '#fff4eb' }}>
                        <tr>
                            <th className="p-3">Nombre completo</th>
                            <th className="p-3">Correo electrónico</th>
                            <th className="p-3">Rol</th>
                            <th className="p-3">Estado</th>
                            <th className="p-3">Fecha de registro</th>
                            <th className="p-3 text-end">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cargando && (
                            <tr>
                                <td colSpan="6" className="text-center p-4">
                                    Cargando usuarios desde el servidor...
                                </td>
                            </tr>
                        )}

                        {!cargando && usuariosFiltrados.map((usuario) => {
                            const nombreCompleto = usuario.nombreCompleto
                                || `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim()
                            const activo = usuario.activo !== false
                            const esSesionPropia = sesionActual?.email
                                && usuario.email?.toLowerCase() === sesionActual.email.toLowerCase()

                            return (
                                <tr key={usuario.id}>
                                    <td className="p-3 fw-semibold">
                                        {nombreCompleto || 'Sin nombre'}
                                        {esSesionPropia && (
                                            <span className="badge bg-light text-dark border ms-2">Tú</span>
                                        )}
                                    </td>
                                    <td className="p-3">{usuario.email}</td>
                                    <td className="p-3">{badgeRol(usuario.rol)}</td>
                                    <td className="p-3">
                                        <span className={`badge ${activo ? 'bg-success' : 'bg-secondary'} px-3 py-2`}>
                                            {activo ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td className="p-3 small text-secondary">
                                        {formatearFecha(usuario.fechaRegistro)}
                                    </td>
                                    <td className="p-3 text-end">
                                        <div className="d-flex justify-content-end flex-wrap gap-2">
                                            <Button
                                                type="button"
                                                variant="outline-primary"
                                                size="sm"
                                                onClick={() => abrirModalEditar(usuario)}
                                            >
                                                Editar
                                            </Button>

                                            <Button
                                                type="button"
                                                variant={activo ? 'outline-danger' : 'outline-success'}
                                                size="sm"
                                                disabled={cambiandoEstadoId === usuario.id}
                                                onClick={() => manejarToggleEstado(usuario)}
                                            >
                                                {cambiandoEstadoId === usuario.id
                                                    ? 'Procesando...'
                                                    : activo
                                                        ? 'Desactivar'
                                                        : 'Activar'}
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}

                        {!cargando && usuariosFiltrados.length === 0 && (
                            <tr>
                                <td colSpan="6" className="text-center text-secondary p-5">
                                    {usuarios.length === 0
                                        ? 'No hay usuarios registrados.'
                                        : 'No se encontraron usuarios con ese filtro.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal para crear / editar usuario */}
            {modalAbierto && (
                <div
                    className="modal d-block"
                    tabIndex="-1"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="tituloModalUsuario"
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content border-0 shadow">
                            <div className="modal-header" style={{ backgroundColor: '#fff4eb' }}>
                                <h3 id="tituloModalUsuario" className="modal-title h5 fw-bold mb-0" style={{ color: '#4b2e25' }}>
                                    {usuarioEditandoId !== null
                                        ? 'Editar usuario'
                                        : 'Registrar administrador o vendedor'}
                                </h3>
                                <button
                                    type="button"
                                    className="btn-close"
                                    aria-label="Cerrar modal"
                                    onClick={cerrarModal}
                                />
                            </div>

                            <form onSubmit={manejarSubmit} noValidate>
                                <div className="modal-body p-4">
                                    <Alert
                                        tipo="danger"
                                        mensaje={errorModal}
                                        role="alert"
                                        onCerrar={() => setErrorModal('')}
                                    />

                                    <div className="row g-3">
                                        <div className="col-12 col-md-6">
                                            <FormField
                                                id="usuarioNombre"
                                                name="nombre"
                                                label="Nombre"
                                                placeholder="Ej.: Camila"
                                                maxLength={100}
                                                value={formulario.nombre}
                                                onChange={manejarCambio}
                                                required
                                                className="mb-0"
                                            />
                                        </div>

                                        <div className="col-12 col-md-6">
                                            <FormField
                                                id="usuarioApellido"
                                                name="apellido"
                                                label="Apellido"
                                                placeholder="Ej.: Rojas"
                                                maxLength={100}
                                                value={formulario.apellido}
                                                onChange={manejarCambio}
                                                required={usuarioEditandoId === null || formulario.rol !== 'CLIENTE'}
                                                className="mb-0"
                                            />
                                        </div>

                                        <div className="col-12 col-md-7">
                                            <FormField
                                                id="usuarioEmail"
                                                name="email"
                                                label="Correo electrónico"
                                                type="email"
                                                placeholder="usuario@pasteleria.cl"
                                                maxLength={150}
                                                value={formulario.email}
                                                onChange={manejarCambio}
                                                required
                                                className="mb-0"
                                            />
                                        </div>

                                        <div className="col-12 col-md-5">
                                            <FormField
                                                id="usuarioRol"
                                                name="rol"
                                                label="Rol"
                                                as="select"
                                                value={formulario.rol}
                                                onChange={manejarCambio}
                                                required
                                                className="mb-0"
                                            >
                                                {usuarioEditandoId === null && (
                                                    <option value="">Selecciona un rol</option>
                                                )}
                                                <option value="ADMIN">Administrador (ADMIN)</option>
                                                <option value="VENDEDOR">Vendedor (VENDEDOR)</option>
                                                {usuarioEditandoId !== null && (
                                                    <option value="CLIENTE">Cliente (CLIENTE)</option>
                                                )}
                                            </FormField>
                                        </div>

                                        <div className="col-12 col-md-6">
                                            <FormField
                                                id="usuarioPassword"
                                                name="password"
                                                label={usuarioEditandoId !== null ? 'Nueva contraseña (opcional)' : 'Contraseña'}
                                                type="password"
                                                placeholder="Mín. 8 caracteres seguros"
                                                autoComplete="new-password"
                                                value={formulario.password}
                                                onChange={manejarCambio}
                                                required={usuarioEditandoId === null}
                                                helpText="Mínimo 8 caracteres, mayúscula, minúscula, número y carácter especial."
                                                className="mb-0"
                                            />
                                        </div>

                                        <div className="col-12 col-md-6">
                                            <FormField
                                                id="usuarioConfirmarPassword"
                                                name="confirmarPassword"
                                                label="Confirmación de contraseña"
                                                type="password"
                                                placeholder="Repite la contraseña"
                                                autoComplete="new-password"
                                                value={formulario.confirmarPassword}
                                                onChange={manejarCambio}
                                                required={usuarioEditandoId === null || formulario.password.length > 0}
                                                className="mb-0"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="modal-footer border-top-0 px-4 pb-4">
                                    <Button
                                        type="button"
                                        variant="outline-secondary"
                                        onClick={cerrarModal}
                                        disabled={guardando}
                                    >
                                        Cancelar
                                    </Button>

                                    <Button
                                        type="submit"
                                        disabled={guardando}
                                    >
                                        {guardando
                                            ? 'Guardando...'
                                            : usuarioEditandoId !== null
                                                ? 'Guardar cambios'
                                                : 'Crear usuario'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default GestionUsuarios
