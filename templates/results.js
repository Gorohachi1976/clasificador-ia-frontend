// JavaScript para la página de resultados
document.addEventListener('DOMContentLoaded', function() {
    const resultsContainer = document.getElementById('resultsContainer');
    const predictionData = JSON.parse(sessionStorage.getItem('lastPrediction'));

    if (!predictionData) {
        resultsContainer.innerHTML = `
            <div class="alert alert-warning text-center">
                <h4>No hay datos de resultados</h4>
                <p>Por favor, clasifica una imagen primero.</p>
                <a href="/" class="btn btn-primary">Volver al Inicio</a>
            </div>
        `;
        return;
    }

    displayResults(predictionData);
});

function displayResults(data) {
    const resultsContainer = document.getElementById('resultsContainer');
    const mainClass = data.predicted_class;
    const confidence = data.confidence;
    
    // Ordenar probabilidades de mayor a menor
    const sortedProbabilities = Object.entries(data.all_probabilities)
        .sort(([,a], [,b]) => b - a);

    resultsContainer.innerHTML = `
        <div class="card shadow-custom result-card fade-in">
            <div class="card-body p-4">
                <!-- Resultado Principal -->
                <div class="text-center mb-4">
                    <div class="mb-3">
                        <i class="${getClassIcon(mainClass)} fa-4x text-${getClassColor(mainClass)}"></i>
                    </div>
                    <h2 class="text-${getClassColor(mainClass)}">
                        ¡Es un ${mainClass.toUpperCase()}!
                    </h2>
                    <p class="lead">Confianza: <strong>${formatPercentage(confidence)}</strong></p>
                </div>

                <!-- Barras de Progreso -->
                <div class="mb-4">
                    <h5 class="mb-3">Probabilidades Detalladas:</h5>
                    ${sortedProbabilities.map(([className, prob]) => `
                        <div class="mb-3">
                            <div class="d-flex justify-content-between mb-1">
                                <span>
                                    <i class="${getClassIcon(className)} me-2 text-${getClassColor(className)}"></i>
                                    ${className.charAt(0).toUpperCase() + className.slice(1)}
                                </span>
                                <span class="fw-bold">${formatPercentage(prob)}</span>
                            </div>
                            <div class="progress" style="height: 20px;">
                                <div class="progress-bar progress-bar-${className} progress-bar-custom" 
                                     role="progressbar" 
                                     style="width: ${prob * 100}%"
                                     aria-valuenow="${prob * 100}" 
                                     aria-valuemin="0" 
                                     aria-valuemax="100">
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <!-- Información Adicional -->
                <div class="row text-center">
                    <div class="col-md-4">
                        <div class="card bg-light">
                            <div class="card-body">
                                <i class="fas fa-brain fa-2x text-primary mb-2"></i>
                                <h6>Modelo IA</h6>
                                <p class="small mb-0">MobileNetV2<br>98.3% Precisión</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="card bg-light">
                            <div class="card-body">
                                <i class="fas fa-clock fa-2x text-info mb-2"></i>
                                <h6>Tiempo</h6>
                                <p class="small mb-0">Procesado en<br>menos de 1 segundo</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="card bg-light">
                            <div class="card-body">
                                <i class="fas fa-database fa-2x text-success mb-2"></i>
                                <h6>Dataset</h6>
                                <p class="small mb-0">Entrenado con<br>3,000+ imágenes</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}