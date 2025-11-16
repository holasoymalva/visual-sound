class AudioVisualizer {
    constructor() {
        this.canvas = document.getElementById('ascii-canvas');
        this.startBtn = document.getElementById('startBtn');
        this.status = document.getElementById('status');
        
        // Caracteres ASCII para las ondulaciones (más variedad)
        this.charSets = [
            ' .:-=+*#%@',
            ' ░▒▓█▓▒░ ',
            ' .·∴∵∴·. ',
            ' ◦○◉●◉○◦ ',
            ' ▁▂▃▄▅▆▇█'
        ];
        this.currentCharSet = 0;
        this.chars = this.charSets[0];
        this.charSetTransition = 0;
        
        // Dimensiones
        this.cols = Math.floor(window.innerWidth / 8);
        this.rows = Math.floor(window.innerHeight / 12);
        
        // Audio
        this.audioContext = null;
        this.analyser = null;
        this.dataArray = null;
        this.isRunning = false;
        
        // Animación
        this.time = 0;
        this.audioLevel = 0;
        this.smoothedAudioLevel = 0;
        this.peakLevel = 0;
        this.bassLevel = 0;
        this.midLevel = 0;
        this.trebleLevel = 0;
        
        // Efectos psicodélicos
        this.patternMode = 0;
        this.patternTransition = 0;
        this.kaleidoscopeAngle = 0;
        this.spiralIntensity = 0;
        this.warpFactor = 0;
        this.colorShift = 0;
        this.glitchIntensity = 0;
        
        // Historia de audio para efectos de eco
        this.audioHistory = new Array(10).fill(0);
        
        this.init();
    }
    
    init() {
        this.startBtn.addEventListener('click', () => this.startAudio());
        window.addEventListener('resize', () => this.updateDimensions());
        this.animate();
    }
    
    updateDimensions() {
        this.cols = Math.floor(window.innerWidth / 8);
        this.rows = Math.floor(window.innerHeight / 12);
    }
    
    async startAudio() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 512;
            this.analyser.smoothingTimeConstant = 0.6;
            
            const source = this.audioContext.createMediaStreamSource(stream);
            source.connect(this.analyser);
            
            const bufferLength = this.analyser.frequencyBinCount;
            this.dataArray = new Uint8Array(bufferLength);
            
            this.isRunning = true;
            this.startBtn.style.display = 'none';
            this.status.textContent = '🎵 Audio activo - Esperando sonido...';
            
        } catch (error) {
            console.error('Error al acceder al micrófono:', error);
            this.status.textContent = '❌ Error: No se pudo acceder al micrófono';
        }
    }
    
    getAudioLevel() {
        if (!this.analyser || !this.dataArray) return 0;
        
        this.analyser.getByteFrequencyData(this.dataArray);
        
        const length = this.dataArray.length;
        
        // Separar frecuencias (graves, medios, agudos)
        const bassEnd = Math.floor(length * 0.15);
        const midEnd = Math.floor(length * 0.5);
        
        let bassSum = 0;
        let midSum = 0;
        let trebleSum = 0;
        let totalSum = 0;
        
        for (let i = 0; i < length; i++) {
            const value = this.dataArray[i];
            totalSum += value;
            
            if (i < bassEnd) {
                bassSum += value;
            } else if (i < midEnd) {
                midSum += value;
            } else {
                trebleSum += value;
            }
        }
        
        // Normalizar
        this.bassLevel = (bassSum / bassEnd / 255) * 2;
        this.midLevel = (midSum / (midEnd - bassEnd) / 255) * 1.5;
        this.trebleLevel = (trebleSum / (length - midEnd) / 255) * 1.2;
        
        // Nivel total con énfasis en graves (para guitarra y música)
        const rawLevel = (totalSum / length / 255);
        const emphasizedLevel = (this.bassLevel * 0.5 + this.midLevel * 0.3 + rawLevel * 0.2);
        
        // Suavizado pero con respuesta rápida a picos
        this.smoothedAudioLevel = this.smoothedAudioLevel * 0.7 + emphasizedLevel * 0.3;
        
        // Detectar picos
        if (emphasizedLevel > this.peakLevel) {
            this.peakLevel = emphasizedLevel;
        } else {
            this.peakLevel *= 0.95;
        }
        
        return this.smoothedAudioLevel;
    }
    
    getFrequencyValue(x, y) {
        if (!this.dataArray) return 0;
        
        const index = Math.floor((x / this.cols) * this.dataArray.length);
        return this.dataArray[index] / 255;
    }
    
    generateWave(x, y, time, audioLevel, freqValue) {
        // Coordenadas centradas
        const cx = x - this.cols / 2;
        const cy = y - this.rows / 2;
        const dist = Math.sqrt(cx * cx + cy * cy);
        const angle = Math.atan2(cy, cx);
        
        // Amplificar el efecto del audio
        const audioBoost = Math.pow(audioLevel, 0.8) * 5;
        const peakBoost = Math.pow(this.peakLevel, 0.7) * 3;
        
        // PATRÓN 1: Ondas fluidas clásicas
        const wave1 = Math.sin(x * 0.1 + time * 2) * Math.cos(y * 0.1) * 0.3;
        const wave2 = Math.sin(y * 0.15 - time * 1.5) * Math.cos(x * 0.08) * 0.3;
        
        // PATRÓN 2: Espiral psicodélica
        const spiralWave = Math.sin(dist * 0.15 - time * 3 + angle * 3 + this.bassLevel * 5) * 
                          Math.cos(angle * 2 + time) * (1 + audioBoost * 0.5);
        
        // PATRÓN 3: Kaleidoscopio
        const kaleidoWave = Math.sin(Math.abs(Math.cos(angle * 6 + time)) * dist * 0.2 - time * 2) *
                           Math.cos(dist * 0.1 + this.midLevel * 8);
        
        // PATRÓN 4: Túnel hipnótico
        const tunnelWave = Math.sin(dist * 0.2 - time * 4 + this.trebleLevel * 10) *
                          Math.cos(angle * 4 - time * 2) * (1 + peakBoost * 0.3);
        
        // PATRÓN 5: Interferencia cuántica
        const quantumWave = Math.sin(x * 0.08 + Math.cos(time + y * 0.1) * 5) *
                           Math.cos(y * 0.08 + Math.sin(time + x * 0.1) * 5) *
                           (1 + audioBoost * 0.4);
        
        // PATRÓN 6: Fractales orgánicos
        const fractalWave = Math.sin(Math.sin(x * 0.05 + time) * 10 + y * 0.1) *
                           Math.cos(Math.cos(y * 0.05 - time) * 10 + x * 0.1) *
                           (1 + this.bassLevel * 2);
        
        // Ondas reactivas al audio
        const audioWave = Math.sin((x + y) * 0.05 + time * 3) * audioBoost;
        const freqWave = Math.sin(dist * 0.1 - time * 2) * freqValue * 4;
        
        // Onda de graves (para guitarra)
        const bassWave = Math.sin(x * 0.05 + time + this.bassLevel * 10) * this.bassLevel * 3;
        
        // Onda de picos (flashazos)
        const peakWave = Math.sin(cx * 0.2) * Math.cos(cy * 0.2) * peakBoost;
        
        // Efecto de eco/reverb visual
        const echoWave = this.audioHistory.reduce((sum, level, i) => {
            return sum + Math.sin(dist * 0.1 - time + i * 0.5) * level * 0.3;
        }, 0) / this.audioHistory.length;
        
        // Mezclar patrones según el modo actual (transición suave)
        const patterns = [
            wave1 + wave2 + audioWave,
            spiralWave + audioWave,
            kaleidoWave + audioWave,
            tunnelWave + audioWave,
            quantumWave + audioWave,
            fractalWave + audioWave
        ];
        
        const currentPattern = patterns[this.patternMode];
        const nextPattern = patterns[(this.patternMode + 1) % patterns.length];
        const blendedPattern = currentPattern * (1 - this.patternTransition) + 
                              nextPattern * this.patternTransition;
        
        // Combinar todas las ondas
        const combined = (blendedPattern + freqWave + bassWave + peakWave + echoWave) / 5;
        
        // Aplicar distorsión psicodélica
        const warped = combined + Math.sin(combined * 10 + time) * this.warpFactor * 0.3;
        
        // Normalizar a rango 0-1
        return Math.max(0, Math.min(1, (warped + 1) / 2));
    }
    
    getColor(value, audioLevel) {
        // Sin audio = oscuro, con audio = brillante
        const audioIntensity = Math.pow(audioLevel, 0.6);
        const peakIntensity = Math.pow(this.peakLevel, 0.5);
        
        // Múltiples esquemas de color que rotan
        const colorSchemes = [
            // Esquema 1: Arcoíris psicodélico
            (v, t) => (v * 360 + t * 50 + this.bassLevel * 200 + this.colorShift) % 360,
            // Esquema 2: Neón ciberpunk
            (v, t) => (v * 120 + 180 + t * 30 + this.midLevel * 150) % 360,
            // Esquema 3: Fuego y hielo
            (v, t) => v > 0.5 ? (v * 60 + t * 20) % 60 : (v * 60 + 180 + t * 20) % 240,
            // Esquema 4: Ultravioleta
            (v, t) => (v * 90 + 240 + t * 40 + this.trebleLevel * 100) % 360,
            // Esquema 5: Sunset psicodélico
            (v, t) => (v * 180 + t * 25 + this.bassLevel * 180) % 360
        ];
        
        const schemeIndex = Math.floor(this.time / 20) % colorSchemes.length;
        const hue = colorSchemes[schemeIndex](value, this.time);
        
        // Saturación aumenta dramáticamente con audio
        const saturation = 60 + audioIntensity * 40;
        
        // Luminosidad: muy baja sin audio, explota con audio
        const baseLightness = 5; // Muy oscuro en silencio
        const audioLightness = audioIntensity * 65 + peakIntensity * 30;
        const lightness = baseLightness + value * audioLightness;
        
        // Efecto de glitch en colores
        const glitchHue = this.glitchIntensity > 0.5 ? 
            (hue + Math.random() * 60 - 30) % 360 : hue;
        
        return `hsl(${glitchHue}, ${saturation}%, ${lightness}%)`;
    }
    
    animate() {
        // Velocidad aumenta con el audio (más fluido)
        const timeSpeed = 0.04 + this.audioLevel * 0.15 + this.peakLevel * 0.1;
        this.time += timeSpeed;
        
        // Obtener nivel de audio
        this.audioLevel = this.getAudioLevel();
        
        // Actualizar historia de audio para efectos de eco
        this.audioHistory.unshift(this.audioLevel);
        this.audioHistory.pop();
        
        // Cambiar patrones automáticamente con el audio
        this.patternTransition += 0.005 + this.audioLevel * 0.02;
        if (this.patternTransition >= 1) {
            this.patternTransition = 0;
            this.patternMode = (this.patternMode + 1) % 6;
        }
        
        // Cambiar set de caracteres ocasionalmente
        this.charSetTransition += 0.002 + this.peakLevel * 0.05;
        if (this.charSetTransition >= 1) {
            this.charSetTransition = 0;
            this.currentCharSet = (this.currentCharSet + 1) % this.charSets.length;
            this.chars = this.charSets[this.currentCharSet];
        }
        
        // Efectos psicodélicos que evolucionan
        this.kaleidoscopeAngle += 0.01 + this.midLevel * 0.05;
        this.spiralIntensity = Math.sin(this.time * 0.1) * this.audioLevel;
        this.warpFactor = this.audioLevel * 0.8 + this.peakLevel * 0.5;
        this.colorShift += this.bassLevel * 5;
        this.glitchIntensity = this.peakLevel > 0.7 ? Math.random() : 0;
        
        // Actualizar estado visual con emojis psicodélicos
        const emojis = ['🌀', '✨', '🔥', '💫', '⚡', '🌈', '👁️', '🎆'];
        const emoji = this.audioLevel > 0.15 ? 
            emojis[Math.floor(this.time * 2) % emojis.length] : '🎵';
        
        if (this.audioLevel > 0.15) {
            this.status.textContent = `${emoji} ¡Viaje psicodélico activado!`;
        } else {
            this.status.textContent = '🎵 Esperando sonido...';
        }
        
        let output = '';
        
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                // Obtener valor de frecuencia específico para esta posición
                const freqValue = this.getFrequencyValue(x, y);
                
                // Generar valor de onda
                const waveValue = this.generateWave(x, y, this.time, this.audioLevel, freqValue);
                
                // Amplificar el valor con el audio para más contraste
                const amplifiedValue = Math.pow(waveValue, 1 - this.audioLevel * 0.5);
                
                // Efecto de posterización para más contraste psicodélico
                const posterized = Math.floor(amplifiedValue * 8) / 8;
                const finalValue = amplifiedValue * 0.7 + posterized * 0.3;
                
                // Seleccionar carácter basado en el valor
                let charIndex = Math.floor(finalValue * (this.chars.length - 1));
                
                // Efecto glitch en caracteres
                if (this.glitchIntensity > 0.5 && Math.random() > 0.95) {
                    charIndex = Math.floor(Math.random() * this.chars.length);
                }
                
                const char = this.chars[charIndex];
                
                // Obtener color
                const color = this.getColor(finalValue, this.audioLevel);
                
                // Efecto de brillo extra en picos
                const glow = this.peakLevel > 0.6 ? 
                    `text-shadow: 0 0 ${5 + this.peakLevel * 15}px currentColor;` : '';
                
                // Agregar carácter con color y efectos
                output += `<span style="color: ${color}; ${glow}">${char}</span>`;
            }
            output += '\n';
        }
        
        this.canvas.innerHTML = output;
        
        requestAnimationFrame(() => this.animate());
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new AudioVisualizer();
});
