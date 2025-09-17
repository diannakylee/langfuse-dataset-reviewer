// Application State
let state = {
    datasets: [],
    currentDataset: null,
    currentItems: [],
    currentItemIndex: 0,
    evaluations: {},
    currentImageIndex: 0,
    currentImages: []
};

// Utility Functions
function extractImagesFromInput(inputString) {
    try {
        const inputData = JSON.parse(inputString);
        if (inputData.image_urls && Array.isArray(inputData.image_urls)) {
            return inputData.image_urls;
        }
    } catch (e) {
        console.log('Could not parse input for images:', e);
    }
    return [];
}

function extractRoomFromInput(inputString) {
    try {
        const inputData = JSON.parse(inputString);
        return inputData.room || '—';
    } catch (e) {
        return '—';
    }
}

// API Functions
async function fetchDatasets() {
    try {
        const response = await fetch('/api/datasets');
        const data = await response.json();
        return data.data || data;
    } catch (error) {
        console.error('Error fetching datasets:', error);
        showToast('Error loading datasets', 'error');
        return [];
    }
}

async function fetchDatasetItems(datasetId) {
    try {
        const response = await fetch(`/api/datasets/${datasetId}/items`);
        const data = await response.json();
        return data.data || data;
    } catch (error) {
        console.error('Error fetching dataset items:', error);
        showToast('Error loading dataset items', 'error');
        return [];
    }
}

async function saveEvaluation(evaluation) {
    try {
        const response = await fetch('/api/evaluations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(evaluation)
        });
        return await response.json();
    } catch (error) {
        console.error('Error saving evaluation:', error);
        showToast('Error saving evaluation', 'error');
        return null;
    }
}

async function checkHealth() {
    try {
        const response = await fetch('/api/health');
        const health = await response.json();
        
        document.getElementById('connection-status').textContent = 'Connected';
        document.getElementById('connection-status').style.background = '#48bb78';
        
        if (health.mockMode) {
            document.getElementById('mock-indicator').classList.remove('hidden');
        }
        
        return health;
    } catch (error) {
        document.getElementById('connection-status').textContent = 'Disconnected';
        document.getElementById('connection-status').style.background = '#f56565';
        showToast('Connection error', 'error');
        return null;
    }
}

// UI Functions
function showView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.add('hidden');
    });
    document.getElementById(viewId).classList.remove('hidden');
}

function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toastContainer.removeChild(toast), 300);
    }, 3000);
}

function renderDatasets() {
    const container = document.getElementById('datasets-container');
    
    if (!state.datasets || state.datasets.length === 0) {
        container.innerHTML = '<div class="loading">No datasets available</div>';
        return;
    }
    
    container.innerHTML = state.datasets.map(dataset => `
        <div class="dataset-card" onclick="selectDataset('${dataset.id}')">
            <h3>${dataset.name}</h3>
            <p>${dataset.description}</p>
            <div class="dataset-meta">
                <span>${dataset.itemCount} items</span>
                <span>${new Date(dataset.createdAt).toLocaleDateString()}</span>
            </div>
        </div>
    `).join('');
}

// Image Viewer Functions
function renderImageViewer(images) {
    state.currentImages = images;
    state.currentImageIndex = 0;

    const mainImage = document.getElementById('main-image');
    const noImagePlaceholder = document.querySelector('.no-image-placeholder');
    const imageNav = document.getElementById('image-nav');
    const thumbnails = document.getElementById('image-thumbnails');

    if (!images || images.length === 0) {
        mainImage.classList.add('hidden');
        noImagePlaceholder.style.display = 'flex';
        imageNav.classList.add('hidden');
        thumbnails.classList.add('hidden');
        return;
    }

    // Show first image
    mainImage.src = images[0].url;
    mainImage.classList.remove('hidden');
    noImagePlaceholder.style.display = 'none';

    // Setup navigation for multiple images
    if (images.length > 1) {
        imageNav.classList.remove('hidden');
        thumbnails.classList.remove('hidden');
        
        // Create indicators
        const indicators = document.getElementById('image-indicators');
        indicators.innerHTML = images.map((_, index) => 
            `<div class="image-indicator ${index === 0 ? 'active' : ''}" onclick="showImageAtIndex(${index})"></div>`
        ).join('');

        // Create thumbnails
        thumbnails.innerHTML = images.map((img, index) => 
            `<div class="thumbnail ${index === 0 ? 'active' : ''}" onclick="showImageAtIndex(${index})">
                <img src="${img.url}" alt="Thumbnail ${index + 1}">
            </div>`
        ).join('');

        updateImageNavigation();
    } else {
        imageNav.classList.add('hidden');
        thumbnails.classList.add('hidden');
    }
}

