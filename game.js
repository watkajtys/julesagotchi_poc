document.addEventListener('DOMContentLoaded', () => {
    // Get references to canvas and UI elements
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    const hungerBar = document.getElementById('hunger-bar');
    const happinessBar = document.getElementById('happiness-bar');
    const cleanlinessBar = document.getElementById('cleanliness-bar');

    const feedButton = document.getElementById('feed-button');
    const playButton = document.getElementById('play-button');
    const cleanButton = document.getElementById('clean-button');

    const gameOverDiv = document.getElementById('game-over');
    const restartButton = document.getElementById('restart-button');

    // Event Listeners for actions
    feedButton.addEventListener('click', () => {
        if (gameOver) return;
        jules.hunger = Math.min(100, jules.hunger + 15);
    });

    playButton.addEventListener('click', () => {
        if (gameOver) return;
        jules.happiness = Math.min(100, jules.happiness + 15);
    });

    cleanButton.addEventListener('click', () => {
        if (gameOver) return;
        if (jules.isDirty) {
            jules.cleanliness = Math.min(100, jules.cleanliness + 50); // A big boost for cleaning
            jules.isDirty = false;
        }
    });

    restartButton.addEventListener('click', () => {
        restartGame();
    });

    function restartGame() {
        jules.hunger = 100;
        jules.happiness = 100;
        jules.cleanliness = 100;
        jules.isDirty = false;
        gameOver = false;
        lastUpdateTime = 0; // Reset timer
        statDecayTimer = 0;
        gameOverDiv.style.display = 'none';
    }

    // Jules the Squid object
    const jules = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        width: 32,
        height: 32,
        hunger: 100,
        happiness: 100,
        cleanliness: 100,
        isDirty: false,
        currentFrame: 0,
        animationTimer: 0,
        frames: [
            // Frame 1: New design, idle
            [
                [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
                [0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0],
                [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,0,1,1,0,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,0,1,1,0,1,1,0,1,1,0,0,0],
                [0,0,0,1,0,1,1,0,1,1,0,1,0,0,0,0],
                [0,0,0,1,0,1,0,0,0,1,0,1,0,0,0,0],
                [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
            ],
            // Frame 2: New design, bobbing up
            [
                [0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0],
                [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,0,1,1,0,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
                [0,0,1,1,0,1,1,0,1,1,0,1,1,0,0,0],
                [0,0,0,1,0,1,1,0,1,1,0,1,0,0,0,0],
                [0,0,0,1,0,1,0,0,0,1,0,1,0,0,0,0],
                [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
                [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
            ]
        ]
    };

    let lastUpdateTime = 0;
    let statDecayTimer = 0;
    const statDecayInterval = 1500; // Decrease stats every 1.5 seconds
    let gameOver = false;

    // Main update function - contains game logic
    function update(timestamp) {
        if (gameOver) return;

        if (!lastUpdateTime) {
            lastUpdateTime = timestamp;
        }
        const deltaTime = timestamp - lastUpdateTime;
        lastUpdateTime = timestamp;
        statDecayTimer += deltaTime;
        jules.animationTimer += deltaTime;

        // Animation logic
        if (jules.animationTimer > 1000) { // Switch frame every 1 second
            jules.currentFrame = (jules.currentFrame + 1) % jules.frames.length;
            jules.animationTimer = 0;
        }

        // Stat decay logic
        if (statDecayTimer > statDecayInterval) {
            jules.hunger = Math.max(0, jules.hunger - 1);
            jules.happiness = Math.max(0, jules.happiness - 1);
            jules.cleanliness = Math.max(0, jules.cleanliness - 1);
            statDecayTimer = 0;
        }

        // Update health (as an average of other stats)
        jules.health = (jules.hunger + jules.happiness + jules.cleanliness) / 3;

        // Update UI progress bars
        hungerBar.value = jules.hunger;
        happinessBar.value = jules.happiness;
        cleanlinessBar.value = jules.cleanliness;

        // Check if Jules gets dirty
        if (jules.cleanliness < 30 && !jules.isDirty) {
            jules.isDirty = true;
        }

        // Game over condition
        if (jules.health <= 0) {
            gameOver = true;
            gameOverDiv.style.display = 'block'; // Show the game over message
        }
    }

    // Main draw function - will render the game
    function draw() {
        // Clear the canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#e0f7fa'; // A light blue background
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (jules.isDirty) {
            drawInkSplat();
        }

        drawJules();
    }

    function drawInkSplat() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'; // Semi-transparent black
        ctx.beginPath();
        ctx.arc(jules.x + 20, jules.y + 20, 15, 0, Math.PI * 2); // A circle splat
        ctx.fill();
        ctx.beginPath();
        ctx.arc(jules.x + 30, jules.y + 10, 10, 0, Math.PI * 2); // Another smaller circle
        ctx.fill();
    }

    // Function to draw the pixel art squid
    function drawJules() {
        const pixelSize = 2; // Each "pixel" in the art will be 2x2 canvas pixels
        const art = jules.frames[jules.currentFrame];
        const artSize = art.length; // Assuming 16x16
        const totalArtSize = artSize * pixelSize;
        const startX = jules.x - totalArtSize / 2;
        const startY = jules.y - totalArtSize / 2;

        ctx.fillStyle = '#6a5acd'; // A nice purple color to match the reference
        for (let r = 0; r < artSize; r++) {
            for (let c = 0; c < artSize; c++) {
                if (art[r][c] === 1) {
                    ctx.fillRect(startX + c * pixelSize, startY + r * pixelSize, pixelSize, pixelSize);
                }
            }
        }
    }

    // The main game loop
    function gameLoop(timestamp) {
        update(timestamp);
        draw();
        requestAnimationFrame(gameLoop);
    }

    // Start the game loop
    console.log("Starting game loop...");
    gameLoop();
});
