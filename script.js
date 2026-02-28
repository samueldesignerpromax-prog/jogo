const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const healthElement = document.getElementById('health');
const scoreElement = document.getElementById('score');
const startBtn = document.getElementById('startBtn');
const bgMusic = document.getElementById('bgMusic');
const introVoice = document.getElementById('introVoice');

// Player
let player = {
    x: 100,
    y: 300,
    width: 40,
    height: 40,
    speed: 5,
    jumpPower: -15,
    gravity: 0.8,
    velocityY: 0,
    velocityX: 0,
    isJumping: false,
    health: 100,
    attacking: false,
    spinning: false,
    divineSmash: false
};

// Biga dos Leões
let chariot = {
    x: 50,
    y: 320,
    width: 80,
    height: 40,
    active: true
};

// Inimigos
let enemies = [];
let projectiles = [];

// Controles
let keys = {};
let gameStarted = false;
let score = 0;

// Áudio
function playIntro() {
    introVoice.volume = 0.7;
    introVoice.play().catch(e => console.log('Intro não disponível'));
    
    setTimeout(() => {
        bgMusic.volume = 0.3;
        bgMusic.play().catch(e => console.log('Música não disponível'));
    }, 3000);
}

// Eventos de teclado
window.addEventListener('keydown', (e) => {
    if (!gameStarted) return;
    keys[e.key] = true;
    
    // Controles especiais
    if (e.key === ' ') {
        e.preventDefault();
        player.attacking = true;
        attack();
    }
    if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        player.spinning = true;
        spinAttack();
    }
    if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        player.divineSmash = true;
        divineSmash();
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
    if (e.key === ' ') player.attacking = false;
    if (e.key === 'z' || e.key === 'Z') player.spinning = false;
    if (e.key === 'c' || e.key === 'C') player.divineSmash = false;
});

// Funções de ataque
function attack() {
    // Ataque com espada
    projectiles.push({
        x: player.x + player.width,
        y: player.y + player.height/2,
        width: 30,
        height: 10,
        speed: 10,
        damage: 20
    });
}

function spinAttack() {
    // Giro mortal
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        const dx = enemy.x - player.x;
        const dy = enemy.y - player.y;
        const distance = Math.sqrt(dx*dx + dy*dy);
        
        if (distance < 80) {
            enemies.splice(i, 1);
            score += 50;
            updateScore();
        }
    }
}

function divineSmash() {
    // Queda divina
    player.velocityY = -20;
    setTimeout(() => {
        for (let i = enemies.length - 1; i >= 0; i--) {
            const enemy = enemies[i];
            const dx = enemy.x - player.x;
            const dy = enemy.y - player.y;
            const distance = Math.sqrt(dx*dx + dy*dy);
            
            if (distance < 100) {
                enemies.splice(i, 1);
                score += 30;
                updateScore();
            }
        }
    }, 500);
}

// Movimentação
function updatePlayer() {
    // Andar
    if (keys['ArrowRight']) {
        player.velocityX = player.speed;
    } else if (keys['ArrowLeft']) {
        player.velocityX = -player.speed;
    } else {
        player.velocityX *= 0.7;
    }
    
    // Pular
    if (keys['ArrowUp'] && !player.isJumping) {
        player.velocityY = player.jumpPower;
        player.isJumping = true;
    }
    
    // Gravidade
    player.velocityY += player.gravity;
    player.y += player.velocityY;
    
    // Colisão com chão
    if (player.y > 320) {
        player.y = 320;
        player.isJumping = false;
        player.velocityY = 0;
    }
    
    // Limites da tela
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x + player.velocityX));
    
    // Chegar ao lago (vitória)
    if (player.x > canvas.width - 100 && player.y < 150) {
        alert('🏺 VOCÊ ALCANÇOU O LAGO DA VIDA ETERNA! OS DEUSES TE SAÚDAM! 🏺');
        resetGame();
    }
}

