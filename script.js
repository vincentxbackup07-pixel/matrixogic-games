// --- STATE ---
let hp = 3;
let score = 0;
let timeLeft = 10;
let timerInterval;
let currentLogicAns;
let audioCtx;
let musicInterval;

// --- AUDIO SYSTEM ---
function initAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function playSound(freq, type, duration, volume = 0.1) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function startMusic() {
    if (!audioCtx) return;
    stopMusic();
    const notes = [220, 261, 293, 329, 392, 329, 293, 261];
    let step = 0;
    musicInterval = setInterval(() => {
        const freq = notes[step % notes.length];
        playSound(freq, 'square', 0.15, 0.02);
        if (step % 4 === 0) playSound(80, 'triangle', 0.1, 0.05);
        step++;
    }, 200);
}

function stopMusic() {
    if (musicInterval) clearInterval(musicInterval);
}

const sfx = {
    correct: () => {
        playSound(600, 'sine', 0.1, 0.1);
        setTimeout(() => playSound(900, 'sine', 0.2, 0.1), 50);
    },
    wrong: () => {
        playSound(150, 'sawtooth', 0.3, 0.1);
        setTimeout(() => playSound(100, 'sawtooth', 0.4, 0.1), 150);
    },
    click: () => playSound(400, 'square', 0.05, 0.05),
    type: () => playSound(Math.random() * 50 + 400, 'square', 0.03, 0.02),
    tick: () => playSound(1000, 'square', 0.05, 0.02),
    dissolve: () => {
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const freq = 800 - (i * 35);
                playSound(freq, 'sine', 0.1, 0.03);
            }, i * 100);
        }
    }
};

// --- UI HELPERS ---
function toggleCredits(show) {
    sfx.click();
    const ui = document.getElementById('credits-ui');
    ui.classList.toggle('hidden', !show);
    if (show) {
        const scroll = ui.querySelector('.credits-scroll');
        scroll.style.animation = 'none';
        scroll.offsetHeight; // trigger reflow
        scroll.style.animation = 'scrollCredits 30s linear forwards';
    }
}

function toggleTrivia(show) {
    sfx.click();
    const ui = document.getElementById('trivia-ui');
    ui.classList.toggle('hidden', !show);
    if (show) {
        ui.scrollTop = 0; // Reset scroll to top
    }
}

// --- STORY DATA ---
const story = {
    0: { 
        name: "Trinity", 
        img: "https://i.postimg.cc/vTbz5TYj/ไม_ม_ช_อ_312_20260215230055.png", 
        text: "นีโอ... คุณเคยรู้สึกไหมว่าโลกนี้มันมีอะไรบางอย่างที่ 'ไม่สมเหตุสมผล'? เหมือนสมการที่หาคำตอบไม่ได้...", 
        choices: [
            { text: "ใช่... ผมรู้สึกว่าทุกอย่างมันคือโปรแกรม", next: 1 },
            { text: "คุณกำลังพูดเรื่องอะไร? ผมแค่คนธรรมดา", next: 2 }
        ] 
    },
    1: { 
        name: "Trinity", 
        img: "https://i.postimg.cc/vTbz5TYj/ไม_ม_ช_อ_312_20260215230055.png", 
        text: "ถูกต้อง... Matrix คือระบบที่ถูกสร้างขึ้นจากตรรกะที่บิดเบี้ยว และตอนนี้ Agent Smith กำลังใช้รหัสตรรกะวิบัติเพื่อทำลายจิตใจผู้คน", 
        choices: [{ text: "แล้วผมต้องทำยังไง?", next: 3 }] 
    },
    2: { 
        name: "Trinity", 
        img: "https://i.postimg.cc/vTbz5TYj/ไม_ม_ช_อ_312_20260215230055.png", 
        text: "เลิกโกหกตัวเองได้แล้ว! คุณคือ 'The One' ที่ครูปัณฑิตาเคยทำนายไว้ คุณมีพลังที่จะมองทะลุตัวเชื่อมตรรกะทุกอย่างในโลกนี้", 
        choices: [{ text: "ครูปัณฑิตา!? ตกลง... ผมจะช่วย", next: 3 }] 
    },
    3: { 
        name: "Morpheus", 
        img: "https://i.postimg.cc/02ZtdYJp/1771171064454_removebg_preview.png", 
        text: "ยินดีที่ได้พบ นีโอ... ผมมีเวลาไม่มาก ระบบกำลังจะ Reboot ตัวเอง คุณต้องใช้ความรู้ตรรกศาสตร์ถอดรหัส Matrix ก่อนที่ทุกอย่างจะสายเกินไป", 
        choices: [{ text: "ส่งรหัสมาเลย ผมพร้อมแล้ว", next: 4 }] 
    },
    4: { 
        name: "Morpheus", 
        img: "https://i.postimg.cc/HkhBFTzM/1771171078073_removebg_preview.png", 
        text: "นี่คือโอกาสสุดท้าย... ยาสีน้ำเงิน: คุณจะตื่นขึ้นมาในโลกที่แสนธรรมดาและลืมความจริงไปหมดสิ้น... ยาสีแดง: คุณจะได้เห็นว่าแดนมหัศจรรย์นั้นลึกซึ้งเพียงใด", 
        showPills: true, 
        choices: [] 
    }
};

