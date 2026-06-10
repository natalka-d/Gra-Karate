let context;

// Stan gry
let currentBeltIndex = 0;
let score = 0;
let highscore = 0;
let stamina = 100;
const MAX_STAMINA = 100;

let currentTech = null;
let playerProgress = []; 
let timer = 0;          
const MAX_TIMER = 200;  

let gameState = "START"; 
let triviaMessage = "";

// Liczniki zamrożenia ekranu dla lepszego feedbacku wizualnego
let successFreezeTimer = 0;
let failFreezeTimer = 0;
let failedTileIndex = -1; 

// Mechanika bonusu KIAI
let isKiaiActive = false;
let kiaiGoldTimer = 0; 

function initCanvas() {
    let canvas = document.createElement("canvas");
    context = canvas.getContext("2d");

    let dpr = window.devicePixelRatio || 1;

    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;
    canvas.style.width = WIDTH + "px";
    canvas.style.height = HEIGHT + "px";

    context.scale(dpr, dpr);
    document.body.appendChild(canvas);

    window.addEventListener("keydown", handleKeyPress);
    resetToNextTech();
}

function resetToNextTech() {
    playerProgress = [];
    failedTileIndex = -1;
    successFreezeTimer = 0;
    failFreezeTimer = 0;
    isKiaiActive = false;
    
    if (currentBeltIndex >= 5 && Math.random() < 0.25) {
        isKiaiActive = true;
        currentTech = { name: "OKRZYK BOJOWY!", keys: ["Space"], symbols: ["SPACJA"], staminaCost: 0 };
        timer = 70; 
        return;
    }

    let availableTechs = TECHNIQUES.filter(t => currentBeltIndex >= t.minBelt);
    currentTech = availableTechs[Math.floor(Math.random() * availableTechs.length)];
    
    timer = MAX_TIMER - (currentBeltIndex * 18); 
}

function handleKeyPress(e) {
    if (gameState === "START") {
        if (e.code === "Space") gameState = "PLAY";
        return;
    }
    if (gameState === "EXAM_PASSED") {
        if (e.code === "Space") { gameState = "PLAY"; resetToNextTech(); }
        return;
    }
    if (gameState === "GAME_OVER") {
        if (e.code === "Space") {
            score = 0; currentBeltIndex = 0; stamina = MAX_STAMINA;
            gameState = "PLAY"; resetToNextTech();
        }
        return;
    }

    if (gameState === "PLAY") {
        if (successFreezeTimer > 0 || failFreezeTimer > 0) return;

        if (isKiaiActive) {
            if (e.code === "Space") {
                score += 5; 
                stamina = Math.min(MAX_STAMINA, stamina + 15);
                if (score > highscore) highscore = score;
                kiaiGoldTimer = 25; 
                successFreezeTimer = 20; 
            } else {
                failedTileIndex = 0;
                triggerFail();
            }
            return;
        }

        let expectedKey = currentTech.keys[playerProgress.length];
        
        if (e.code === expectedKey) {
            playerProgress.push(e.code);
            
            if (playerProgress.length === currentTech.keys.length) {
                if (stamina >= currentTech.staminaCost) {
                    score++;
                    stamina = Math.min(MAX_STAMINA, stamina + 8);
                    if (score > highscore) highscore = score;
                    successFreezeTimer = 30; 
                } else {
                    triggerFail();
                }
            }
        } else {
            if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyS","KeyA","KeyD"].includes(e.code)) {
                failedTileIndex = playerProgress.length;
                triggerFail();
            }
        }
    }
}

function triggerFail() {
    stamina -= isKiaiActive ? 35 : 25; 
    if (stamina <= 0) {
        stamina = 0;
        gameState = "GAME_OVER";
    } else {
        failFreezeTimer = 30;
    }
}

function checkBeltUpgrade() {
    if (currentBeltIndex + 1 < BELTS.length) {
        let nextBelt = BELTS[currentBeltIndex + 1];
        if (score >= nextBelt.reqScore) {
            currentBeltIndex++;
            triviaMessage = BELTS[currentBeltIndex].trivia;
            gameState = "EXAM_PASSED";
            return true;
        }
    }
    return false;
}

function update() {
    if (kiaiGoldTimer > 0) kiaiGoldTimer--;

    if (gameState === "PLAY") {
        if (successFreezeTimer > 0) {
            successFreezeTimer--;
            if (successFreezeTimer === 0) {
                let upgraded = checkBeltUpgrade();
                if (!upgraded) resetToNextTech();
            }
            return;
        }

        if (failFreezeTimer > 0) {
            failFreezeTimer--;
            if (failFreezeTimer === 0) {
                resetToNextTech();
            }
            return;
        }

        timer--;
        if (stamina < MAX_STAMINA) stamina += 0.07;
        if (timer <= 0) {
            failedTileIndex = playerProgress.length;
            triggerFail();
        }
    }
}

