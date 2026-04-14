const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const balanceScoreEl = document.getElementById('balanceScore');

let currentScore = 100;

// Triggers for negative eating habits that spawn a challenge
const negativeKeywords = ['burger', 'pizza', 'cake', 'ice cream', 'junk', 'fries', 'fried', 'sugar', 'soda', 'candy', 'cookies', 'cookie'];

function isUnhealthy(text) {
    const lowerText = text.toLowerCase();
    return negativeKeywords.some(keyword => lowerText.includes(keyword));
}

function updateScore(amount) {
    currentScore += amount;
    balanceScoreEl.textContent = currentScore;
    
    // Animate the pill
    const pill = balanceScoreEl.parentElement;
    pill.classList.add('bump');
    setTimeout(() => pill.classList.remove('bump'), 300);
}

function appendUserMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message user-message';
    msgDiv.innerHTML = `
        <div class="avatar user-avatar"><i class="fa-solid fa-user"></i></div>
        <div class="bubble">${text}</div>
    `;
    chatContainer.appendChild(msgDiv);
    scrollToBottom();
}

function appendAIMessage(text, withChallenge = false) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message ai-message';
    
    let bubbleContent = `<div class="bubble">${text}</div>`;
    
    if (withChallenge) {
        bubbleContent = `
            <div class="bubble">
                ${text}
                <div class="challenge-card">
                    <div class="challenge-header">
                        <i class="fa-solid fa-fire"></i> Micro-Challenge
                    </div>
                    <div class="challenge-title">The Hydration Walk</div>
                    <div class="challenge-desc">Drink one large glass of water right now and do 20 jumping jacks or a 5-minute brisk walk. Deal?</div>
                    <div class="challenge-actions">
                        <button class="btn btn-decline" onclick="handleDecline(this)">Skip</button>
                        <button class="btn btn-accept" onclick="handleAccept(this)">I'm in! (+15 Harmony)</button>
                    </div>
                </div>
            </div>
        `;
    }

    msgDiv.innerHTML = `
        <div class="avatar ai-avatar"><i class="fa-solid fa-sparkles"></i></div>
        ${bubbleContent}
    `;
    
    chatContainer.appendChild(msgDiv);
    scrollToBottom();
}

function showTypingIndicator() {
    const id = 'typing-' + Date.now();
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message ai-message';
    msgDiv.id = id;
    msgDiv.innerHTML = `
        <div class="avatar ai-avatar"><i class="fa-solid fa-sparkles"></i></div>
        <div class="bubble typing-indicator">
            <div class="dot"></div><div class="dot"></div><div class="dot"></div>
        </div>
    `;
    chatContainer.appendChild(msgDiv);
    scrollToBottom();
    return id;
}

function removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Global functions for inline HTML event handlers
window.handleAccept = function(btn) {
    const card = btn.closest('.challenge-card');
    card.innerHTML = `
        <div style="text-align: center; padding: 10px; color: var(--success);">
            <i class="fa-solid fa-check-circle" style="font-size: 2rem; margin-bottom: 10px;"></i>
            <div style="font-weight: 600;">Challenge Completed!</div>
            <div style="font-size: 0.85rem; color: var(--text-secondary);">+15 Harmony points added.</div>
        </div>
    `;
    
    // Trigger confetti
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#0ea5e9', '#10b981']
    });

    updateScore(15);
};

window.handleDecline = function(btn) {
    const card = btn.closest('.challenge-card');
    card.innerHTML = `
        <div style="text-align: center; padding: 10px; color: var(--text-secondary);">
            <div style="font-size: 0.9rem;">Challenge Skipped.</div>
            <div style="font-size: 0.8rem;">We'll try again next time!</div>
        </div>
    `;
};

// Main Logic
async function handleSubmission() {
    const text = userInput.value.trim();
    if (!text) return;

    // 1. User Message
    userInput.value = '';
    appendUserMessage(text);

    // 2. Typing Indicator
    const typingId = showTypingIndicator();

    // Simulate network delay
    await new Promise(r => setTimeout(r, 1200 + Math.random() * 800));

    removeTypingIndicator(typingId);

    // 3. AI Response Logic
    if (isUnhealthy(text)) {
        appendAIMessage("Hey, life happens and comfort food is perfectly okay! Let's not stress about it. Instead of feeling guilty, let's balance it out with a quick win. Up for a dopamine micro-challenge?", true);
        // Deduct a tiny bit of score to simulate the 'unhealthy' impact slightly, but emphasize the reward
        updateScore(-5); 
    } else {
        const positives = [
            "That sounds great! Keep up the good work. Your body loves that fuel. 🥗",
            "Awesome choice! You're building solid habits. 💪",
            "Love to hear it. Small healthy choices compound into massive results over time! ✨"
        ];
        const reply = positives[Math.floor(Math.random() * positives.length)];
        appendAIMessage(reply);
        updateScore(5); // Reward good choices
    }
}

sendBtn.addEventListener('click', handleSubmission);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSubmission();
});