function startStory() {
    sfx.click();
    document.getElementById('menu-ui').classList.add('hidden');
    document.getElementById('game-stage').classList.remove('hidden');
    document.getElementById('story-ui').classList.remove('hidden');
    document.getElementById('char-hero').classList.add('float-anim');
    renderStory(0);
}

function renderStory(id) {
    const data = story[id];
    const textEl = document.getElementById('dialogue-text');
    const choiceBox = document.getElementById('choices-box');
    const pillBox = document.getElementById('pill-container');
    const npcImg = document.getElementById('char-npc');
    
    document.getElementById('speaker-name').innerText = data.name;
    npcImg.src = data.img;
    npcImg.classList.remove('hidden');
    npcImg.classList.add('fade-in');
    pillBox.classList.add('hidden');
    choiceBox.innerHTML = '';
    
    let i = 0;
    textEl.innerText = '';
    clearInterval(window.typeInterval);
    window.typeInterval = setInterval(() => {
        if (i < data.text.length) {
            textEl.innerText += data.text.charAt(i);
            if (i % 2 === 0) sfx.type();
            i++;
        } else {
            clearInterval(window.typeInterval);
            data.choices.forEach(c => {
                const btn = document.createElement('button');
                btn.className = 'choice-btn fade-in';
                btn.innerText = `> ${c.text}`;
                btn.onclick = () => { sfx.click(); renderStory(c.next); };
                choiceBox.appendChild(btn);
            });
            if (data.showPills) {
                setTimeout(() => {
                    pillBox.classList.remove('hidden');
                    pillBox.classList.add('fade-in');
                }, 300);
            }
        }
    }, 35);
}

// --- GAME LOGIC ---
function choosePill(color) {
    sfx.click();
    document.getElementById('pill-container').classList.add('hidden');
    document.getElementById('story-ui').classList.add('hidden');
    document.getElementById('game-stage').classList.add('hidden');
    
    if (color === 'blue') {
        document.getElementById('blue-pill-ui').classList.remove('hidden');
    } else {
        startGame();
    }
}

function startGame() {
    document.getElementById('game-stage').classList.remove('hidden');
    document.getElementById('game-ui').classList.remove('hidden');
    document.getElementById('game-stage').classList.add('in-game');
    document.getElementById('char-npc').classList.add('hidden');
    hp = 3; score = 0;
    updateHUD();
    startMusic();
    nextQuestion();
}

function updateHUD() {
    const container = document.getElementById('hp-container');
    container.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        const img = document.createElement('img');
        img.src = "https://i.postimg.cc/4y4hPhDZ/1771172593418_removebg_preview.png";
        img.className = 'heart' + (i >= hp ? ' lost' : '');
        container.appendChild(img);
    }
    document.getElementById('score').innerText = score;
}

