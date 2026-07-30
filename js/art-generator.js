// ==============================================================
// AI-GENERATED ART ENGINE
// All in One AI by Lord_Jack
// Procedural generative art using HTML5 Canvas
// No external APIs required — runs 100% client-side
// ==============================================================

// ===== SEEDED RANDOM (for reproducible generative art) =====
function seededRandom(seed) {
    let s = seed;
    return function() {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}

function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

// ===== COLOR PALETTES =====
const ART_PALETTES = [
    { name: 'Neon Nights', colors: ['#00f0ff', '#ff00ff', '#7000ff', '#00ff88', '#ff6600'] },
    { name: 'Cyberpunk', colors: ['#ff0040', '#00e5ff', '#ffdd00', '#00ff41', '#9d00ff'] },
    { name: 'Ocean Deep', colors: ['#0077b6', '#00b4d8', '#90e0ef', '#023e8a', '#48cae4'] },
    { name: 'Sunset Vibes', colors: ['#ff6b35', '#f7c59f', '#efefd0', '#004e89', '#1a659e'] },
    { name: 'Forest Magic', colors: ['#2d6a4f', '#40916c', '#52b788', '#95d5b2', '#d8f3dc'] },
    { name: 'Galaxy', colors: ['#240046', '#3c096c', '#5a189a', '#7b2cbf', '#9d4edd'] },
    { name: 'Fire & Ice', colors: ['#ff0000', '#ff6b00', '#ffdd00', '#00bfff', '#0080ff'] },
    { name: 'Pastel Dream', colors: ['#f72585', '#b5179e', '#7209b7', '#560bad', '#480ca8'] },
    { name: 'Aurora', colors: ['#00ff87', '#60efff', '#0066ff', '#a020f0', '#ff0099'] },
    { name: 'Matrix', colors: ['#00ff41', '#003b00', '#008f11', '#00ff00', '#005500'] }
];

// ===== GENERATION ALGORITHMS =====

/**
 * Generate abstract flow field art
 */
function generateFlowField(canvas, paletteIndex, seed) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const palette = ART_PALETTES[paletteIndex % ART_PALETTES.length].colors;
    const rand = seededRandom(seed || Date.now());

    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, w, h);

    const scale = 30 + rand() * 50;
    const cols = Math.ceil(w / scale) + 1;
    const rows = Math.ceil(h / scale) + 1;
    const zOff = rand() * 1000;

    for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
            const angle = Math.sin(x * 0.3 + zOff) * Math.cos(y * 0.3 + zOff) * Math.PI * 2;
            const len = scale * 0.5;
            const cx = x * scale;
            const cy = y * scale;
            const ex = cx + Math.cos(angle) * len;
            const ey = cy + Math.sin(angle) * len;

            const colorIndex = Math.floor(rand() * palette.length);
            ctx.strokeStyle = palette[colorIndex];
            ctx.globalAlpha = 0.15 + rand() * 0.35;
            ctx.lineWidth = 1.5 + rand() * 3;

            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(ex, ey);
            ctx.stroke();
        }
    }

    // Add glowing orbs
    const numOrbs = 5 + Math.floor(rand() * 10);
    for (let i = 0; i < numOrbs; i++) {
        const ox = rand() * w;
        const oy = rand() * h;
        const radius = 20 + rand() * 100;
        const colorIndex = Math.floor(rand() * palette.length);
        const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius);
        grad.addColorStop(0, palette[colorIndex] + '80');
        grad.addColorStop(0.5, palette[colorIndex] + '30');
        grad.addColorStop(1, palette[colorIndex] + '00');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ox, oy, radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

/**
 * Generate fractal tree / neural network style art
 */
