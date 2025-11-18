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



const $clearButton = $('#clear-button');
$clearButton.addEventListener('click', clearCanvas);

function clearCanvas() {
    // Borra el rectángulo desde 0,0 hasta el ancho y alto total del Canvas [34]
    context.clearRect(0, 0, $canvas.width, $canvas.height);
}

// Recuperación de botones de herramienta
const $drawButton = $('#draw-button');
const $rectangleButton = $('#rectangle-button');
// ... (otros botones)

$drawButton.addEventListener('click', () => setMode(modes.draw, $drawButton));
$rectangleButton.addEventListener('click', () => setMode(modes.rectangle, $rectangleButton));

function setMode(newMode, buttonToActivate) {
    previousMode = mode; // Guarda el modo anterior [17]
    mode = newMode; // Actualiza el estado del modo [35]

    // 1. Limpiar el botón activo actual (para asegurar que solo uno tiene la clase 'active') [35]
    const $activeButton = $('.active');
    if ($activeButton) {
        $activeButton.classList.remove('active');
    }

    // 2. Activar el nuevo botón
    if (buttonToActivate) {
        buttonToActivate.classList.add('active'); // Aplicar el estilo de hundido [36]
    }

    // 3. Configurar el contexto/cursor según el modo [37]
    if (mode === modes.draw || mode === modes.rectangle) {
        // Restaurar estado de dibujo por defecto [38]
        context.globalCompositeOperation = 'source-over';
        context.strokeStyle = $colorPicker.value;
        context.lineWidth = 2;
        $canvas.style.cursor = 'crosshair'; // Cursor para dibujar [39]
        return;
    }

    if (mode === modes.erase) {
        // Usar composite operation para eliminar el contenido [38]
        context.globalCompositeOperation = 'destination-out';
        context.lineWidth = 20;
        $canvas.style.cursor = 'url(cursorese_iris.png), auto'; // Cursor personalizado (ejemplo) [40]
        return;
    }

    // ... (otros modos)
}


function draw(event) {
    if (!isDrawing) return;

    // ... (Modo draw)

    if (mode === modes.rectangle) {
        const { offset_x, offset_y } = event;

        // 1. Calcular ancho y alto
        let width = offset_x - startX;
        let height = offset_y - startY;

        // 2. Lógica para el Cuadrado Perfecto (si Shift está pulsado) [42]
        if (isShiftPressed) {
            const sideLength = Math.min(Math.abs(width), Math.abs(height)); // Obtener el lado mínimo [42]

            // Asignar el sideLength manteniendo el signo para la dirección [43]
            width = width > 0 ? sideLength : -sideLength;
            height = height > 0 ? sideLength : -sideLength;
        }

        // 3. Restaurar el snapshot (para evitar que se dibujen múltiples rectángulos a la vez) [44, 45]
        context.putImageData(image_data, 0, 0);

        // 4. Dibujar el rectángulo [46]
        context.beginPath();
        context.rect(startX, startY, width, height); // Posición inicial (X, Y), ancho, alto [46]
        context.stroke();

        return;
    }
}

function draw(event) {
    if (!isDrawing) return;

    if (mode === modes.draw || mode === modes.erase) {
        // Esta lógica se aplica tanto al modo draw como al modo erase, 
        // ya que el borrado es "pintar" con la operación 'destination-out' [48].

        context.beginPath();
        context.moveTo(lastX, lastY);

        const { offset_x, offset_y } = event;
        context.lineTo(offset_x, offset_y);
        context.stroke();

        [lastX, lastY] = [offset_x, offset_y];

        return;
    }

    const $pickerButton = $('#picker-button');
    $pickerButton.addEventListener('click', () => setMode(modes.picker, $pickerButton));

    // Comprobación de soporte y manejo de botón (ej. deshabilitar si no hay soporte) [50, 51]
    if (typeof window.EyeDropper !== 'undefined') {
        // Si hay soporte, quitar el estado de disable
        $pickerButton.removeAttribute('disabled');
        $pickerButton.style.opacity = 1;
        $pickerButton.style.pointerEvents = 'auto';
    } else {
        // Si no hay soporte (ej. Firefox), deshabilitar [49]
        $pickerButton.setAttribute('disabled', true);
        $pickerButton.style.opacity = 0.5;
        $pickerButton.style.pointerEvents = 'none';
    }

    function setMode(newMode, buttonToActivate) {
        // ... (Lógica de limpieza y activación de botón)

        if (mode === modes.picker) {
            $canvas.style.cursor = 'cell'; // Cursor de ejemplo para picker [37]

            // Ejecutar el EyeDropper [52]
            showEyeDropper();
            return;
        }
        // ...
    }

    async function showEyeDropper() {
        try {
            const eyeDropper = new EyeDropper();
            // Esperar a que el usuario elija un color [52]
            const { sRGBHex: color } = await eyeDropper.open();

            // 1. Aplicar el nuevo color al contexto de dibujo
            context.strokeStyle = color;

            // 2. Sincronizar el input de color con el color elegido [17]
            $colorPicker.value = color;

            // 3. Volver al modo anterior automáticamente [53]
            setMode(previousMode, $(`#${previousMode}-button`));

        } catch (error) {
            // Manejo de error o si el usuario cancela [52]
            console.error("Eyedropper cancelled or failed.");
            setMode(previousMode, $(`#${previousMode}-button`));
        }
    }
}


