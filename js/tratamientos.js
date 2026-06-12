const API_URL = 'http://127.0.0.1:8000/api';

document.addEventListener('DOMContentLoaded', () => {
    const idUsuario = localStorage.getItem('usuario_logueado_id');
    if (!idUsuario) {
        window.location.href = 'index.html';
        return;
    }
    
    cargarTratamientosUsuario(idUsuario);

    document.getElementById('form-tratamiento').addEventListener('submit', function(e) {
        e.preventDefault();
        guardarTratamiento();
    });
});

function cargarTratamientosUsuario(idUsuarioLogueado) {
    fetch(`${API_URL}/tratamientos`)
        .then(res => res.json())
        .then(data => {
            const tbody = document.getElementById('tabla-tratamientos-body');
            tbody.innerHTML = '';
            
            const misTratamientos = data.filter(t => t.id_usuario == idUsuarioLogueado);

            misTratamientos.forEach(t => {
                tbody.innerHTML += `
                    <tr>
                        <td>${t.titulo}</td>
                        <td>${t.fecha_inicio}</td>
                        <td>${t.fecha_fin}</td>
                        <td>
                            <button class="btn-warning" onclick='prepararEdicion(${JSON.stringify(t).replace(/"/g, '&quot;')})'>Editar</button>
                            <button class="btn-danger" onclick="eliminarTratamiento(${t.id_tratamiento || t.id})">Eliminar</button>
                        </td>
                    </tr>`;
            });
        })
        .catch(error => console.error('Error al cargar tratamientos:', error));
}

function mostrarFormulario() {
    document.getElementById('seccion-lista').style.display = 'none';
    document.getElementById('seccion-formulario').style.display = 'block';
    document.getElementById('form-tratamiento').reset();
    document.getElementById('form-id-tratamiento').value = '';
    document.getElementById('formulario-titulo').innerText = 'Configurar Tratamiento';
}

function mostrarLista() {
    document.getElementById('seccion-lista').style.display = 'block';
    document.getElementById('seccion-formulario').style.display = 'none';
    const idUsuario = localStorage.getItem('usuario_logueado_id');
    cargarTratamientosUsuario(idUsuario);
}

function prepararEdicion(t) {
    mostrarFormulario();
    document.getElementById('formulario-titulo').innerText = 'Modificar Tratamiento';
    document.getElementById('form-id-tratamiento').value = t.id_tratamiento || t.id;
    document.getElementById('form-titulo').value = t.titulo;
    document.getElementById('form-fecha-inicio').value = t.fecha_inicio;
    document.getElementById('form-fecha-fin').value = t.fecha_fin;
}

function guardarTratamiento() {
    const id = document.getElementById('form-id-tratamiento').value;
    const idUsuario = localStorage.getItem('usuario_logueado_id');
    
    const datos = {
        titulo: document.getElementById('form-titulo').value,
        fecha_inicio: document.getElementById('form-fecha-inicio').value,
        fecha_fin: document.getElementById('form-fecha-fin').value,
        id_usuario: idUsuario
    };
    
    let url = id ? `${API_URL}/tratamientos/${id}` : `${API_URL}/tratamientos`;
    let metodo = id ? 'PUT' : 'POST';

    fetch(url, {
        method: metodo,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(datos)
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al guardar el tratamiento');
        alert("Tratamiento guardado!");
        mostrarLista();
    })
    .catch(error => console.error(error));
}

function eliminarTratamiento(id) {
    if (confirm("¿Eliminar este tratamiento?")) {
        fetch(`${API_URL}/tratamientos/${id}`, { method: 'DELETE' })
            .then(() => {
                const idUsuario = localStorage.getItem('usuario_logueado_id');
                cargarTratamientosUsuario(idUsuario);
            })
            .catch(error => console.error('Error al eliminar:', error));
    }
}