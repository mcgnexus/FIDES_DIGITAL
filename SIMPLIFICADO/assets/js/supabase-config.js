// Configuración de Supabase - Compatible con navegador
const supabaseUrl = 'https://asrttaynoqinamwhajfo.supabase.co';  // Extrae la URL del ref en la ANON_KEY o del dashboard
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFzcnR0YXlub3FpbmFtd2hhamZvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczMTc2MjIsImV4cCI6MjA3Mjg5MzYyMn0.QRltxYgrt-a0jU7jbggdvmdcEtAx2siZeKBNXRPhMLI';

// Crear cliente Supabase usando el objeto global del CDN
const { createClient } = supabase;
const supabaseClient = createClient(supabaseUrl, supabaseAnonKey);

// Hacer disponible globalmente
window.supabase = supabaseClient;

// Función para guardar mensajes de contacto
async function saveContactMessage(contactData) {
    try {
        console.log('Enviando mensaje de contacto:', contactData);
        
        const { data, error } = await supabase
            .from('contact_messages')
            .insert([
                {
                    name: contactData.name,
                    email: contactData.email,
                    subject: contactData.subject,
                    message: contactData.message
                }
            ]);

        if (error) {
            console.error('Error al guardar mensaje:', error);
            throw error;
        }

        console.log('Mensaje guardado exitosamente:', data);
        return { success: true, data };
        
    } catch (error) {
        console.error('Error en saveContactMessage:', error);
        return { 
            success: false, 
            error: error.message || 'Error al enviar el mensaje' 
        };
    }
}

// Hacer la función disponible globalmente
window.saveContactMessage = saveContactMessage;