function generateNeuralTree(canvas, paletteIndex, seed) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const palette = ART_PALETTES[paletteIndex % ART_PALETTES.length].colors;
    const rand = seededRandom(seed || Date.now());

    ctx.fillStyle = '#0a0e17';
    ctx.fillRect(0, 0, w, h);

    function drawBranch(x, y, length, angle, depth, maxDepth) {
        if (depth > maxDepth) return;

        const endX = x + Math.cos(angle) * length;
        const endY = y + Math.sin(angle) * length;

        const colorIndex = Math.floor(rand() * palette.length);
        const alpha = 0.3 + 0.7 * (1 - depth / maxDepth);
        ctx.strokeStyle = palette[colorIndex];
        ctx.globalAlpha = alpha;
        ctx.lineWidth = Math.max(1, 6 - depth * 0.5);
        ctx.shadowBlur = 10 + depth * 3;
        ctx.shadowColor = palette[colorIndex] + '60';

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.shadowBlur = 0;

        const branchAngle1 = angle + 0.3 + rand() * 0.8;
        const branchAngle2 = angle - 0.3 - rand() * 0.8;
        const newLength = length * (0.6 + rand() * 0.2);

        drawBranch(endX, endY, newLength, branchAngle1, depth + 1, maxDepth);
        drawBranch(endX, endY, newLength, branchAngle2, depth + 1, maxDepth);

        // Add occasional neural nodes
        if (rand() > 0.7) {
            ctx.fillStyle = palette[(colorIndex + 1) % palette.length];
            ctx.globalAlpha = 0.8;
            ctx.shadowBlur = 20;
            ctx.shadowColor = palette[colorIndex] + '80';
            ctx.beginPath();
            ctx.arc(endX, endY, 2 + rand() * 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    const maxDepth = 6 + Math.floor(rand() * 4);
    const initialAngle = -Math.PI / 2 + (rand() - 0.5) * 0.5;
    drawBranch(w / 2, h * 0.9, h * 0.2, initialAngle, 0, maxDepth);
}

/**
 * Generate geometric pattern art
 */
function generateGeometric(canvas, paletteIndex, seed) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const palette = ART_PALETTES[paletteIndex % ART_PALETTES.length].colors;
    const rand = seededRandom(seed || Date.now());

    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, w, h);

    const shapes = 20 + Math.floor(rand() * 40);
    for (let i = 0; i < shapes; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const size = 20 + rand() * 100;
        const rotation = rand() * Math.PI * 2;
        const colorIndex = Math.floor(rand() * palette.length);
        const alpha = 0.1 + rand() * 0.4;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = palette[colorIndex];
        ctx.strokeStyle = palette[(colorIndex + 1) % palette.length];
        ctx.lineWidth = 2;

        const shapeType = Math.floor(rand() * 3);
        if (shapeType === 0) {
            // Triangle
            ctx.beginPath();
            ctx.moveTo(0, -size);
            ctx.lineTo(-size * 0.866, size * 0.5);
            ctx.lineTo(size * 0.866, size * 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else if (shapeType === 1) {
            // Rectangle
            ctx.fillRect(-size / 2, -size / 2, size, size);
            ctx.strokeRect(-size / 2, -size / 2, size, size);
        } else {
            // Circle
            ctx.beginPath();
            ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    }
}

/**
 * Generate wave/particle field art
 */
function generateWaveField(canvas, paletteIndex, seed) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const palette = ART_PALETTES[paletteIndex % ART_PALETTES.length].colors;
    const rand = seededRandom(seed || Date.now());

    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, w, h);

    const numWaves = 3 + Math.floor(rand() * 5);
    for (let wv = 0; wv < numWaves; wv++) {
        const colorIndex = Math.floor(rand() * palette.length);
        const amplitude = 20 + rand() * 60;
        const frequency = 0.005 + rand() * 0.02;
        const speed = 0.001 + rand() * 0.003;
        const yOffset = (h / (numWaves + 1)) * (wv + 1);
        const phase = rand() * Math.PI * 2;

        ctx.strokeStyle = palette[colorIndex];
        ctx.globalAlpha = 0.3 + rand() * 0.5;
        ctx.lineWidth = 1.5 + rand() * 2;
        ctx.shadowBlur = 15;
        ctx.shadowColor = palette[colorIndex] + '40';

        ctx.beginPath();
        for (let x = 0; x <= w; x += 3) {
            const y = yOffset + Math.sin(x * frequency + phase) * amplitude
                + Math.sin(x * frequency * 2.5 + phase * 1.3) * amplitude * 0.3;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    // Add particle dots along waves
    for (let i = 0; i < 80; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const radius = 1 + rand() * 3;
        const colorIndex = Math.floor(rand() * palette.length);
        ctx.fillStyle = palette[colorIndex];
        ctx.globalAlpha = 0.3 + rand() * 0.7;
        ctx.shadowBlur = 10;
        ctx.shadowColor = palette[colorIndex] + '80';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

/**
 * Generate cellular automata / pixel art
 */
function generateCellular(canvas, paletteIndex, seed) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const palette = ART_PALETTES[paletteIndex % ART_PALETTES.length].colors;
    const rand = seededRandom(seed || Date.now());

    const cellSize = 4 + Math.floor(rand() * 8);
    const cols = Math.floor(w / cellSize);
    const rows = Math.floor(h / cellSize);

    // Initialize grid
    let grid = [];
    for (let x = 0; x < cols; x++) {
        grid[x] = [];
        for (let y = 0; y < rows; y++) {
            grid[x][y] = rand() > 0.6 ? 1 : 0;
        }
    }

    // Run cellular automata iterations
    const iterations = 3 + Math.floor(rand() * 5);
    for (let iter = 0; iter < iterations; iter++) {
        let newGrid = [];
        for (let x = 0; x < cols; x++) {
            newGrid[x] = [];
            for (let y = 0; y < rows; y++) {
                // Count neighbors
                let neighbors = 0;
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) {
                        if (dx === 0 && dy === 0) continue;
                        const nx = x + dx;
                        const ny = y + dy;
                        if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
                            neighbors += grid[nx][ny];
                        }
                    }
                }
                // Conway-like rules
                if (grid[x][y] === 1) {
                    newGrid[x][y] = (neighbors >= 2 && neighbors <= 3) ? 1 : 0;
                } else {
                    newGrid[x][y] = neighbors === 3 ? 1 : 0;
                }
            }
        }
        grid = newGrid;
    }

    // Render
    for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
            if (grid[x][y]) {
                const colorIndex = Math.floor(rand() * palette.length);
                ctx.fillStyle = palette[colorIndex];
                ctx.globalAlpha = 0.6 + rand() * 0.4;
                ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            } else {
                ctx.fillStyle = '#0a0e17';
                ctx.globalAlpha = 0.5;
                ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            }
        }
    }
}