function nextQuestion() {
    const p = Math.random() > 0.5;
    const q = Math.random() > 0.5;
    const ops = ['∧', '∨', '→', '↔'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    
    document.getElementById('p-val').innerText = p ? 'T' : 'F';
    document.getElementById('q-val').innerText = q ? 'T' : 'F';
    document.getElementById('op-val').innerText = op;
    
    if (op === '∧') currentLogicAns = p && q;
    else if (op === '∨') currentLogicAns = p || q;
    else if (op === '→') currentLogicAns = !p || q;
    else if (op === '↔') currentLogicAns = p === q;
    
    timeLeft = 10;
    updateTimer();
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimer();
        if (timeLeft <= 3 && timeLeft > 0) sfx.tick();
        if (timeLeft <= 0) checkAnswer(null);
    }, 1000);
}

function updateTimer() {
    const t = document.getElementById('timer');
    t.innerText = timeLeft + 's';
    t.style.color = timeLeft <= 3 ? '#ff0055' : 'white';
}

function checkAnswer(ans) {
    clearInterval(timerInterval);
    const overlay = document.getElementById('feedback-overlay');
    
    if (ans === currentLogicAns) {
        score++;
        sfx.correct();
        overlay.style.background = 'rgba(0, 255, 65, 0.4)';
    } else {
        hp--;
        sfx.wrong();
        overlay.style.background = 'rgba(255, 0, 0, 0.4)';
        document.body.classList.add('shake');
        setTimeout(() => document.body.classList.remove('shake'), 500);
    }
    
    overlay.style.opacity = 1;
    setTimeout(() => overlay.style.opacity = 0, 300);
    updateHUD();
    
    setTimeout(() => {
        if (hp <= 0) endGame(false);
        else if (score >= 20) endGame(true);
        else nextQuestion();
    }, 600);
}

function endGame(win) {
    stopMusic();
    
    if (!win) {
        // Dissolve effect for hero death
        const hero = document.getElementById('char-hero');
        hero.classList.add('dissolve');
        sfx.dissolve();
        
        setTimeout(() => {
            document.getElementById('game-ui').classList.add('hidden');
            document.getElementById('end-ui').classList.remove('hidden');
            document.getElementById('game-stage').classList.remove('in-game');
            document.getElementById('game-stage').classList.add('hidden');
        }, 2000);
    } else {
        document.getElementById('game-ui').classList.add('hidden');
        document.getElementById('end-ui').classList.remove('hidden');
        document.getElementById('game-stage').classList.remove('in-game');
        document.getElementById('game-stage').classList.add('hidden');
    }
    
    const title = document.getElementById('end-title');
    title.innerText = win ? "MISSION ACCOMPLISHED" : "SYSTEM OVERLOADED";
    title.style.color = win ? "var(--matrix-green)" : "#ff0055";
    document.getElementById('end-desc').innerText = win ? 
        `ยินดีด้วย นีโอ! คุณถอดรหัส Matrix ได้สำเร็จ (${score}/20)` : 
        `คุณล้มเหลว... ตรรกะวิบัติเข้าควบคุมจิตใจคุณแล้ว คะแนนของคุณคือ ${score}`;
}

// --- MATRIX RAIN ---
function createRain() {
    const container = document.getElementById('matrix-rain');
    const cols = Math.floor(window.innerWidth / 25);
    for (let i = 0; i < cols; i++) {
        const drop = document.createElement('div');
        drop.style.position = 'absolute';
        drop.style.left = (i * 25) + 'px';
        drop.style.top = Math.random() * -200 + 'px';
        drop.style.color = '#00ff41';
        drop.style.fontSize = '18px';
        drop.innerText = '1';
        container.appendChild(drop);
        animateDrop(drop);
    }
}

function animateDrop(el) {
    let top = parseFloat(el.style.top);
    const speed = 1.5 + Math.random() * 3.5;
    function step() {
        top += speed;
        if (top > window.innerHeight) top = -50;
        el.style.top = top + 'px';
        if (Math.random() > 0.9) el.innerText = Math.random() > 0.5 ? '1' : '0';
        requestAnimationFrame(step);
    }
    step();
}

window.onload = createRain;