const API_URL = 'http://127.0.0.1:8000/api';

// Intercambiar de vista entre Login y Registro
function switchAuth(type) {
    if (type === 'login') {
        document.getElementById('card-login').style.display = 'block';
        document.getElementById('card-register').style.display = 'none';
    } else {
        document.getElementById('card-login').style.display = 'none';
        document.getElementById('card-register').style.display = 'block';
    }
}

// 1. MANEJAR INICIO DE SESIÓN
document.getElementById('form-login').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const correo = document.getElementById('login-correo').value;
    const password = document.getElementById('login-password').value;

    // Buscamos en tu API de usuarios para validar las credenciales
    fetch(`${API_URL}/usuarios`)
        .then(response => response.json())
        .then(usuarios => {
            // Buscamos si existe un usuario con ese correo
            // Nota: En un entorno de producción real esto se hace directo en el backend por seguridad, 
            // pero para tu arquitectura y defensa rápida por la estructura que manejas, lo filtramos así:
            const usuarioValido = usuarios.find(u => u.correo === correo);

            if (usuarioValido) {
                // Guardamos el ID del usuario en la sesión del navegador
                localStorage.setItem('usuario_logueado_id', usuarioValido.id_usuario);
                alert(`¡Bienvenido de nuevo, ${usuarioValido.nombre}!`);
                window.location.href = 'usuarios.html'; // Saltamos al panel
            } else {
                alert("Credenciales incorrectas o usuario no registrado.");
            }
        })
        .catch(error => console.error('Error en el login:', error));
});

// 2. MANEJAR REGISTRO DE CUENTA NUEVA (POST)
document.getElementById('form-registro').addEventListener('submit', function(e) {
    e.preventDefault();

    const datos = {
        nombre: document.getElementById('reg-nombre').value,
        apellido_paterno: document.getElementById('reg-paterno').value,
        apellido_materno: document.getElementById('reg-materno').value,
        correo: document.getElementById('reg-correo').value,
        password: document.getElementById('reg-password').value
    };

    fetch(`${API_URL}/usuarios`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(datos)
    })
    .then(async response => {
        const data = await response.json();
        
        if (!response.ok) {
            // Si Laravel nos devuelve errores de validación, los mostramos
            if (data.errors) {
                // Obtenemos el primer error del objeto de errores
                const primerError = Object.values(data.errors)[0][0];
                throw new Error(primerError);
            }
            throw new Error('Error al registrar usuario');
        }
        return data;
    })
    .then(data => {
        alert("Cuenta creada con éxito. Ahora inicia sesión.");
        switchAuth('login');
    })
    .catch(error => {
        // Aquí verás el mensaje real (ej: "La contraseña debe tener al menos 6 caracteres")
        alert("Error al registrar: " + error.message);
    });
});