function drawDojo() {
    let bgGrad = context.createLinearGradient(0, 0, 0, HEIGHT);
    bgGrad.addColorStop(0, "#101014");
    bgGrad.addColorStop(1, "#1a1a24");
    context.fillStyle = bgGrad;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    
    context.fillStyle = "#111115";
    context.fillRect(0, HEIGHT - 140, WIDTH, 140);
    
    context.strokeStyle = "rgba(0, 173, 181, 0.4)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, HEIGHT - 140);
    context.lineTo(WIDTH, HEIGHT - 140);
    context.stroke();
}

function drawFighterSilhouette(x, y, mainColor, isLeft) {
    context.save();
    context.shadowBlur = 20;
    context.shadowColor = mainColor;
    
    context.translate(x, y);
    if (!isLeft) context.scale(-1, 1);

    context.fillStyle = mainColor;
    context.beginPath();
    context.arc(0, -110, 22, 0, Math.PI * 2);
    context.fill();

    context.beginPath();
    context.moveTo(-15, -85); 
    context.lineTo(25, -80);  
    context.lineTo(10, -30);  
    context.lineTo(30, 20);   
    context.lineTo(25, 30);   
    context.lineTo(5, 20);
    context.lineTo(-20, 30);  
    context.lineTo(-35, 25);  
    context.lineTo(-10, -30); 
    context.closePath();
    context.fill();

    context.lineWidth = 12;
    context.strokeStyle = mainColor;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(10, -75);
    context.lineTo(45, -70);
    context.stroke();

    context.restore();
}

function drawInterface() {
    // Tło dla górnego paska UI zwiększone, by pomieścić obniżoną staminę
    context.fillStyle = "rgba(255,255,255,0.03)";
    context.fillRect(0, 0, WIDTH, 80);

    context.fillStyle = "#ffffff";
    context.font = "bold 16px Arial";
    context.fillText("STOPIEŃ: ", 25, 35);
    
    context.fillStyle = BELTS[currentBeltIndex].color;
    context.fillRect(115, 21, 20, 16);
    context.strokeStyle = "#ffffff";
    context.lineWidth = 1;
    context.strokeRect(115, 21, 20, 16);

    context.fillStyle = "#ffffff";
    context.fillText(BELTS[currentBeltIndex].name, 145, 35);

    context.textAlign = "right";
    context.fillStyle = "#00adb5";
    context.font = "bold 18px Arial";
    context.fillText("PUNKTY: " + score, WIDTH - 25, 35);
    context.font = "12px Arial";
    context.fillStyle = "#888888";
    context.fillText("NAJLEPSZY WYNIK: " + highscore, WIDTH - 25, 55);
    context.textAlign = "left";

    // POPRAWKA: Pasek staminy obniżony (barY zmieniony z 25 na 43)
    let barX = WIDTH / 2 - 120;
    let barY = 43; 
    context.fillStyle = "#222831";
    context.beginPath();
    context.roundRect(barX, barY, 240, 16, 5);
    context.fill();

    context.fillStyle = stamina < 30 ? "#ff2e63" : "#00adb5";
    context.beginPath();
    context.roundRect(barX, barY, (stamina / MAX_STAMINA) * 240, 16, 5);
    context.fill();

    context.fillStyle = "#ffffff";
    context.font = "bold 9px Arial";
    context.textAlign = "center";
    context.fillText("KONCENTRACJA PSYCHICZNA", WIDTH / 2, barY + 11);
    context.textAlign = "left";
}

