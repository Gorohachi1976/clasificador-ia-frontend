/**
 * JavaScript para el Frontend del Clasificador de Imágenes
 * Maneja la interacción del usuario y comunicación con la API
 */

class ImageClassifierApp {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.currentImage = null;
    }

    initializeElements() {
        // Elementos del DOM
        this.dropZone = document.getElementById('dropZone');
        this.fileInput = document.getElementById('fileInput');
        this.selectButton = document.getElementById('selectButton');
        this.previewContainer = document.getElementById('previewContainer');
        this.imagePreview = document.getElementById('imagePreview');
        this.analyzeButton = document.getElementById('analyzeButton');
        this.cancelButton = document.getElementById('cancelButton');
        this.loadingContainer = document.getElementById('loadingContainer');
    }

    bindEvents() {
        // Eventos del botón de selección
        this.selectButton.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Eventos de drag & drop
        this.dropZone.addEventListener('click', () => this.fileInput.click());
        this.dropZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.dropZone.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.dropZone.addEventListener('drop', (e) => this.handleDrop(e));

        // Eventos de los botones
        this.analyzeButton.addEventListener('click', () => this.analyzeImage());
        this.cancelButton.addEventListener('click', () => this.resetInterface());

        // Prevenir comportamiento por defecto en drag & drop
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, this.preventDefaults, false);
        });
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    handleDragOver(e) {
        this.dropZone.classList.add('dragover');
    }

    handleDragLeave(e) {
        this.dropZone.classList.remove('dragover');
    }

    handleDrop(e) {
        this.dropZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const files = e.target.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    processFile(file) {
        // Validar tipo de archivo
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
        if (!validTypes.includes(file.type)) {
            this.showError('Por favor, selecciona una imagen válida (JPG, PNG, GIF)');
            return;
        }

        // Validar tamaño (16MB máximo)
        const maxSize = 16 * 1024 * 1024;
        if (file.size > maxSize) {
            this.showError('La imagen es demasiado grande. Máximo 16MB.');
            return;
        }

        // Mostrar vista previa
        this.currentImage = file;
        const reader = new FileReader();
        
        reader.onload = (e) => {
            this.imagePreview.src = e.target.result;
            this.previewContainer.style.display = 'block';
            this.dropZone.style.display = 'none';
        };
        
        reader.readAsDataURL(file);
    }

    async analyzeImage() {
        if (!this.currentImage) {
            this.showError('Por favor, selecciona una imagen primero.');
            return;
        }

        // Mostrar loading
        this.showLoading(true);

        try {
            const formData = new FormData();
            formData.append('image', this.currentImage);

            // MODIFICACIÓN: Enviar solicitud a la API
            const response = await fetch('/api/predict', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                // MODIFICACIÓN: Manejar redirección según la respuesta del servidor
                if (result.redirect) {
                    // Si el servidor proporciona una URL de redirección específica
                    console.log('✅ Redirigiendo a:', result.redirect);
                    window.location.href = result.redirect;
                } else {
                    // MODIFICACIÓN: Redirigir a la página de resultados por defecto
                    // Ya no usamos sessionStorage porque los datos están en la sesión del servidor
                    console.log('✅ Predicción exitosa, redirigiendo a resultados');
                    window.location.href = '/results';
                }
            } else {
                this.showError(result.error || 'Error al procesar la imagen');
            }

        } catch (error) {
            console.error('Error:', error);
            this.showError('Error de conexión con el servidor');
        } finally {
            this.showLoading(false);
        }
    }

    // MODIFICACIÓN: Esta función ya no es necesaria porque los datos se manejan en el servidor
    // Se mantiene por compatibilidad pero no se usa en el flujo principal
    redirectToResults(result) {
        console.log('ℹ️  Función redirectToResults llamada, pero los datos se manejan en el servidor');
        
        // NOTA: Ya no almacenamos en sessionStorage porque Flask maneja la sesión
        // sessionStorage.setItem('lastPrediction', JSON.stringify(result));
        
        // Redirigir directamente a la página de resultados
        window.location.href = '/results';
    }

    showLoading(show) {
        if (show) {
            this.loadingContainer.style.display = 'block';
            this.analyzeButton.disabled = true;
        } else {
            this.loadingContainer.style.display = 'none';
            this.analyzeButton.disabled = false;
        }
    }

    resetInterface() {
        this.currentImage = null;
        this.fileInput.value = '';
        this.previewContainer.style.display = 'none';
        this.dropZone.style.display = 'block';
        this.loadingContainer.style.display = 'none';
    }

    showError(message) {
        // Crear alerta de error temporal
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-danger alert-dismissible fade show position-fixed';
        alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 1050; min-width: 300px;';
        alertDiv.innerHTML = `
            <strong>Error:</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(alertDiv);
        
        // Auto-eliminar después de 5 segundos
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.parentNode.removeChild(alertDiv);
            }
        }, 5000);
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new ImageClassifierApp();
});

// Utilidades globales
function formatPercentage(value) {
    return (value * 100).toFixed(1) + '%';
}

function getClassIcon(className) {
    const icons = {
        'gatos': 'fas fa-cat',
        'pajaros': 'fas fa-dove', 
        'perros': 'fas fa-dog'
    };
    return icons[className] || 'fas fa-question';
}

function getClassColor(className) {
    const colors = {
        'gatos': 'warning',
        'pajaros': 'info',
        'perros': 'success'
    };
    return colors[className] || 'secondary';
}