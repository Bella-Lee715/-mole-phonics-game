class PhonicsGame {
    constructor() {
        this.score = 0;
        this.timeLeft = 30;
        this.gameRunning = false;
        this.gameInterval = null;
        this.wordInterval = null;
        this.currentWord = null;
        this.activeHole = null;
        this.confettiCanvas = null;
        this.confettiCtx = null;
        this.confettiParticles = [];
        
        // Words that start with /s/ sound (correct answers)
        this.correctWords = [
            'sock', 'sun', 'snake', 'star', 'soup', 'sand', 'sail', 'seed',
            'snow', 'sink', 'soap', 'sock', 'sail', 'soup', 'sand', 'star',
            'snow', 'sink', 'soap', 'seed', 'sail', 'soup', 'sand', 'star'
        ];
        
        // Words that don't start with /s/ sound (incorrect answers)
        this.incorrectWords = [
            'cat', 'dog', 'hat', 'run', 'jump', 'play', 'book', 'tree',
            'fish', 'bird', 'ball', 'cake', 'milk', 'bread', 'house', 'car',
            'door', 'window', 'table', 'chair', 'phone', 'clock', 'lamp', 'bed'
        ];
        
        this.initializeGame();
        this.initializeConfetti();
    }
    
    initializeConfetti() {
        this.confettiCanvas = document.getElementById('confettiCanvas');
        this.confettiCtx = this.confettiCanvas.getContext('2d');
        
        // Set canvas size
        const resizeCanvas = () => {
            this.confettiCanvas.width = window.innerWidth;
            this.confettiCanvas.height = window.innerHeight;
        };
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }
    
    initializeGame() {
        this.createMoleHoles();
        this.bindEvents();
        this.updateDisplay();
    }
    
    createMoleHoles() {
        const gameBoard = document.getElementById('gameBoard');
        gameBoard.innerHTML = '';
        
        for (let i = 0; i < 6; i++) {
            const hole = document.createElement('div');
            hole.className = 'mole-hole';
            hole.dataset.index = i;
            
            // Create cartoon mole
            const mole = document.createElement('div');
            mole.className = 'mole';
            
            // Mole body
            const moleBody = document.createElement('div');
            moleBody.className = 'mole-body';
            
            // Mole face
            const moleFace = document.createElement('div');
            moleFace.className = 'mole-face';
            
            // Mole eyes
            const moleEyes = document.createElement('div');
            moleEyes.className = 'mole-eyes';
            
            const leftEye = document.createElement('div');
            leftEye.className = 'mole-eye';
            
            const rightEye = document.createElement('div');
            rightEye.className = 'mole-eye';
            
            moleEyes.appendChild(leftEye);
            moleEyes.appendChild(rightEye);
            
            // Mole nose
            const moleNose = document.createElement('div');
            moleNose.className = 'mole-nose';
            
            // Mole mouth
            const moleMouth = document.createElement('div');
            moleMouth.className = 'mole-mouth';
            
            moleFace.appendChild(moleEyes);
            moleFace.appendChild(moleNose);
            moleFace.appendChild(moleMouth);
            
            // Mole arms
            const moleArms = document.createElement('div');
            moleArms.className = 'mole-arms';
            
            const leftArm = document.createElement('div');
            leftArm.className = 'mole-arm left';
            
            const rightArm = document.createElement('div');
            rightArm.className = 'mole-arm right';
            
            moleArms.appendChild(leftArm);
            moleArms.appendChild(rightArm);
            
            mole.appendChild(moleBody);
            mole.appendChild(moleFace);
            mole.appendChild(moleArms);
            
            // Create word card
            const wordCard = document.createElement('div');
            wordCard.className = 'word-card';
            wordCard.style.top = '10px';
            wordCard.style.left = '50%';
            wordCard.style.transform = 'translateX(-50%)';
            
            hole.appendChild(mole);
            hole.appendChild(wordCard);
            gameBoard.appendChild(hole);
        }
    }
    
    bindEvents() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.resetGame());
        
        // Add click events to mole holes
        document.querySelectorAll('.mole-hole').forEach(hole => {
            hole.addEventListener('click', (e) => this.handleMoleClick(e));
        });
    }
    
    startGame() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        this.score = 0;
        this.timeLeft = 30;
        
        document.getElementById('startBtn').disabled = true;
        document.getElementById('resetBtn').disabled = false;
        
        this.updateDisplay();
        this.showRandomWord();
        
        // Start timer
        this.gameInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
    }
    
    resetGame() {
        this.gameRunning = false;
        this.score = 0;
        this.timeLeft = 30;
        this.currentWord = null;
        this.activeHole = null;
        
        // Clear intervals
        if (this.gameInterval) {
            clearInterval(this.gameInterval);
            this.gameInterval = null;
        }
        if (this.wordInterval) {
            clearTimeout(this.wordInterval);
            this.wordInterval = null;
        }
        
        // Reset UI
        document.getElementById('startBtn').disabled = false;
        document.getElementById('resetBtn').disabled = true;
        document.getElementById('gameOver').classList.add('hidden');
        
        // Clear all holes
        document.querySelectorAll('.mole-hole').forEach(hole => {
            hole.classList.remove('active', 'correct', 'incorrect');
            const wordCard = hole.querySelector('.word-card');
            wordCard.textContent = '';
            wordCard.classList.remove('incorrect');
        });
        
        this.updateDisplay();
    }
    
    showRandomWord() {
        if (!this.gameRunning) return;
        
        // Clear previous word
        if (this.activeHole) {
            this.activeHole.classList.remove('active');
            const wordCard = this.activeHole.querySelector('.word-card');
            wordCard.textContent = '';
            wordCard.classList.remove('incorrect');
        }
        
        // Select random hole
        const holes = document.querySelectorAll('.mole-hole');
        const randomHoleIndex = Math.floor(Math.random() * holes.length);
        this.activeHole = holes[randomHoleIndex];
        
        // Select random word (70% chance for correct word, 30% for incorrect)
        const isCorrect = Math.random() < 0.7;
        const wordArray = isCorrect ? this.correctWords : this.incorrectWords;
        this.currentWord = wordArray[Math.floor(Math.random() * wordArray.length)];
        
        // Show word
        this.activeHole.classList.add('active');
        const wordCard = this.activeHole.querySelector('.word-card');
        wordCard.textContent = this.currentWord;
        
        // Hide word after 1.5 seconds
        this.wordInterval = setTimeout(() => {
            if (this.activeHole) {
                this.activeHole.classList.remove('active');
                const wordCard = this.activeHole.querySelector('.word-card');
                wordCard.textContent = '';
                wordCard.classList.remove('incorrect');
                this.activeHole = null;
            }
            
            // Show next word after a short delay
            setTimeout(() => {
                if (this.gameRunning) {
                    this.showRandomWord();
                }
            }, 500);
        }, 1500);
    }
    
    handleMoleClick(event) {
        if (!this.gameRunning || !this.activeHole) return;
        
        const clickedHole = event.currentTarget;
        const isActiveHole = clickedHole === this.activeHole;
        
        if (isActiveHole) {
            const isCorrect = this.correctWords.includes(this.currentWord);
            
            if (isCorrect) {
                this.score += 10;
                this.playCorrectSound();
                this.createConfetti();
                clickedHole.classList.add('correct');
                
                // Remove correct class after animation
                setTimeout(() => {
                    clickedHole.classList.remove('correct');
                }, 500);
            } else {
                this.playIncorrectSound();
                clickedHole.classList.add('incorrect');
                const wordCard = clickedHole.querySelector('.word-card');
                wordCard.classList.add('incorrect');
                
                // Remove incorrect class after animation
                setTimeout(() => {
                    clickedHole.classList.remove('incorrect');
                    wordCard.classList.remove('incorrect');
                }, 500);
            }
            
            this.updateDisplay();
            
            // Clear current word and show next one
            if (this.wordInterval) {
                clearTimeout(this.wordInterval);
            }
            
            this.activeHole.classList.remove('active');
            const wordCard = this.activeHole.querySelector('.word-card');
            wordCard.textContent = '';
            wordCard.classList.remove('incorrect');
            this.activeHole = null;
            
            // Show next word after a short delay
            setTimeout(() => {
                if (this.gameRunning) {
                    this.showRandomWord();
                }
            }, 300);
        }
    }
    
    createConfetti() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dda0dd', '#98d8c8'];
        const particleCount = 100;
        
        for (let i = 0; i < particleCount; i++) {
            this.confettiParticles.push({
                x: Math.random() * this.confettiCanvas.width,
                y: -10,
                vx: (Math.random() - 0.5) * 8,
                vy: Math.random() * 3 + 2,
                size: Math.random() * 8 + 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10
            });
        }
        
        this.animateConfetti();
    }
    
    animateConfetti() {
        this.confettiCtx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);
        
        for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
            const particle = this.confettiParticles[i];
            
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.rotation += particle.rotationSpeed;
            
            // Add gravity
            particle.vy += 0.1;
            
            // Draw particle
            this.confettiCtx.save();
            this.confettiCtx.translate(particle.x, particle.y);
            this.confettiCtx.rotate(particle.rotation * Math.PI / 180);
            
            this.confettiCtx.fillStyle = particle.color;
            this.confettiCtx.fillRect(-particle.size/2, -particle.size/2, particle.size, particle.size);
            
            this.confettiCtx.restore();
            
            // Remove particles that are off screen
            if (particle.y > this.confettiCanvas.height + 20) {
                this.confettiParticles.splice(i, 1);
            }
        }
        
        // Continue animation if there are particles
        if (this.confettiParticles.length > 0) {
            requestAnimationFrame(() => this.animateConfetti());
        }
    }
    
    playCorrectSound() {
        // Create a celebratory fanfare sound using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Create multiple oscillators for a fanfare effect
            const frequencies = [523, 659, 784, 1047]; // C, E, G, C (high)
            const gains = [0.2, 0.15, 0.15, 0.25];
            
            frequencies.forEach((freq, index) => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0, audioContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(gains[index], audioContext.currentTime + 0.1);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                
                oscillator.start(audioContext.currentTime + index * 0.1);
                oscillator.stop(audioContext.currentTime + 0.5 + index * 0.1);
            });
        } catch (error) {
            console.log('Audio not supported');
        }
    }
    
    playIncorrectSound() {
        // Create a short "ding~" sound using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 0.3);
            
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            console.log('Audio not supported');
        }
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('timer').textContent = this.timeLeft;
    }
    
    endGame() {
        this.gameRunning = false;
        
        // Clear intervals
        if (this.gameInterval) {
            clearInterval(this.gameInterval);
            this.gameInterval = null;
        }
        if (this.wordInterval) {
            clearTimeout(this.wordInterval);
            this.wordInterval = null;
        }
        
        // Clear active word
        if (this.activeHole) {
            this.activeHole.classList.remove('active');
            const wordCard = this.activeHole.querySelector('.word-card');
            wordCard.textContent = '';
            wordCard.classList.remove('incorrect');
            this.activeHole = null;
        }
        
        // Update UI
        document.getElementById('startBtn').disabled = false;
        document.getElementById('resetBtn').disabled = true;
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').classList.remove('hidden');
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PhonicsGame();
});
