const API_URL = 'http://127.0.0.1:8000/api';
let misTratamientosGlobales = [];
let medicamentosGlobales = [];

document.addEventListener('DOMContentLoaded', () => {
    const idUsuario = localStorage.getItem('usuario_logueado_id');
    if (!idUsuario) {
        window.location.href = 'index.html';
        return;
    }
    
    cargarDatosPrevios(idUsuario);
    
    document.getElementById('form-dosis').addEventListener('submit', function(e) {
        e.preventDefault(); 
        guardarDosis();
    });
});

function cargarDatosPrevios(idUsuario) {
    Promise.all([
        fetch(`${API_URL}/tratamientos`).then(res => res.json()),
        fetch(`${API_URL}/medicamentos`).then(res => res.json())
    ])
    .then(([tratamientos, medicamentos]) => {
        misTratamientosGlobales = tratamientos.filter(t => t.id_usuario == idUsuario);
        medicamentosGlobales = medicamentos;
        
        llenarSelects();
        cargarDosis();
    })
    .catch(error => console.error("Error al cargar datos previos:", error));
}

function llenarSelects() {
    const selectTrat = document.getElementById('form-id-tratamiento');
    const selectMed = document.getElementById('form-id-medicamento');
    
    selectTrat.innerHTML = '<option value="">-- Selecciona TU Tratamiento --</option>';
    misTratamientosGlobales.forEach(t => {
        selectTrat.innerHTML += `<option value="${t.id_tratamiento || t.id}">${t.titulo} (${t.fecha_inicio})</option>`;
    });

    selectMed.innerHTML = '<option value="">-- Selecciona el Medicamento --</option>';
    medicamentosGlobales.forEach(m => {
        selectMed.innerHTML += `<option value="${m.id_medicamento || m.id}">${m.nombre_generico} (${m.gramaje || 'N/A'})</option>`;
    });
}

function cargarDosis() {
    fetch(`${API_URL}/dosis`)
        .then(res => res.json())
        .then(data => {
            const tbody = document.getElementById('tabla-dosis-body');
            tbody.innerHTML = '';
            
            const idUsuario = localStorage.getItem('usuario_logueado_id');
            
            // Filtramos en el frontend: Solo las dosis cuyo tratamiento pertenezca al usuario logueado
            const misDosis = data.filter(d => d.tratamiento && d.tratamiento.id_usuario == idUsuario);

            misDosis.forEach(d => {
                tbody.innerHTML += `
                    <tr>
                        <td>${d.tratamiento ? d.tratamiento.titulo : 'N/A'}</td>
                        <td>${d.medicamento ? d.medicamento.nombre_generico : 'N/A'}</td>
                        <td>${d.hora_consumo}</td>
                        <td>${d.cantidad_unidades}</td>
                        <td>
                            <button class="btn-warning" onclick='prepararEdicion(${JSON.stringify(d).replace(/"/g, '&quot;')})'>Editar</button>
                            <button class="btn-danger" onclick="eliminarDosis(${d.id_dosis})">Eliminar</button>
                        </td>
                    </tr>`;
            });
        })
        .catch(err => console.error("Error:", err));
}

function mostrarFormulario() {
    document.getElementById('seccion-lista').style.display = 'none';
    document.getElementById('seccion-formulario').style.display = 'block';
    document.getElementById('form-dosis').reset();
    document.getElementById('form-id-dosis').value = '';
    document.getElementById('formulario-titulo').innerText = 'Programar Nueva Dosis';
}

function mostrarLista() {
    document.getElementById('seccion-lista').style.display = 'block';
    document.getElementById('seccion-formulario').style.display = 'none';
    cargarDosis();
}

function prepararEdicion(d) {
    mostrarFormulario();
    document.getElementById('formulario-titulo').innerText = 'Editar Programación';
    document.getElementById('form-id-dosis').value = d.id_dosis || d.id;
    document.getElementById('form-id-tratamiento').value = d.id_tratamiento;
    document.getElementById('form-id-medicamento').value = d.id_medicamento;
    document.getElementById('form-hora').value = d.hora_consumo;
    document.getElementById('form-cantidad').value = d.cantidad_unidades;
}

function guardarDosis() {
    const id = document.getElementById('form-id-dosis').value;
    const datos = {
        id_tratamiento: document.getElementById('form-id-tratamiento').value,
        id_medicamento: document.getElementById('form-id-medicamento').value,
        hora_consumo: document.getElementById('form-hora').value,
        cantidad_unidades: document.getElementById('form-cantidad').value
    };
    
    let url = id ? `${API_URL}/dosis/${id}` : `${API_URL}/dosis`;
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
        if (!response.ok) throw new Error('Error al guardar la dosis');
        mostrarLista();
    })
    .catch(error => console.error(error));
}

function eliminarDosis(id) {
    if (confirm("¿Deseas cancelar esta dosis programada?")) {
        fetch(`${API_URL}/dosis/${id}`, { method: 'DELETE' })
            .then(() => cargarDosis())
            .catch(error => console.error('Error al eliminar:', error));
    }
}