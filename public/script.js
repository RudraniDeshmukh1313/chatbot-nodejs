/* ==========================================
   AI Assistant
   script.js
   PART 1
========================================== */

// ==============================
// DOM Elements
// ==============================

const chatBox = document.getElementById("chat-box");
const input = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const clearBtn = document.getElementById("clear-chat");
const newChatBtn = document.getElementById("new-chat");
const searchInput = document.getElementById("search-chat");
const historyList = document.getElementById("chat-history");
const typingIndicator = document.getElementById("typing-indicator");
const welcome = document.getElementById("welcome");

// ==============================
// Variables
// ==============================

let conversations = [];
let currentConversation = [];
let isTyping = false;

// ==============================
// Load Conversations
// ==============================

function loadConversations() {

    const saved = localStorage.getItem("ai_conversations");

    if(saved){

        conversations = JSON.parse(saved);

    }

    renderHistory();

}

// ==============================
// Save Conversations
// ==============================

function saveConversations(){

    localStorage.setItem(
        "ai_conversations",
        JSON.stringify(conversations)
    );

}

// ==============================
// Welcome Screen
// ==============================

function hideWelcome(){

    if(welcome){

        welcome.style.display = "none";

    }

}

function showWelcome(){

    if(chatBox.children.length === 1){

        welcome.style.display = "block";

    }

}

// ==============================
// Auto Scroll
// ==============================

function scrollBottom(){

    chatBox.scrollTop = chatBox.scrollHeight;

}

// ==============================
// Auto Resize Textarea
// ==============================

input.addEventListener("input",()=>{

    input.style.height="auto";

    input.style.height=input.scrollHeight+"px";

});

// ==============================
// Keyboard
// ==============================

input.addEventListener("keydown",(e)=>{

    if(e.key==="Enter" && !e.shiftKey){

        e.preventDefault();

        sendMessage();

    }

});

// ==============================
// Typing Indicator
// ==============================

function showTyping(){

    isTyping = true;

    typingIndicator.classList.remove("hidden");

    scrollBottom();

}

function hideTyping(){

    isTyping = false;

    typingIndicator.classList.add("hidden");

}

// ==============================
// Time
// ==============================

function getTime(){

    return new Date().toLocaleTimeString([],{

        hour:"2-digit",

        minute:"2-digit"

    });

}

// ==============================
// Message Bubble
// ==============================

function createMessage(text,type){

    hideWelcome();

    const message=document.createElement("div");

    message.className=`message ${type}`;

    const content=document.createElement("div");

    content.className="message-content";

    content.textContent=text;

    const time=document.createElement("span");

    time.className="message-time";

    time.textContent=getTime();

    message.appendChild(content);

    message.appendChild(time);

    chatBox.appendChild(message);

    scrollBottom();

    return content;

}

// ==============================
// AI Typing Effect
// ==============================

async function typeMessage(element,text){

    element.textContent="";

    for(let i=0;i<text.length;i++){

        element.textContent+=text.charAt(i);

        scrollBottom();

        await new Promise(resolve=>setTimeout(resolve,12));

    }

}

// ==============================
// Buttons
// ==============================

sendBtn.addEventListener("click",sendMessage);

clearBtn.addEventListener("click",()=>{

    chatBox.innerHTML="";

    chatBox.appendChild(welcome);

    welcome.style.display="block";

    currentConversation=[];

});

newChatBtn.addEventListener("click",()=>{

    if(currentConversation.length){

        conversations.unshift([...currentConversation]);

        saveConversations();

    }

    currentConversation=[];

    chatBox.innerHTML="";

    chatBox.appendChild(welcome);

    welcome.style.display="block";

    renderHistory();

});

// ======================================
// END OF PART 1
// ======================================
/* ==========================================
   AI Assistant
   script.js
   PART 2
========================================== */

// ==============================
// Send Message
// ==============================

