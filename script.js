class PhonicsGame {
    constructor() {
        this.score = 0;
        this.timeLeft = 30;
        this.gameRunning = false;
        this.gameInterval = null;
        this.wordInterval = null;
        this.currentWord = null;
        this.activeHole = null;
        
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
            
            const word = document.createElement('div');
            word.className = 'mole-word';
            hole.appendChild(word);
            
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
            clearInterval(this.wordInterval);
            this.wordInterval = null;
        }
        
        // Reset UI
        document.getElementById('startBtn').disabled = false;
        document.getElementById('resetBtn').disabled = true;
        document.getElementById('gameOver').classList.add('hidden');
        
        // Clear all holes
        document.querySelectorAll('.mole-hole').forEach(hole => {
            hole.classList.remove('active', 'correct', 'incorrect');
            hole.querySelector('.mole-word').textContent = '';
        });
        
        this.updateDisplay();
    }
    
    showRandomWord() {
        if (!this.gameRunning) return;
        
        // Clear previous word
        if (this.activeHole) {
            this.activeHole.classList.remove('active');
            this.activeHole.querySelector('.mole-word').textContent = '';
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
        this.activeHole.querySelector('.mole-word').textContent = this.currentWord;
        
        // Hide word after 1.5 seconds
        this.wordInterval = setTimeout(() => {
            if (this.activeHole) {
                this.activeHole.classList.remove('active');
                this.activeHole.querySelector('.mole-word').textContent = '';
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
                clickedHole.classList.add('correct');
                
                // Remove correct class after animation
                setTimeout(() => {
                    clickedHole.classList.remove('correct');
                }, 500);
            } else {
                this.playIncorrectSound();
                clickedHole.classList.add('incorrect');
                
                // Remove incorrect class after animation
                setTimeout(() => {
                    clickedHole.classList.remove('incorrect');
                }, 500);
            }
            
            this.updateDisplay();
            
            // Clear current word and show next one
            if (this.wordInterval) {
                clearTimeout(this.wordInterval);
            }
            
            this.activeHole.classList.remove('active');
            this.activeHole.querySelector('.mole-word').textContent = '';
            this.activeHole = null;
            
            // Show next word after a short delay
            setTimeout(() => {
                if (this.gameRunning) {
                    this.showRandomWord();
                }
            }, 300);
        }
    }
    
    playCorrectSound() {
        // Create a simple "pop" sound using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (error) {
            console.log('Audio not supported');
        }
    }
    
    playIncorrectSound() {
        // Create a simple "wrong" sound using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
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
            this.activeHole.querySelector('.mole-word').textContent = '';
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
