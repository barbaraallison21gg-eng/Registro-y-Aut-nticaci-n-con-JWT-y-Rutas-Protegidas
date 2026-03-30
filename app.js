const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();

// Middlewares necesarios
app.use(express.json()); 
app.use(express.static('public')); 

// 1. CONFIGURACIÓN INICIAL (Paso 1)
const SECRET_KEY = 'clave_secreta_unap_2026'; 
const users = []; // Nuestra "base de datos" temporal

// 2. MIDDLEWARE DE VERIFICACIÓN (Paso 4)
function verificarToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(403).json({ error: 'Acceso denegado. Se requiere token.' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const payloadDecodificado = jwt.verify(token, SECRET_KEY);
        req.usuario = payloadDecodificado; 
        next(); 
    } catch (error) {
        res.status(403).json({ error: 'Token inválido o expirado.' });
    }
}

// 3. ENDPOINT DE REGISTRO (Paso 2)
app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    
    const userExists = users.find(u => u.username === username);
    if (userExists) {
        return res.status(409).json({ error: 'El usuario ya existe.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    users.push({ username, password: hashedPassword });
    
    res.status(201).json({ mensaje: 'Usuario registrado con éxito.' });
});

// 4. ENDPOINT DE LOGIN (Paso 3)
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username);
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const payload = { username: user.username, rol: 'usuario' };
    const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });
    
    res.json({ token });
});

// 5. RUTA PROTEGIDA (Paso 5)
app.get('/perfil', verificarToken, (req, res) => {
    res.json({ 
        mensaje: 'Bienvenido a tu área privada', 
        datos_del_token: req.usuario 
    });
});

// Levantar el servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});