async function sendMessage(){

    const text=input.value.trim();

    if(!text || isTyping) return;

    input.value="";
    input.style.height="56px";

    currentConversation.push({
        role:"user",
        text,
        time:getTime()
    });

    createMessage(text,"user");

    showTyping();

    try{

        const response=await fetch("/chat",{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                message:text
            })

        });

        const data=await response.json();

        hideTyping();

        const botBubble=createMessage("","bot");

        await typeMessage(botBubble,data.reply);

        currentConversation.push({

            role:"assistant",

            text:data.reply,

            time:getTime()

        });

        scrollBottom();

    }

    catch(error){

        hideTyping();

        createMessage(

            "⚠ Unable to connect to the server.",

            "bot"

        );

        console.error(error);

    }

}

// ==============================
// Conversation History
// ==============================

function renderHistory(){

    historyList.innerHTML="";

    if(conversations.length===0){

        const item=document.createElement("li");

        item.textContent="No conversations";

        historyList.appendChild(item);

        return;

    }

    conversations.forEach((conversation,index)=>{

        const item=document.createElement("li");

        const firstUserMessage=conversation.find(

            msg=>msg.role==="user"

        );

        if(firstUserMessage){

            item.textContent=
                firstUserMessage.text.length>30
                ? firstUserMessage.text.substring(0,30)+"..."
                : firstUserMessage.text;

        }else{

            item.textContent="Conversation";

        }

        item.onclick=()=>{

            openConversation(index);

        };

        historyList.appendChild(item);

    });

}

// ==============================
// Open Conversation
// ==============================

function openConversation(index){

    currentConversation=[

        ...conversations[index]

    ];

    chatBox.innerHTML="";

    hideWelcome();

    currentConversation.forEach(msg=>{

        const bubble=createMessage(

            msg.text,

            msg.role==="assistant"

            ? "bot"

            : "user"

        );

        bubble.parentElement
              .querySelector(".message-time")
              .textContent=msg.time;

    });

}

// ==============================
// Search Conversations
// ==============================

searchInput.addEventListener(

    "input",

    ()=>{

        const value=

            searchInput.value
            .toLowerCase();

        [...historyList.children].forEach(item=>{

            item.style.display=

                item.textContent
                    .toLowerCase()
                    .includes(value)

                    ? "block"

                    : "none";

        });

    }

);

// ======================================
// END OF PART 2
// ======================================
/* ==========================================
   AI Assistant
   script.js
   PART 3
========================================== */

// ==============================
// Persist Current Conversation
// ==============================

function saveCurrentConversation() {

    if (currentConversation.length === 0) return;

    const existingIndex = conversations.findIndex(conv => {

        if (conv.length !== currentConversation.length) return false;

        return JSON.stringify(conv) === JSON.stringify(currentConversation);

    });

    if (existingIndex !== -1) {

        conversations[existingIndex] = [...currentConversation];

    } else {

        conversations.unshift([...currentConversation]);

    }

    saveConversations();
    renderHistory();

}

// ==============================
// Better Clear Chat
// ==============================

clearBtn.addEventListener("click", () => {

    if (!confirm("Clear the current conversation?")) return;

    currentConversation = [];

    chatBox.innerHTML = "";

    chatBox.appendChild(welcome);

    welcome.style.display = "block";

});

// ==============================
// Theme Toggle
// ==============================

const themeBtn = document.getElementById("theme-btn");

let currentTheme =
    localStorage.getItem("theme") || "dark";

applyTheme(currentTheme);

themeBtn.addEventListener("click", () => {

    currentTheme =
        currentTheme === "dark"
            ? "light"
            : "dark";

    applyTheme(currentTheme);

});

function applyTheme(theme) {

    document.body.classList.toggle(

        "light",

        theme === "light"

    );

    localStorage.setItem("theme", theme);

    themeBtn.textContent =

        theme === "dark"

        ? "☀ Light"

        : "🌙 Dark";

}

// ==============================
// Copy AI Message
// ==============================

chatBox.addEventListener("click", async (e) => {

    if (!e.target.classList.contains("message")) return;

    const content =

        e.target.querySelector(".message-content");

    if (!content) return;

    try {

        await navigator.clipboard.writeText(

            content.textContent

        );

        const oldText = content.textContent;

        content.textContent = "✓ Copied";

        setTimeout(() => {

            content.textContent = oldText;

        }, 900);

    }

    catch (err) {

        console.error(err);

    }

});