// Gerar inimigos
function spawnEnemy() {
    if (Math.random() < 0.02 && enemies.length < 5) {
        enemies.push({
            x: canvas.width - 50,
            y: 320,
            width: 30,
            height: 40,
            health: 50
        });
    }
}

// Atualizar inimigos
function updateEnemies() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.x -= 2;
        
        // Colisão com player
        if (enemy.x < player.x + player.width &&
            enemy.x + enemy.width > player.x &&
            enemy.y < player.y + player.height &&
            enemy.y + enemy.height > player.y) {
            
            player.health -= 10;
            enemies.splice(i, 1);
            updateHealth();
            
            if (player.health <= 0) {
                alert('💀 OS DEUSES TE DERROTARAM... TENTE NOVAMENTE! 💀');
                resetGame();
            }
        }
    }
}

// Atualizar projéteis
function updateProjectiles() {
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const proj = projectiles[i];
        proj.x += proj.speed;
        
        // Colisão com inimigos
        for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];
            if (proj.x < enemy.x + enemy.width &&
                proj.x + proj.width > enemy.x &&
                proj.y < enemy.y + enemy.height &&
                proj.y + proj.height > enemy.y) {
                
                enemies.splice(j, 1);
                projectiles.splice(i, 1);
                score += 10;
                updateScore();
                break;
            }
        }
        
        // Remover projéteis fora da tela
        if (proj.x > canvas.width) {
            projectiles.splice(i, 1);
        }
    }
}

// Desenhar
function draw() {
    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Céu
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, 240);
    
    // Chão
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, 320, canvas.width, 80);
    
    // Lago da vida eterna
    ctx.fillStyle = '#00BFFF';
    ctx.fillRect(canvas.width - 150, 200, 150, 120);
    ctx.fillStyle = '#1E90FF';
    ctx.fillRect(canvas.width - 145, 205, 140, 110);
    ctx.font = 'bold 14px Arial';
    ctx.fillStyle = '#FFF';
    ctx.fillText('🏺 LAGO DA VIDA', canvas.width - 140, 250);
    
    // Biga dos Leões
    if (chariot.active) {
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(chariot.x, chariot.y, chariot.width, chariot.height);
        ctx.fillStyle = '#FFA500';
        ctx.font = '20px Arial';
        ctx.fillText('🦁🦁🦁🦁', chariot.x + 10, chariot.y - 10);
    }
    
    // Player (Rei)
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.fillStyle = '#FFF';
    ctx.font = '20px Arial';
    ctx.fillText('👑', player.x + 10, player.y - 10);
    
    // Inimigos (Soldados deuses)
    enemies.forEach(enemy => {
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        ctx.fillStyle = '#FFF';
        ctx.font = '15px Arial';
        ctx.fillText('⚔️', enemy.x + 5, enemy.y - 5);
    });
    
    // Projéteis
    projectiles.forEach(proj => {
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(proj.x, proj.y, proj.width, proj.height);
    });
    
    // Ataques especiais
    if (player.spinning) {
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(player.x + player.width/2, player.y + player.height/2, 50, 0, Math.PI*2);
        ctx.stroke();
    }
}

// UI
function updateHealth() {
    const healthPercent = Math.max(0, player.health);
    healthElement.style.width = healthPercent + '%';
}

function updateScore() {
    scoreElement.textContent = score;
}

// Reset
function resetGame() {
    player.x = 100;
    player.y = 300;
    player.health = 100;
    enemies = [];
    projectiles = [];
    score = 0;
    chariot.active = true;
    updateHealth();
    updateScore();
}

// Game loop
function gameLoop() {
    if (!gameStarted) return;
    
    spawnEnemy();
    updatePlayer();
    updateEnemies();
    updateProjectiles();
    draw();
    
    requestAnimationFrame(gameLoop);
}

// Iniciar jogo
startBtn.addEventListener('click', () => {
    gameStarted = true;
    resetGame();
    playIntro();
    gameLoop();
});
