const API_URL = 'http://127.0.0.1:8000/api';

document.addEventListener('DOMContentLoaded', () => {
    const idUsuario = localStorage.getItem('usuario_logueado_id');

    if (!idUsuario) {
        alert("Por favor, inicia sesión primero.");
        window.location.href = 'index.html';
        return;
    }

    cargarPerfilUsuario(idUsuario);

    const form = document.getElementById('custom-form');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            actualizarPerfil();
        });
    }
});

function cargarPerfilUsuario(id) {
    console.log("Consultando a la API por la URL:", `${API_URL}/usuario/${id}`);

    fetch(`${API_URL}/usuario/${id}`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        console.log("Estado de la respuesta HTTP:", response.status);
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // LOG CLAVE: Esto te va a mostrar exactamente qué te está respondiendo Laravel en la consola
        console.log("Datos exactos que devolvió el backend:", data);
        
        const tbody = document.getElementById('tabla-usuarios-body');
        if (!tbody) {
            console.error("No se encontró el elemento 'tabla-usuarios-body' en el HTML.");
            return;
        }

        tbody.innerHTML = ''; 

        // ARREGLO DE ESTRUCTURA: Si Laravel devuelve un array, agarramos el primer elemento. Si no, el objeto directo.
        let user = data;
        if (Array.isArray(data)) {
            user = data[0];
            console.log("Se detectó un Array. Usando el primer elemento:", user);
        }

        // Si por alguna razón la respuesta llegó vacía o el ID no existe
        if (!user) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:red;">El backend devolvió una respuesta vacía para el ID ${id}</td></tr>`;
            return;
        }

        // Mapeamos los campos según tu base de datos
        const idFinal = user.id_usuario || user.id || id;
        const nombreCompleto = `${user.nombre || ''} ${user.apellido_paterno || ''} ${user.apellido_materno || ''}`.trim() || 'Sin Nombre';
        const correoFinal = user.correo || 'Sin Correo';

        tbody.innerHTML = `
            <tr>
                <td>${idFinal}</td>
                <td>${nombreCompleto}</td>
                <td>${correoFinal}</td>
                <td>
                    <button class="btn-warning" onclick="prepararEdicion(${JSON.stringify(user).replace(/"/g, '&quot;')})">Editar Mi Perfil</button>
                </td>
            </tr>
        `;
    })
    .catch(error => {
        console.error('Error detallado en la petición Fetch:', error);
    });
}

function prepararEdicion(user) {
    document.getElementById('seccion-lista').style.display = 'none';
    document.getElementById('seccion-formulario').style.display = 'block';
    
    document.getElementById('form-id-usuario').value = user.id_usuario;
    document.getElementById('form-nombre').value = user.nombre;
    document.getElementById('form-apellido-paterno').value = user.apellido_paterno;
    document.getElementById('form-apellido-materno').value = user.apellido_materno;
    document.getElementById('form-correo').value = user.correo;
}

function actualizarPerfil() {
    const idUsuario = document.getElementById('form-id-usuario').value;
    
    const datos = {
        nombre: document.getElementById('form-nombre').value,
        apellido_paterno: document.getElementById('form-apellido-paterno').value,
        apellido_materno: document.getElementById('form-apellido-materno').value,
        correo: document.getElementById('form-correo').value
    };

    fetch(`${API_URL}/usuarios/${idUsuario}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(datos)
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al actualizar');
        return response.json();
    })
    .then(() => {
        alert("Tu perfil se ha actualizado con éxito.");
        mostrarLista();
    })
    .catch(error => alert("No se pudieron guardar los cambios."));
}

function mostrarLista() {
    document.getElementById('seccion-lista').style.display = 'block';
    document.getElementById('seccion-formulario').style.display = 'none';
    const idUsuario = localStorage.getItem('usuario_logueado_id');
    cargarPerfilUsuario(idUsuario);
}

function cerrarSesion() {
    localStorage.removeItem('usuario_logueado_id');
    window.location.href = 'index.html';
}