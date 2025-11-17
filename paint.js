const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector); // Para recuperar una lista de elementos [7]


// Recuperación de elementos del DOM [15]
const $canvas = $('#canvas');
const $colorPicker = $('#color-picker');

// Obtener el contexto 2D para dibujar [13]
const context = $canvas.getContext('2d');

// Estado de dibujo [13]
let isDrawing = false;
let lastX = 0; // Última coordenada X conocida [13]
let lastY = 0; // Última coordenada Y conocida
let startX = null; // Coordenada X donde inició el trazo [14]
let startY = null; // Coordenada Y donde inició el trazo
let image_data = null; // Para guardar el snapshot del Canvas [16]
let previousMode = null; // Para guardar el modo anterior [17]

// Constantes de modos de herramientas [18]
const modes = {
    draw: 'draw',
    erase: 'erase',
    rectangle: 'rectangle',
    ellipse: 'ellipse',
    picker: 'picker',
};
let mode = modes.draw; // Modo por defecto [13]
let isShiftPressed = false; // Estado de la tecla Shift [19]
// JavaScript (Listeners del Canvas y Teclado):
// Eventos del ratón para dibujar [14, 20]
$canvas.addEventListener('mousedown', startDrawing);
$canvas.addEventListener('mousemove', draw);
$canvas.addEventListener('mouseup', stopDrawing);
$canvas.addEventListener('mouseleave', stopDrawing);

// Eventos del teclado [19]
document.addEventListener('keydown', handleKeydown);
document.addEventListener('keyup', handleKeyup);


function startDrawing(event) {
    isDrawing = true; // Empieza a dibujar [20]

    // Recuperar coordenadas (Offset X/Y da la posición dentro del elemento) [22, 23]
    const { offsetX, offsetY } = event;

    // Guardar coordenadas iniciales y últimas conocidas [23]
    [startX, startY] = [offset_x, offset_y];
    [lastX, lastY] = [offset_x, offset_y];

    // Tomar snapshot del Canvas (necesario para herramientas como rectángulo) [16]
    image_data = context.getImageData(0, 0, $canvas.width, $canvas.height);
}

function stopDrawing() {
    isDrawing = false; // Detiene el dibujo [24]
}

function draw(event) {
    if (!isDrawing) return; // Solo dibuja si se está haciendo clic [25]

    // Comprobación de modos [26]
    if (mode === modes.draw) {
        // Modo Pincel/Línea
        context.beginPath(); // Comenzar un nuevo trazado [21]
        context.moveTo(lastX, lastY); // Mover el trazado a la última posición conocida [21]

        const { offset_x, offset_y } = event;
        context.lineTo(offset_x, offset_y); // Dibujar línea hasta la nueva coordenada [21]
        context.stroke(); // Ejecutar el dibujo de la línea [27]

        // Actualizar las últimas coordenadas para que el trazo siga el ratón [27]
        [lastX, lastY] = [offset_x, offset_y];

        // Ajustar el estilo (ej: grosor) [24]
        context.lineWidth = 1;

        return;
    }

    // ... (Otros modos como rectángulo/borrador)
}

function handleKeydown(event) {
    if (event.key === 'Shift') {
        isShiftPressed = true;
    }
}

function handleKeyup(event) {
    if (event.key === 'Shift') {
        isShiftPressed = false;
    }
}


$colorPicker.addEventListener('change', handle_change_color); // Escucha cuando el color cambia [28]

function handle_change_color(event) {
    // El valor del color se obtiene directamente del input [29]
    const newColor = $colorPicker.value; 
    context.strokeStyle = newColor; // Aplicar el color al estilo de trazo [29]
}