// ==============================
// Save After Every AI Reply
// ==============================

const originalTypeMessage = typeMessage;

typeMessage = async function(element, text){

    await originalTypeMessage(element, text);

    saveCurrentConversation();

};

// ======================================
// END OF PART 3
// ======================================
/* ==========================================
   AI Assistant
   script.js
   PART 4
========================================== */

// ==============================
// Voice Input (Speech Recognition)
// ==============================

const voiceBtn = document.getElementById("voice-btn");

if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    voiceBtn.addEventListener("click", () => {

        recognition.start();

        voiceBtn.textContent = "🎙";

    });

    recognition.onresult = (event) => {

        input.value =
            event.results[0][0].transcript;

        input.dispatchEvent(new Event("input"));

        voiceBtn.textContent = "🎤";

    };

    recognition.onerror = () => {

        voiceBtn.textContent = "🎤";

    };

    recognition.onend = () => {

        voiceBtn.textContent = "🎤";

    };

} else {

    voiceBtn.disabled = true;
    voiceBtn.title = "Voice input not supported";

}

// ==============================
// Placeholder Attachment Button
// ==============================

const attachBtn =
    document.getElementById("attach-btn");

attachBtn.addEventListener("click", () => {

    alert(
        "File attachments will be added in the next version."
    );

});

// ==============================
// Restore Last Conversation
// ==============================

function restoreLatestConversation() {

    if (conversations.length === 0) {

        showWelcome();

        return;

    }

    openConversation(0);

}

// ==============================
// Escape Key Clears Input
// ==============================

document.addEventListener("keydown", (e) => {

    if (e.key === "Escape") {

        input.value = "";

        input.style.height = "56px";

    }

});

// ==============================
// Initial App Load
// ==============================

window.addEventListener("load", () => {

    loadConversations();

    restoreLatestConversation();

    input.focus();

});

// ==============================
// Safety Check
// ==============================

window.addEventListener("beforeunload", () => {

    saveCurrentConversation();

});

// ==============================
// Console Banner
// ==============================

console.log(
`
====================================
 AI Assistant
 Internship Project
 Built with Node.js + Express
====================================
`
);

// ======================================
// END OF FILE
// ======================================
/* ==========================================
   AI Assistant
   script.js
   PART 5
========================================== */

// ==============================
// Markdown Formatter
// ==============================

