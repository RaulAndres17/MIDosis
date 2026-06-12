const API_URL = 'http://127.0.0.1:8000/api';

document.addEventListener('DOMContentLoaded', () => {
    if (!localStorage.getItem('usuario_logueado_id')) return window.location.href = 'index.html';
    cargarLaboratorios();
    document.getElementById('form-laboratorio').addEventListener('submit', function(e) {
        e.preventDefault(); guardarLaboratorio();
    });
});

function cargarLaboratorios() {
    fetch(`${API_URL}/laboratorios`)
        .then(res => res.json())
        .then(data => {
            const tbody = document.getElementById('tabla-laboratorios-body');
            tbody.innerHTML = '';
            data.forEach(lab => {
                // Usamos los nombres exactos de tu diagrama
                tbody.innerHTML += `
                    <tr>
                        <td>${lab.nombre_empresa}</td>
                        <td>${lab.pais_origen || '-'}</td>
                        <td>
                            <button class="btn-warning" onclick='prepararEdicion(${JSON.stringify(lab).replace(/"/g, '&quot;')})'>Editar</button>
                            <button class="btn-danger" onclick="eliminarLaboratorio(${lab.id_laboratorio})">Eliminar</button>
                        </td>
                    </tr>`;
            });
        });
}

function mostrarFormulario() {
    document.getElementById('seccion-lista').style.display = 'none';
    document.getElementById('seccion-formulario').style.display = 'block';
    document.getElementById('form-laboratorio').reset();
    document.getElementById('form-id-laboratorio').value = '';
}

function mostrarLista() {
    document.getElementById('seccion-lista').style.display = 'block';
    document.getElementById('seccion-formulario').style.display = 'none';
    cargarLaboratorios();
}

function prepararEdicion(lab) {
    mostrarFormulario();
    document.getElementById('form-id-laboratorio').value = lab.id_laboratorio;
    document.getElementById('form-nombre-empresa').value = lab.nombre_empresa;
    document.getElementById('form-pais-origen').value = lab.pais_origen || '';
}

function guardarLaboratorio() {
    const id = document.getElementById('form-id-laboratorio').value;
    const datos = { 
        nombre_empresa: document.getElementById('form-nombre-empresa').value,
        pais_origen: document.getElementById('form-pais-origen').value
    };
    
    let url = id ? `${API_URL}/laboratorios/${id}` : `${API_URL}/laboratorios`;
    fetch(url, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(datos)
    }).then(() => { mostrarLista(); });
}

function eliminarLaboratorio(id) {
    if (confirm("¿Eliminar este laboratorio?")) fetch(`${API_URL}/laboratorios/${id}`, { method: 'DELETE' }).then(() => cargarLaboratorios());
}