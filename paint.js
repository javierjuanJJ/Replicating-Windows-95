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