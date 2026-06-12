const API_URL = 'http://127.0.0.1:8000/api';

document.addEventListener('DOMContentLoaded', () => {
    if (!localStorage.getItem('usuario_logueado_id')) return window.location.href = 'index.html';
    cargarMedicamentos();
    cargarSelectLaboratorios();
    document.getElementById('form-medicamento').addEventListener('submit', function(e) {
        e.preventDefault(); guardarMedicamento();
    });
});

function cargarSelectLaboratorios() {
    fetch(`${API_URL}/laboratorios`)
        .then(res => res.json())
        .then(data => {
            const select = document.getElementById('form-id-lab-select');
            select.innerHTML = '<option value="">-- Selecciona Lab --</option>';
            data.forEach(l => {
                select.innerHTML += `<option value="${l.id_laboratorio}">${l.nombre_empresa}</option>`;
            });
        });
}

function cargarMedicamentos() {
    fetch(`${API_URL}/medicamentos`)
        .then(res => res.json())
        .then(data => {
            const tbody = document.getElementById('tabla-medicamentos-body');
            tbody.innerHTML = '';
            data.forEach(med => {
                tbody.innerHTML += `
                    <tr>
                        <td>${med.nombre_generico}</td>
                        <td>${med.gramaje || '-'}</td>
                        <td>${med.descripcion || '-'}</td>
                        <td>
                            <button class="btn-warning" onclick='prepararEdicion(${JSON.stringify(med).replace(/"/g, '&quot;')})'>Editar</button>
                            <button class="btn-danger" onclick="eliminarMedicamento(${med.id_medicamento})">Eliminar</button>
                        </td>
                    </tr>`;
            });
        });
}

function mostrarFormulario() {
    document.getElementById('seccion-lista').style.display = 'none';
    document.getElementById('seccion-formulario').style.display = 'block';
    document.getElementById('form-medicamento').reset();
    document.getElementById('form-id-medicamento').value = '';
}

function mostrarLista() {
    document.getElementById('seccion-lista').style.display = 'block';
    document.getElementById('seccion-formulario').style.display = 'none';
    cargarMedicamentos();
}

function prepararEdicion(med) {
    mostrarFormulario();
    document.getElementById('form-id-medicamento').value = med.id_medicamento;
    document.getElementById('form-nombre-generico').value = med.nombre_generico;
    document.getElementById('form-gramaje').value = med.gramaje || '';
    document.getElementById('form-descripcion').value = med.descripcion || '';
    document.getElementById('form-id-lab-select').value = med.id_laboratorio;
}

function guardarMedicamento() {
    const id = document.getElementById('form-id-medicamento').value;
    const datos = {
        nombre_generico: document.getElementById('form-nombre-generico').value,
        gramaje: document.getElementById('form-gramaje').value,
        descripcion: document.getElementById('form-descripcion').value,
        id_laboratorio: document.getElementById('form-id-lab-select').value
    };
    
    let url = id ? `${API_URL}/medicamentos/${id}` : `${API_URL}/medicamentos`;
    fetch(url, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(datos)
    }).then(() => { mostrarLista(); });
}

function eliminarMedicamento(id) {
    if (confirm("¿Eliminar este medicamento?")) fetch(`${API_URL}/medicamentos/${id}`, { method: 'DELETE' }).then(() => cargarMedicamentos());
}