// ===== MAIN GENERATOR FUNCTIONS =====

const GENERATORS = {
    'flow': generateFlowField,
    'neural': generateNeuralTree,
    'geometric': generateGeometric,
    'wave': generateWaveField,
    'cellular': generateCellular
};

const GENERATOR_NAMES = Object.keys(GENERATORS);

/**
 * Generate a random art piece on a canvas element
 * @param {HTMLCanvasElement} canvas - The canvas to draw on
 * @param {string} [style] - Optional specific style ('flow', 'neural', 'geometric', 'wave', 'cellular')
 * @param {number} [paletteIndex] - Optional palette index
 * @param {number} [seed] - Optional seed for reproducibility
 */
function generateArt(canvas, style, paletteIndex, seed) {
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    if (!style || !GENERATORS[style]) {
        style = GENERATOR_NAMES[Math.floor(Math.random() * GENERATOR_NAMES.length)];
    }
    if (paletteIndex === undefined) {
        paletteIndex = Math.floor(Math.random() * ART_PALETTES.length);
    }
    if (seed === undefined) {
        seed = Date.now() + Math.random() * 100000;
    }

    GENERATORS[style](canvas, paletteIndex, seed);

    // Return metadata about the generated art
    return {
        style: style,
        palette: ART_PALETTES[paletteIndex].name,
        paletteIndex: paletteIndex,
        seed: seed,
        timestamp: new Date().toISOString()
    };
}

/**
 * Generate a category banner image and set it as background of an element
 * @param {HTMLElement} element - The DOM element
 * @param {string} categoryName - The category name for seed generation
 * @param {number} [width] - Canvas width
 * @param {number} [height] - Canvas height
 */
function setCategoryArtBackground(element, categoryName, width, height) {
    if (!element) return;

    const canvas = document.createElement('canvas');
    canvas.width = width || 400;
    canvas.height = height || 200;
    
    const seed = hashString(categoryName);
    const paletteIndex = Math.abs(hashString(categoryName + 'palette')) % ART_PALETTES.length;
    const styles = ['flow', 'neural', 'geometric', 'wave'];
    const style = styles[Math.abs(hashString(categoryName + 'style')) % styles.length];

    generateArt(canvas, style, paletteIndex, seed);
    
    element.style.backgroundImage = `url(${canvas.toDataURL('image/png')})`;
    element.style.backgroundSize = 'cover';
    element.style.backgroundPosition = 'center';
}

