// Elementos de la interfaz de usuario
const loginForm = document.querySelector('#login-form');
const signupForm = document.querySelector('#signup-form');
const logoutButton = document.querySelector('#logout-button');
const userEmail = document.querySelector('#user-email');
const authLinks = document.querySelector('#auth-links');
const userDashboardLink = document.querySelector('#user-dashboard-link');

// ========== NUEVAS FUNCIONES PARA PERFILES ==========

// Función para obtener perfil del usuario
async function getUserProfile(userId) {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
        
        if (error) {
            console.error('Error obteniendo perfil:', error);
            return null;
        }
        return data;
    } catch (error) {
        console.error('Error obteniendo perfil:', error);
        return null;
    }
}

// Función para actualizar perfil
async function updateUserProfile(userId, profileData) {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .update(profileData)
            .eq('id', userId)
            .select()
            .single();
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error actualizando perfil:', error);
        throw error;
    }
}

// Función para crear perfil si no existe
async function createUserProfile(userId, profileData) {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .insert({
                id: userId,
                ...profileData
            })
            .select()
            .single();
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error creando perfil:', error);
        throw error;
    }
}

// Función actualizada para mostrar información del usuario
const updateUI = async (user) => {
    if (user) {
        // Usuario autenticado - obtener perfil
        const profile = await getUserProfile(user.id);
        const displayName = profile?.full_name || user.email;
        
        if (userEmail) {
            userEmail.textContent = displayName;
        }
        if (authLinks) {
            authLinks.classList.add('hidden');
        }
        if (userDashboardLink) {
            userDashboardLink.classList.remove('hidden');
        }
        
        // Actualizar navegación dinámica si existe
        const loginLink = document.getElementById('login-link');
        const signupLink = document.getElementById('signup-link');
        const userInfo = document.getElementById('user-info');
        const dashboardLink = document.getElementById('dashboard-link');
        const logoutBtn = document.getElementById('logout-btn');
        
        if (loginLink) loginLink.style.display = 'none';
        if (signupLink) signupLink.style.display = 'none';
        if (userInfo) {
            userInfo.style.display = 'block';
            userInfo.textContent = displayName;
        }
        if (dashboardLink) dashboardLink.style.display = 'block';
        if (logoutBtn) logoutBtn.style.display = 'block';
        
    } else {
        // Usuario no autenticado
        if (authLinks) {
            authLinks.classList.remove('hidden');
        }
        if (userDashboardLink) {
            userDashboardLink.classList.add('hidden');
        }
        
        // Actualizar navegación dinámica si existe
        const loginLink = document.getElementById('login-link');
        const signupLink = document.getElementById('signup-link');
        const userInfo = document.getElementById('user-info');
        const dashboardLink = document.getElementById('dashboard-link');
        const logoutBtn = document.getElementById('logout-btn');
        
        if (loginLink) loginLink.style.display = 'block';
        if (signupLink) signupLink.style.display = 'block';
        if (userInfo) userInfo.style.display = 'none';
        if (dashboardLink) dashboardLink.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'none';
    }
};

// Manejar el envío del formulario de registro
if (signupForm) {
    signupForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        // Ocultar mensajes previos
        const errorDiv = document.getElementById('error-message');
        const successDiv = document.getElementById('success-message');
        if (errorDiv) errorDiv.classList.add('hidden');
        if (successDiv) successDiv.classList.add('hidden');
        
        const email = signupForm.email.value;
        const password = signupForm.password.value;
        const fullName = signupForm.full_name?.value || '';

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName
                    }
                }
            });

            if (error) {
                if (errorDiv) {
                    errorDiv.textContent = `Error en el registro: ${error.message}`;
                    errorDiv.classList.remove('hidden');
                } else {
                    alert(`Error en el registro: ${error.message}`);
                }
            } else {
                if (successDiv) {
                    successDiv.classList.remove('hidden');
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 2000);
                } else {
                    alert('Registro exitoso. Revisa tu correo para confirmar la cuenta.');
                    window.location.href = 'login.html';
                }
            }
        } catch (err) {
            console.error('Error durante el registro:', err);
            if (errorDiv) {
                errorDiv.textContent = 'Error inesperado durante el registro';
                errorDiv.classList.remove('hidden');
            } else {
                alert('Error inesperado durante el registro');
            }
        }
    });
}

// Manejar el envío del formulario de inicio de sesión
if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        // Ocultar mensajes previos
        const errorDiv = document.getElementById('error-message');
        if (errorDiv) errorDiv.classList.add('hidden');
        
        const email = loginForm.email.value;
        const password = loginForm.password.value;

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                console.error('Error de login:', error);
                if (errorDiv) {
                    // Mensajes de error más específicos
                    let errorMessage = 'Error en el inicio de sesión';
                    if (error.message.includes('Invalid login credentials')) {
                        errorMessage = 'Email o contraseña incorrectos';
                    } else if (error.message.includes('Email not confirmed')) {
                        errorMessage = 'Debes confirmar tu email antes de iniciar sesión';
                    } else {
                        errorMessage = `Error: ${error.message}`;
                    }
                    errorDiv.textContent = errorMessage;
                    errorDiv.classList.remove('hidden');
                } else {
                    alert(`Error en el inicio de sesión: ${error.message}`);
                }
            } else {
                // Login exitoso
                window.location.href = 'dashboard.html';
            }
        } catch (err) {
            console.error('Error inesperado durante el login:', err);
            if (errorDiv) {
                errorDiv.textContent = 'Error inesperado durante el inicio de sesión';
                errorDiv.classList.remove('hidden');
            } else {
                alert('Error inesperado durante el inicio de sesión');
            }
        }
    });
}

// Manejar el cierre de sesión
if (logoutButton) {
    logoutButton.addEventListener('click', async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            alert(`Error al cerrar sesión: ${error.message}`);
        } else {
            window.location.href = 'index.html';
        }
    });
}

// Manejar logout desde navegación
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const { error } = await supabase.auth.signOut();
        if (error) {
            alert(`Error al cerrar sesión: ${error.message}`);
        } else {
            window.location.href = 'index.html';
        }
    });
}

// Proteger rutas y actualizar la interfaz de usuario al cargar la página
document.addEventListener('DOMContentLoaded', async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;
    await updateUI(user);

    const protectedPaths = ['/dashboard.html'];
    const publicPaths = ['/login.html', '/signup.html'];
    const currentPath = window.location.pathname;

    if (protectedPaths.some(path => currentPath.includes('dashboard.html')) && !user) {
        // Redirigir si no está autenticado y la ruta es protegida
        window.location.href = 'login.html';
    } else if (publicPaths.some(path => currentPath.includes(path.replace('/', ''))) && user) {
        // Redirigir si está autenticado y la ruta es pública (login/signup)
        window.location.href = 'dashboard.html';
    }
});

// Escuchar cambios en el estado de autenticación
supabase.auth.onAuthStateChange(async (_event, session) => {
    const user = session?.user;
    await updateUI(user);
});

// Hacer funciones disponibles globalmente para uso en dashboard
window.getUserProfile = getUserProfile;
window.updateUserProfile = updateUserProfile;
window.createUserProfile = createUserProfile;