function render() {
    drawDojo();

    if (gameState === "START") {
        drawOverlay("DROGA DO CZARNEGO PASA", "NACIŚNIJ SPACJĘ, ABY ROZPOCZĄĆ EGZAMIN MISTRZOWSKI", "#00adb5");
        return;
    }

    if (gameState === "GAME_OVER") {
        drawOverlay("TRENING PRZERWANY", "Zabrakło koncentracji! Twój wynik: " + score + " punktów", "#ff2e63");
        context.fillStyle = "#ffffff";
        context.font = "14px Arial";
        context.textAlign = "center";
        context.fillText("Wciśnij SPACJĘ, aby spróbować ponownie", WIDTH / 2, HEIGHT / 2 + 60);
        context.textAlign = "left";
        return;
    }

    if (gameState === "EXAM_PASSED") {
        let belt = BELTS[currentBeltIndex];
        drawOverlay("EGZAMIN ZDANY!", "AWANS NA STOPIEŃ: " + belt.name.toUpperCase(), belt.color);
        
        context.fillStyle = "rgba(255, 255, 255, 0.05)";
        context.beginPath();
        context.roundRect(80, HEIGHT / 2 + 40, WIDTH - 160, 100, 8);
        context.fill();
        
        context.fillStyle = "#ffeb3b";
        context.font = "bold 16px Arial";
        context.textAlign = "center";
        wrapText(triviaMessage, WIDTH / 2, HEIGHT / 2 + 75, WIDTH - 220, 24);

        context.fillStyle = "#eeeeee";
        context.font = "italic 13px Arial";
        context.fillText("Naciśnij SPACJĘ, aby kontynuować drogę wojownika", WIDTH / 2, HEIGHT / 2 + 120);
        context.textAlign = "left";
        return;
    }

    let senseiColor = failFreezeTimer > 0 ? "#ff0000" : "#ff2e63";
    let studentColor = "#00adb5";
    if (kiaiGoldTimer > 0) {
        studentColor = "#ffeb3b"; 
    } else if (successFreezeTimer > 0) {
        studentColor = "#00ff00";
    }

    drawFighterSilhouette(200, HEIGHT - 140, senseiColor, true);
    drawFighterSilhouette(600, HEIGHT - 140, studentColor, false);

    // POPRAWKA: Chmurka wyzwania obniżona (boxY zmieniony ze 130 na 150), by nie nachodzić na UI
    let boxX = WIDTH / 2 - 175;
    let boxY = 150; 
    
    context.fillStyle = isKiaiActive ? "rgba(255, 46, 99, 0.15)" : "rgba(34, 40, 49, 0.95)";
    context.strokeStyle = isKiaiActive ? "#ff2e63" : "#393e46";
    context.lineWidth = isKiaiActive ? 4 : 2;
    context.beginPath();
    context.roundRect(boxX, boxY, 350, 160, 12);
    context.fill();
    context.stroke();

    context.fillStyle = isKiaiActive ? "#ff2e63" : "#ffffff";
    context.font = isKiaiActive ? "bold 22px Arial" : "bold 15px Arial";
    context.textAlign = "center";
    context.fillText(currentTech.name, WIDTH / 2, boxY + (isKiaiActive ? 40 : 35));

    // Pasek czasu wewnątrz chmurki
    context.fillStyle = "#1a1a24";
    context.fillRect(boxX + 40, boxY + 55, 270, 6);
    let maxTimerForLevel = isKiaiActive ? 70 : (MAX_TIMER - (currentBeltIndex * 18));
    let timerWidth = (timer / maxTimerForLevel) * 270;
    context.fillStyle = isKiaiActive ? "#ff2e63" : (timer < 60 ? "#ff2e63" : "#00adb5");
    context.fillRect(boxX + 40, boxY + 55, Math.max(0, timerWidth), 6);

    // Rysowanie kafelków (obniżone razem z chmurką)
    let totalKeys = currentTech.keys.length;
    let startTileX = (WIDTH / 2) - ((totalKeys * 60 - 10) / 2);

    for (let i = 0; i < totalKeys; i++) {
        let tileX = startTileX + (i * 60);
        let tileY = boxY + 85;

        let tileColor = "#393e46";
        if (isKiaiActive) {
            tileColor = successFreezeTimer > 0 ? "#4caf50" : "#ff2e63"; 
        } else if (successFreezeTimer > 0) {
            tileColor = "#4caf50";
        } else if (failFreezeTimer > 0) {
            if (i === failedTileIndex) tileColor = "#ff2e63";
            else if (i < failedTileIndex) tileColor = "#4caf50";
        } else {
            if (i < playerProgress.length) tileColor = "#4caf50";
        }

        context.fillStyle = tileColor;
        context.beginPath();
        context.roundRect(tileX, tileY, isKiaiActive ? 140 : 50, 50, 6);
        context.fill();

        context.fillStyle = "#ffffff";
        context.font = "bold 20px Arial";
        context.fillText(currentTech.symbols[i], tileX + (isKiaiActive ? 70 : 25), tileY + 34);
    }
    context.textAlign = "left"; 

    drawInterface();
}

function drawOverlay(title, subtitle, titleColor) {
    context.fillStyle = "rgba(10, 10, 14, 0.93)";
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.fillStyle = titleColor;
    context.font = "bold 32px Arial";
    context.textAlign = "center";
    context.fillText(title, WIDTH / 2, HEIGHT / 2 - 25);

    context.fillStyle = "#eeeeee";
    context.font = "16px Arial";
    context.fillText(subtitle, WIDTH / 2, HEIGHT / 2 + 15);
    context.textAlign = "left";
}

function wrapText(text, x, y, maxWidth, lineHeight) {
    let words = text.split(' ');
    let line = '';
    for (let n = 0; n < words.length; n++) {
        let testLine = line + words[n] + ' ';
        let metrics = context.measureText(testLine);
        let testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
            context.fillText(line, x, y);
            line = words[n] + ' ';
            y += lineHeight;
        } else {
            line = testLine;
        }
    }
    context.fillText(line, x, y);
}

function main() {
    update();
    render();
    requestAnimationFrame(main);
}