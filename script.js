const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const colorPicker = document.getElementById("color");
const widthPicker = document.getElementById("width");
const widthValue = document.getElementById("widthValue");
const clearButton = document.getElementById("clear");
const toolButtons = document.querySelectorAll(".tool");

let selectedTool = "pencil";
let drawing = false;
let startX = 0;
let startY = 0;
let snapshot = null;

ctx.lineCap = "round";
ctx.lineJoin = "round";

// Select drawing tools
toolButtons.forEach(button => {
    button.addEventListener("click", () => {
        toolButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");
        selectedTool = button.dataset.tool;
    });
});

// Change line width
widthPicker.addEventListener("input", () => {
    widthValue.textContent = widthPicker.value;
});

// Get mouse position
function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) *
           (canvas.width / rect.width),

        y: (event.clientY - rect.top) *
           (canvas.height / rect.height)
    };
}

// Start drawing
canvas.addEventListener("pointerdown", event => {
    drawing = true;
    canvas.setPointerCapture(event.pointerId);

    const pos = getPosition(event);

    startX = pos.x;
    startY = pos.y;

    ctx.beginPath();
    ctx.moveTo(startX, startY);

    snapshot = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    );
});

// Draw on canvas
canvas.addEventListener("pointermove", event => {
    if (!drawing) return;

    const pos = getPosition(event);

    ctx.lineWidth = widthPicker.value;
    ctx.strokeStyle = selectedTool === "eraser"
        ? "#ffffff"
        : colorPicker.value;

    if (selectedTool === "pencil" ||
        selectedTool === "eraser") {

        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

    } else {
        ctx.putImageData(snapshot, 0, 0);
        ctx.beginPath();

        if (selectedTool === "line") {
            ctx.moveTo(startX, startY);
            ctx.lineTo(pos.x, pos.y);
        }

        if (selectedTool === "rectangle") {
            ctx.rect(
                startX,
                startY,
                pos.x - startX,
                pos.y - startY
            );
        }

        if (selectedTool === "circle") {
            const radius = Math.sqrt(
                Math.pow(pos.x - startX, 2) +
                Math.pow(pos.y - startY, 2)
            );

            ctx.arc(
                startX, startY, radius, 0, Math.PI * 2
            );
        }

        ctx.stroke();
    }
});

// Stop drawing
function stopDrawing() {
    drawing = false;
    snapshot = null;
    ctx.closePath();
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

// Clear canvas
clearButton.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});