function formatMessage(text){

    return text

        // Code block
        .replace(/```([\s\S]*?)```/g,
        '<pre><code>$1</code></pre>')

        // Inline code
        .replace(/`([^`]+)`/g,
        '<code>$1</code>')

        // Bold
        .replace(/\*\*(.*?)\*\*/g,
        '<strong>$1</strong>')

        // Italic
        .replace(/\*(.*?)\*/g,
        '<em>$1</em>')

        // Line breaks
        .replace(/\n/g,"<br>");

}

// ==============================
// Replace Bot Bubble Renderer
// ==============================

const oldCreateMessage = createMessage;

createMessage = function(text,type){

    hideWelcome();

    const message = document.createElement("div");

    message.className = `message ${type}`;

    const content = document.createElement("div");

    content.className = "message-content";

    if(type==="bot"){

        content.innerHTML = formatMessage(text);

    }else{

        content.textContent = text;

    }

    const footer = document.createElement("div");

    footer.className="message-footer";

    const time=document.createElement("span");

    time.className="message-time";

    time.textContent=getTime();

    footer.appendChild(time);

    if(type==="bot"){

        const copy=document.createElement("button");

        copy.className="copy-btn";

        copy.innerHTML="📋";

        copy.title="Copy";

        copy.onclick=async()=>{

            await navigator.clipboard.writeText(text);

            copy.innerHTML="✓";

            setTimeout(()=>{

                copy.innerHTML="📋";

            },900);

        };

        footer.appendChild(copy);

    }

    message.appendChild(content);

    message.appendChild(footer);

    chatBox.appendChild(message);

    scrollBottom();

    return content;

};

// ==============================
// Welcome Suggestions
// ==============================

function addSuggestions(){

    if(document.getElementById("suggestions")) return;

    const box=document.createElement("div");

    box.id="suggestions";

    box.className="suggestions";

    const prompts=[

        "Explain JavaScript Closures",

        "Build a React Portfolio",

        "Write a Resume Summary",

        "Explain Node.js"

    ];

    prompts.forEach(prompt=>{

        const btn=document.createElement("button");

        btn.className="suggestion-btn";

        btn.textContent=prompt;

        btn.onclick=()=>{

            input.value=prompt;

            sendMessage();

        };

        box.appendChild(btn);

    });

    welcome.appendChild(box);

}

addSuggestions();

// ======================================
// END OF PART 5
// ======================================
/* ==========================================
   AI Assistant
   script.js
   PART 6
========================================== */

// ==============================
// Regenerate Last AI Response
// ==============================

let lastUserPrompt = "";

const originalSendMessage = sendMessage;

sendMessage = async function(){

    lastUserPrompt = input.value.trim();

    await originalSendMessage();

};

// Create regenerate button in header
const regenerateBtn = document.createElement("button");

regenerateBtn.className = "clear-btn";
regenerateBtn.textContent = "Regenerate";

document.querySelector(".header").appendChild(regenerateBtn);

regenerateBtn.addEventListener("click", async ()=>{

    if(!lastUserPrompt){

        alert("No prompt available.");

        return;

    }

    input.value = lastUserPrompt;

    await sendMessage();

});

// ==============================
// Like / Dislike Buttons
// ==============================

function attachFeedbackButtons(){

    const bots = document.querySelectorAll(".bot");

    bots.forEach(message=>{

        if(message.querySelector(".feedback")) return;

        const wrapper = document.createElement("div");

        wrapper.className = "feedback";

        const like = document.createElement("button");
        like.textContent = "👍";

        const dislike = document.createElement("button");
        dislike.textContent = "👎";

        like.onclick = ()=>{

            like.disabled = true;
            dislike.disabled = true;

            console.log("Liked response");

        };

        dislike.onclick = ()=>{

            like.disabled = true;
            dislike.disabled = true;

            console.log("Disliked response");

        };

        wrapper.appendChild(like);
        wrapper.appendChild(dislike);

        message.appendChild(wrapper);

    });

}

// ==============================
// Observe New Messages
// ==============================

const observer = new MutationObserver(()=>{

    attachFeedbackButtons();

});

observer.observe(chatBox,{
    childList:true
});

// ==============================
// Message Statistics
// ==============================

function conversationStats(){

    let chars = 0;
    let words = 0;

    currentConversation.forEach(msg=>{

        chars += msg.text.length;

        words += msg.text
            .trim()
            .split(/\s+/).length;

    });

    console.log(
        `Conversation: ${words} words | ${chars} characters`
    );

}

// ==============================
// Better Search
// ==============================

searchInput.addEventListener("keydown",(e)=>{

    if(e.key==="Escape"){

        searchInput.value="";

        renderHistory();

    }

});

// ==============================
// Save Stats Before Closing
// ==============================

window.addEventListener("beforeunload",()=>{

    conversationStats();

});

// ==============================
// Welcome Tips Rotation
// ==============================

const tips=[

    "💡 Tip: Press Shift + Enter for a new line.",

    "⚡ Tip: Click an AI message to copy it.",

    "🎤 Tip: Try voice input if your browser supports it.",

    "🧠 Tip: Your conversations are saved automatically."

];

let tipIndex=0;

setInterval(()=>{

    const p = welcome.querySelector("p");

    if(!p) return;

    tipIndex++;

    if(tipIndex>=tips.length){

        tipIndex=0;

    }

    p.textContent=tips[tipIndex];

},7000);

// ==============================
// Final Startup
// ==============================

window.addEventListener("load",()=>{

    attachFeedbackButtons();

    console.log("AI Assistant Ready 🚀");

});

/* ==========================================
   END OF PART 6
========================================== */