function showImageAtIndex(index) {
    if (index < 0 || index >= state.currentImages.length) return;
    
    state.currentImageIndex = index;
    const mainImage = document.getElementById('main-image');
    mainImage.src = state.currentImages[index].url;

    // Update indicators
    document.querySelectorAll('.image-indicator').forEach((indicator, i) => {
        indicator.classList.toggle('active', i === index);
    });

    // Update thumbnails
    document.querySelectorAll('.thumbnail').forEach((thumbnail, i) => {
        thumbnail.classList.toggle('active', i === index);
    });

    updateImageNavigation();
}

function updateImageNavigation() {
    const prevBtn = document.getElementById('prev-image');
    const nextBtn = document.getElementById('next-image');
    
    prevBtn.disabled = state.currentImageIndex === 0;
    nextBtn.disabled = state.currentImageIndex === state.currentImages.length - 1;
}

function navigateImage(direction) {
    const newIndex = state.currentImageIndex + direction;
    if (newIndex >= 0 && newIndex < state.currentImages.length) {
        showImageAtIndex(newIndex);
    }
}

// Comparison Table Functions
function renderComparisonTable(aiOutput, expectedOutput) {
    const tableBody = document.getElementById('comparison-table-body');
    
    try {
        const aiData = JSON.parse(aiOutput);
        const expectedData = JSON.parse(expectedOutput);
        
        // Get all unique keys from both objects
        const allKeys = new Set([...Object.keys(aiData), ...Object.keys(expectedData)]);
        
        tableBody.innerHTML = Array.from(allKeys).map(key => {
            const aiValue = aiData[key];
            const expectedValue = expectedData[key];
            
            // Handle confidence reason specially
            if (key === '_confidence_reason') {
                const preview = aiValue ? aiValue.substring(0, 50) + '...' : '—';
                return `
                    <tr>
                        <td class="field-name">${key}</td>
                        <td class="field-value confidence-reason" onclick="toggleConfidenceReason(this)">
                            <span class="confidence-preview">Click to expand reason...</span>
                            <div class="confidence-full">${aiValue || '—'}</div>
                        </td>
                        <td class="field-value ${expectedValue === null || expectedValue === undefined ? 'null-value' : ''}">
                            ${expectedValue === null ? 'null' : expectedValue === undefined ? '—' : expectedValue}
                        </td>
                    </tr>
                `;
            }
            
            return `
                <tr>
                    <td class="field-name">${key}</td>
                    <td class="field-value ${aiValue === null || aiValue === undefined ? 'null-value' : ''}">
                        ${aiValue === null ? 'null' : aiValue === undefined ? '—' : aiValue}
                    </td>
                    <td class="field-value ${expectedValue === null || expectedValue === undefined ? 'null-value' : ''}">
                        ${expectedValue === null ? 'null' : expectedValue === undefined ? '—' : expectedValue}
                    </td>
                </tr>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Error parsing output data:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="3" style="text-align: center; color: #f56565;">Error parsing output data</td>
            </tr>
        `;
    }
}

// Toggle confidence reason visibility
function toggleConfidenceReason(element) {
    element.classList.toggle('expanded');

        tableBody.innerHTML = `
            <tr>
                <td colspan="3" style="text-align: center; color: #f56565;">Error parsing output data</td>
            </tr>
        `;
    }


function renderCurrentItem() {
    if (!state.currentItems || state.currentItemIndex >= state.currentItems.length) {
        return;
    }
    
    const item = state.currentItems[state.currentItemIndex];
    
    // Update progress
    const currentNum = state.currentItemIndex + 1;
    const total = state.currentItems.length;
    const evaluatedCount = Object.keys(state.evaluations).length;
    
    document.getElementById('current-item-number').textContent = currentNum;
    document.getElementById('total-items').textContent = total;
    
    const progress = (currentNum / total) * 100;
    document.getElementById('progress-fill').style.width = `${progress}%`;
    
    // Extract and render images
    const images = extractImagesFromInput(item.input);
    renderImageViewer(images);
    
    // Extract and display room
    const room = extractRoomFromInput(item.input);
    document.getElementById('room-value').textContent = room;
    
    // Render comparison table
    renderComparisonTable(item.output, item.expectedOutput);
    
    // Clear previous evaluation and focus on comment field
    const commentField = document.getElementById('evaluation-comment');
    commentField.value = '';
    commentField.focus();
    
    // Update previous button state
    const prevButton = document.getElementById('prev-item');
    prevButton.disabled = state.currentItemIndex === 0;
}

// Event Handlers
async function selectDataset(datasetId) {
    const dataset = state.datasets.find(d => d.id === datasetId);
    if (!dataset) return;
    
    state.currentDataset = dataset;
    state.currentItemIndex = 0;
    state.evaluations = {}; // Reset evaluations for new dataset
    
    document.getElementById('current-dataset-name').textContent = dataset.name;
    
    showToast('Loading dataset items...');
    
    try {
        state.currentItems = await fetchDatasetItems(datasetId);
        
        if (state.currentItems.length === 0) {
            showToast('No items found in this dataset', 'warning');
            return;
        }
        
        showView('dataset-review');
        renderCurrentItem();
        showToast(`Loaded ${state.currentItems.length} items`);
    } catch (error) {
        showToast('Error loading dataset items', 'error');
    }
}

async function submitEvaluation() {
    const comment = document.getElementById('evaluation-comment').value.trim();
    
    if (!comment) {
        showToast('Please provide a comment before submitting', 'warning');
        document.getElementById('evaluation-comment').focus();
        return;
    }
    
    const currentItem = state.currentItems[state.currentItemIndex];
    const evaluation = {
        itemId: currentItem.id,
        datasetId: state.currentDataset.id,
        comment: comment,
        timestamp: new Date().toISOString(),
        evaluator: 'manual-review'
    };
    
    // Save locally
    state.evaluations[currentItem.id] = evaluation;
    
    // Save to server
    await saveEvaluation(evaluation);
    
    // Move to next item
    navigateToNextItem();
    showToast('Evaluation saved!');
}

function navigateToNextItem() {
    if (state.currentItemIndex < state.currentItems.length - 1) {
        state.currentItemIndex++;
        renderCurrentItem();
    } else {
        showToast('All items reviewed!');
    }
}

function navigateToPreviousItem() {
    if (state.currentItemIndex > 0) {
        state.currentItemIndex--;
        renderCurrentItem();
    }
}

function exportResults() {
    const evaluations = Object.values(state.evaluations);
    if (evaluations.length === 0) {
        showToast('No evaluations to export', 'warning');
        return;
    }
    
    // Create CSV content
    const headers = ['Item ID', 'Dataset ID', 'Timestamp', 'Comment', 'Evaluator'];
    const rows = evaluations.map(eval => [
        eval.itemId,
        eval.datasetId,
        eval.timestamp,
        eval.comment.replace(/"/g, '""'),
        eval.evaluator
    ]);
    
    const csvContent = [headers, ...rows].map(row => 
        row.map(cell => `"${cell}"`).join(',')
    ).join('\n');
    
    // Download file
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `langfuse-evaluations-${state.currentDataset.name}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Results exported successfully!');
}

// Keyboard Navigation - Option 1: Global Arrow Keys + Tab to Save
function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        // Only handle shortcuts in review view
        if (!document.getElementById('dataset-review').classList.contains('hidden')) {
            
            switch(e.key) {
                case 'ArrowRight':
                    e.preventDefault();
                    // Auto-save if there's content before navigating
                    autoSaveAndNavigate('next');
                    break;
                    
                case 'ArrowLeft':
                    e.preventDefault();
                    // Auto-save if there's content before navigating
                    autoSaveAndNavigate('prev');
                    break;
                    
                case 'Tab':
                    e.preventDefault();
                    submitEvaluation();
                    break;
                    
                case 'Escape':
                    e.preventDefault();
                    showView('dataset-selection');
                    break;
            }
        }
    });
}

// Auto-save function for seamless navigation
async function autoSaveAndNavigate(direction) {
    const comment = document.getElementById('evaluation-comment').value.trim();
    
    // If there's content, save it automatically
    if (comment) {
        const currentItem = state.currentItems[state.currentItemIndex];
        const evaluation = {
            itemId: currentItem.id,
            datasetId: state.currentDataset.id,
            comment: comment,
            timestamp: new Date().toISOString(),
            evaluator: 'manual-review'
        };
        
        // Save locally and to server
        state.evaluations[currentItem.id] = evaluation;
        await saveEvaluation(evaluation);
        showToast('Auto-saved!', 'success');
    }
    
    // Navigate
    if (direction === 'next') {
        navigateToNextItem();
    } else if (direction === 'prev') {
        navigateToPreviousItem();
    }
}

// Global functions for onclick handlers
window.selectDataset = selectDataset;
window.showImageAtIndex = showImageAtIndex;
window.toggleConfidenceReason = toggleConfidenceReason;

// Initialize Application
async function initializeApp() {
    // Check connection
    await checkHealth();
    
    // Load datasets
    state.datasets = await fetchDatasets();
    renderDatasets();
    
    // Set up event listeners
    document.getElementById('back-to-datasets').addEventListener('click', () => {
        showView('dataset-selection');
    });
    
    document.getElementById('export-results').addEventListener('click', exportResults);
    
    document.getElementById('evaluation-form').addEventListener('submit', (e) => {
        e.preventDefault();
        submitEvaluation();
    });
    
    document.getElementById('prev-item').addEventListener('click', navigateToPreviousItem);
    
    // Image navigation event listeners
    document.getElementById('prev-image').addEventListener('click', () => navigateImage(-1));
    document.getElementById('next-image').addEventListener('click', () => navigateImage(1));
    
    // Setup keyboard navigation
    setupKeyboardNavigation();
    
    // Initialize view
    showView('dataset-selection');
    
    showToast('Langfuse Dataset Reviewer loaded!');
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);