/**
 * Generate multiple AI art pieces in a gallery grid
 * @param {HTMLElement} container - Container element
 * @param {number} count - Number of art pieces
 */
function generateArtGallery(container, count) {
    if (!container) return;

    const countToGenerate = count || 6;
    container.innerHTML = '';

    for (let i = 0; i < countToGenerate; i++) {
        const artItem = document.createElement('div');
        artItem.className = 'ai-art-item';
        
        const canvas = document.createElement('canvas');
        canvas.width = 400;
        canvas.height = 300;
        canvas.className = 'ai-art-canvas';

        const info = document.createElement('div');
        info.className = 'ai-art-info';

        const paletteIndex = Math.floor(Math.random() * ART_PALETTES.length);
        const style = GENERATOR_NAMES[Math.floor(Math.random() * GENERATOR_NAMES.length)];
        const seed = Date.now() + i * 1000 + Math.random() * 10000;
        const meta = generateArt(canvas, style, paletteIndex, seed);

        info.innerHTML = `
            <span class="ai-art-style">${meta.style.charAt(0).toUpperCase() + meta.style.slice(1)}</span>
            <span class="ai-art-palette">${meta.palette}</span>
        `;

        artItem.appendChild(canvas);
        artItem.appendChild(info);
        container.appendChild(artItem);
    }
}

/**
 * Animate canvas with evolving art (for hero background)
 * @param {HTMLCanvasElement} canvas
 * @param {string} style
 * @param {number} paletteIndex
 */
function animateArt(canvas, style, paletteIndex) {
    if (!canvas || !canvas.getContext) return;

    let time = 0;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const palette = ART_PALETTES[paletteIndex % ART_PALETTES.length].colors;

    function animate() {
        time += 0.005;
        
        if (style === 'wave') {
            ctx.fillStyle = '#050810';
            ctx.fillRect(0, 0, w, h);

            const numWaves = 4;
            for (let wv = 0; wv < numWaves; wv++) {
                const colorIndex = wv % palette.length;
                const amplitude = 40 + wv * 15;
                const frequency = 0.008 + wv * 0.003;
                const yOffset = (h / (numWaves + 1)) * (wv + 1);

                ctx.strokeStyle = palette[colorIndex];
                ctx.globalAlpha = 0.4;
                ctx.lineWidth = 2;
                ctx.shadowBlur = 20;
                ctx.shadowColor = palette[colorIndex] + '40';

                ctx.beginPath();
                for (let x = 0; x <= w; x += 2) {
                    const y = yOffset + Math.sin(x * frequency + time + wv) * amplitude
                        + Math.sin(x * frequency * 2 + time * 1.5 + wv * 2) * amplitude * 0.3;
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
                ctx.shadowBlur = 0;
            }
        } else if (style === 'flow') {
            ctx.fillStyle = '#050810';
            ctx.fillRect(0, 0, w, h);

            const scale = 40;
            const cols = Math.ceil(w / scale) + 1;
            const rows = Math.ceil(h / scale) + 1;

            for (let x = 0; x < cols; x++) {
                for (let y = 0; y < rows; y++) {
                    const angle = Math.sin(x * 0.2 + time) * Math.cos(y * 0.2 + time) * Math.PI;
                    const len = scale * 0.4;
                    const cx = x * scale;
                    const cy = y * scale;
                    const ex = cx + Math.cos(angle) * len;
                    const ey = cy + Math.sin(angle) * len;

                    const colorIndex = (x + y) % palette.length;
                    ctx.strokeStyle = palette[colorIndex];
                    ctx.globalAlpha = 0.2;
                    ctx.lineWidth = 1.5;

                    ctx.beginPath();
                    ctx.moveTo(cx, cy);
                    ctx.lineTo(ex, ey);
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animate);
    }

    animate();
}

// Export for use in main.js
window.generateArt = generateArt;
window.generateArtGallery = generateArtGallery;
window.setCategoryArtBackground = setCategoryArtBackground;
window.animateArt = animateArt;
window.ART_PALETTES = ART_PALETTES;
window.GENERATOR_NAMES = GENERATOR_NAMES;

