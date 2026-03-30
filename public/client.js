// Lógica de Registro
const regForm = document.getElementById('registerForm');
if (regForm) {
    regForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        const res = await fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        alert(data.mensaje || data.error);
        if (res.ok) window.location.href = 'login.html';
    });
}

// Lógica de Login
const logForm = document.getElementById('loginForm');
if (logForm) {
    logForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('userLogin').value;
        const password = document.getElementById('passLogin').value;

        const res = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (data.token) {
            localStorage.setItem('token_unap', data.token); // GUARDAMOS EL JWT
            alert("¡Login exitoso! Token guardado.");
        } else {
            alert(data.error);
        }
    });
}

// Función para consultar la RUTA PROTEGIDA
async function verPerfil() {
    const token = localStorage.getItem('token_unap'); // RECUPERAMOS EL TOKEN
    
    const res = await fetch('/perfil', {
        method: 'GET',
        headers: { 
            'Authorization': `Bearer ${token}` // LO ENVIAMOS EN LA CABECERA
        }
    });

    const data = await res.json();
    const div = document.getElementById('resultado');
    
    if (res.ok) {
        div.innerHTML = `<pre style="color: green;">${JSON.stringify(data, null, 2)}</pre>`;
    } else {
        div.innerHTML = `<p style="color: red;">Error: ${data.error}</p>`;
    }
}