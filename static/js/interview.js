/**
 * interview.js - Core Logic for Camera, Mic, and AI HR Interaction
 */

const socket = io();
const chatLog = document.getElementById('chat-log');
const recordBtn = document.getElementById('record-btn');
const finishBtn = document.getElementById('finish-btn');
const videoElement = document.getElementById('videoElement');

// Get the role from the URL parameters
const urlParams = new URLSearchParams(window.location.search);
const currentRole = urlParams.get('role') || "Software Engineer";

// --- 1. INITIALIZE CAMERA & MIC ---
async function setupCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 1280, height: 720 }, 
            audio: true 
        });
        if (videoElement) {
            videoElement.srcObject = stream;
        }
    } catch (err) {
        console.warn("Media devices access warning:", err);
        // Fallback or notification
    }
}

// --- 2. SPEECH RECOGNITION SETUP (Web Speech API) ---
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isRecording = false;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        isRecording = true;
        if (recordBtn) {
            recordBtn.classList.remove('bg-blue-600', 'hover:bg-blue-500');
            recordBtn.classList.add('bg-red-600', 'animate-pulse');
        }
    };

    recognition.onend = () => {
        isRecording = false;
        if (recordBtn) {
            recordBtn.classList.remove('bg-red-600', 'animate-pulse');
            recordBtn.classList.add('bg-blue-600', 'hover:bg-blue-500');
        }
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript.trim()) {
            addMessage("You", transcript, "user-msg");
            
            // Emit data to backend
            socket.emit('user_answer', {
                text: transcript,
                role: currentRole
            });
        }
    };

    recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        isRecording = false;
        if (recordBtn) {
            recordBtn.classList.remove('bg-red-600', 'animate-pulse');
            recordBtn.classList.add('bg-blue-600', 'hover:bg-blue-500');
        }
    };
} else {
    alert("Speech Recognition is not supported in this browser. Please use Google Chrome.");
}

function startListening() {
    if (!recognition || isRecording) return;
    try {
        recognition.start();
    } catch (e) {
        console.error("Failed to start recognition:", e);
    }
}

function stopListening() {
    if (!recognition || !isRecording) return;
    try {
        recognition.stop();
    } catch (e) {
        console.error("Failed to stop recognition:", e);
    }
}

// Mouse and Touch Event Listeners for Hold to Speak
if (recordBtn) {
    recordBtn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        startListening();
    });
    recordBtn.addEventListener('mouseup', (e) => {
        e.preventDefault();
        stopListening();
    });
    recordBtn.addEventListener('mouseleave', () => {
        if (isRecording) stopListening();
    });
    recordBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        startListening();
    });
    recordBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        stopListening();
    });
}

// --- 3. AI HR RESPONSES ---
socket.on('hr_question', (data) => {
    addMessage("AI HR", data.text, "hr-msg");
    speakText(data.text);
});

function speakText(text) {
    if (!('speechSynthesis' in window)) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
        const preferredVoice = voices.find(v => v.name.includes("Google US English") || v.lang === 'en-US');
        if (preferredVoice) utterance.voice = preferredVoice;
    }
    
    window.speechSynthesis.speak(utterance);
}

// --- 4. UTILS ---
function addMessage(sender, text, className) {
    if (!chatLog) return;
    const msgDiv = document.createElement('div');
    const isHr = sender === "AI HR";
    msgDiv.className = isHr 
        ? "bg-blue-500/10 p-4 rounded-2xl rounded-tl-none border border-blue-500/20" 
        : "bg-white/10 p-4 rounded-2xl rounded-tr-none border border-white/20 self-end text-right";
    
    msgDiv.innerHTML = `
        <p class="text-sm ${isHr ? 'text-blue-400' : 'text-purple-300'} font-bold mb-1">${sender}</p>
        <p class="text-gray-200">${text}</p>
    `;
    chatLog.appendChild(msgDiv);
    chatLog.scrollTop = chatLog.scrollHeight;
}

// --- 5. FINISH & REPORT ---
if (finishBtn) {
    finishBtn.onclick = () => {
        if (confirm("Are you sure you want to end the interview and generate your performance report?")) {
            socket.emit('generate_report', { role: currentRole });
            addMessage("System", "Analyzing your performance... please wait.", "system-msg");
        }
    };
}

socket.on('final_report', (data) => {
    // Store JSON in session to display on report.html
    sessionStorage.setItem('last_report', typeof data === 'string' ? data : JSON.stringify(data));
    sessionStorage.setItem('last_role', currentRole);
    window.location.href = `/report?role=${encodeURIComponent(currentRole)}`;
});

// Initialize on load
setupCamera();