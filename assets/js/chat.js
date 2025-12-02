// chat.js

// Ensure CHAT_CONFIG is accessible or re-defined here, and define chat-specific config
const CHAT_CONFIG = {
    BASE_URL: 'https://api.xavirgin.com',

    CHAT_ENDPOINT: '/api/chat',
    CLIENT_ID_HEADER: 'x-bot-4839271',
    STORAGE_KEYS: {
        CHATBOT_VISITED: 'xavirgin_chatbot_visited',
        USER_INFO_ID: 'xavirgin_user_id',
    },
    WELCOME_MESSAGE: "Hello! I'm Xavirgin Assistant. I can help you with course inquiries, service questions (AI, web development), and portfolio details. How can I assist you today?",
};


/**
 * Helper function to add a message to the chat box.
 */
function addMessage(sender, text, isTypingIndicator = false) {
    const chatBox = document.getElementById('chat-box');
    if (!chatBox) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender.toLowerCase()} animate-fade-in`;

    // Assign a unique ID if it's the indicator for easy removal
    if (isTypingIndicator) {
        msgDiv.id = 'typing-indicator';
        // HTML for the "..." animation (often done with CSS keyframes)
        msgDiv.innerHTML = `<span class="typing-dot">.</span><span class="typing-dot">.</span><span class="typing-dot">.</span>`;
    } else {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const formattedText = text.replace(urlRegex, '<a href="$1" target="_blank" style="color: inherit; text-decoration: underline;">$1</a>');
        msgDiv.innerHTML = formattedText;
    }

    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

/**
 * Inserts the typing indicator element into the chat box.
 */
function insertTypingIndicator() {
    removeTypingIndicator(); // Ensure only one exists
    addMessage('Bot', '', true); // Pass true to activate the typing indicator logic
}

/**
 * Removes the typing indicator element from the chat box.
 */
function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}


/**
 * Executes a fetch call to the backend API, including the custom client-id header.
 */
async function apiCall(routePath, payload) {
    const endpoint = CHAT_CONFIG.BASE_URL + routePath;
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'client-id': CHAT_CONFIG.CLIENT_ID_HEADER,
            },
            body: JSON.stringify(payload)
        });

        // parse JSON first
        const responseData = await response.json();

        if (!response.ok) {
            // return error message from backend if provided
            return { success: false, error: responseData.error || `API call failed with status: ${response.status}` };
        }

        // normal success response
        return responseData;

    } catch (error) {
        console.error("API Error:", error);
        return { success: false, error: error.message };
    }
}


/**
 * Handles the main chat interaction by calling the Gemini API endpoint.
 */
async function getChatbotReply(message) {
    try {
        const payload = {
            message: message,
            userInfoId: localStorage.getItem(CHAT_CONFIG.STORAGE_KEYS.USER_INFO_ID) || 'anonymous_user',
            clientId: 'contact@xavirgin.com'
        };

        const data = await apiCall(CHAT_CONFIG.CHAT_ENDPOINT, payload);

        if (data.success && data.reply) {
            addMessage('Bot', data.reply);
        } else {
            addMessage('Bot', `Sorry, I received an unclear response: ${data.error || 'Unknown error'}. Please try again.`);
        }

    } catch (error) {
        addMessage('Bot', "I'm having trouble connecting to the chat service right now.");
    }
}


/**
 * Manages the UI state (input control only, loading is handled by the indicator).
 * @param {boolean} isLoading True to show loading, false to hide.
 */
function setChatLoadingState(isLoading) {
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');

    // We no longer toggle the old #loading div, but we still disable controls

    if (isLoading) {
        if (userInput) userInput.disabled = true;
        if (sendBtn) sendBtn.disabled = true;
    } else {
        if (userInput) userInput.disabled = false;
        if (sendBtn) sendBtn.disabled = false;
        if (userInput) userInput.focus();
    }
}


/**
 * Initializes all chatbot widget event listeners and auto-open logic.
 */
function initializeChatbot() {

    const chatContainer = document.getElementById('chat-container');
    const chatToggle = document.getElementById('chat-toggle');
    const chatClose = document.getElementById('chat-close');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const chatBox = document.getElementById('chat-box');

    if (!chatContainer || !chatToggle || !userInput || !sendBtn || !chatBox) {
        console.error("Chatbot elements not found in DOM during initialization. Check HTML IDs.");
        return;
    }

    // --- 1. Toggle Handlers ---
    chatToggle.addEventListener('click', () => {
        chatContainer.style.display = chatContainer.style.display === 'flex' ? 'none' : 'flex';

        if (chatContainer.style.display === 'flex') {
            userInput.focus();
        }
    });
    chatClose.addEventListener('click', () => chatContainer.style.display = 'none');


    // --- 2. Chat Send Handlers (Trigger inline indicator) ---
    sendBtn.addEventListener('click', () => {
        const question = userInput.value.trim();
        if (!question) return;

        addMessage('User', question);
        userInput.value = '';

        // FIX: Use a zero-timeout wrapper for reliable UI update
        setTimeout(async () => {
            // 1. Set input controls disabled
            setChatLoadingState(true);

            // 2. INSERT the modern typing indicator INTO the chat box
            insertTypingIndicator();

            // 3. Await the response from the chatbot
            await getChatbotReply(question);

            // 4. REMOVE the typing indicator
            removeTypingIndicator();

            // 5. Hide loading state and re-enable controls
            setChatLoadingState(false);
        }, 0);
    });

    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !sendBtn.disabled) {
            sendBtn.click();
        }
    });

    // --- 3. Auto-open logic and initial message ---
    const hasVisited = localStorage.getItem(CHAT_CONFIG.STORAGE_KEYS.CHATBOT_VISITED);

    chatContainer.style.display = 'none';
    setChatLoadingState(false);

    if (!hasVisited) {
        chatContainer.style.display = 'flex';

        setTimeout(() => {
            addMessage('Bot', CHAT_CONFIG.WELCOME_MESSAGE);
            userInput.focus();
        }, 500);

        localStorage.setItem(CHAT_CONFIG.STORAGE_KEYS.CHATBOT_VISITED, 'true');
    } else if (chatBox.children.length === 0) {
        addMessage('Bot', "Welcome back! How can I assist you with Xavirgin's services today?");
    }
}
