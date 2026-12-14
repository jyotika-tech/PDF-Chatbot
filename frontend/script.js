// ==========================================
// PDF CHATBOT — MULTI-DOCUMENT JAVASCRIPT
// ==========================================

// DOM ELEMENTS

const nameModal = document.getElementById("nameModal");
const nameInput = document.getElementById("nameInput");
const saveNameBtn = document.getElementById("saveNameBtn");

const brandName = document.getElementById("brandName");
const profileName = document.getElementById("profileName");
const avatar = document.getElementById("avatar");
const welcomeName = document.getElementById("welcomeName");

const welcomeScreen = document.getElementById("welcomeScreen");
const chatScreen = document.getElementById("chatScreen");

const pdfInput = document.getElementById("pdfInput");
const browseBtn = document.getElementById("browseBtn");
const uploadBox = document.getElementById("uploadBox");

const documentName = document.getElementById("documentName");
const documentStatus = document.getElementById("documentStatus");

const chatMessages = document.getElementById("chatMessages");
const questionInput = document.getElementById("questionInput");
const sendBtn = document.getElementById("sendBtn");

const newChatBtn = document.getElementById("newChatBtn");
const toast = document.getElementById("toast");


// ==========================================
// APP VARIABLES
// ==========================================

let userName = localStorage.getItem("pdfChatbotUser") || "";

let uploadedPDF = false;
let isSending = false;

let currentDocumentId = null;

let uploadedDocuments = [];


// ==========================================
// USER PERSONALISATION
// ==========================================

function updateUserInterface(name) {

    userName = name;

    localStorage.setItem("pdfChatbotUser", name);

    brandName.textContent = `${name.toUpperCase()}'S CHATBOT!`;

    profileName.textContent = name;

    avatar.textContent = name.charAt(0).toUpperCase();

    welcomeName.textContent = name;

}

function initialiseApp() {

    if (userName) {

        updateUserInterface(userName);

        nameModal.classList.add("hidden");

    } else {

        nameModal.classList.remove("hidden");

        nameInput.focus();

    }

}

saveNameBtn.addEventListener("click", () => {

    const name = nameInput.value.trim();

    if (!name) {

        showToast("Please enter your name.");

        nameInput.focus();

        return;

    }

    updateUserInterface(name);

    nameModal.classList.add("hidden");

    showToast(`Welcome, ${name}!`);

});

nameInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        saveNameBtn.click();

    }

});


// ==========================================
// TOAST NOTIFICATIONS
// ==========================================

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


// ==========================================
// PDF UPLOAD
// ==========================================

browseBtn.addEventListener("click", () => {

    pdfInput.click();

});

pdfInput.addEventListener("change", (event) => {

    const file = event.target.files[0];

    if (file) {

        uploadPDF(file);

    }

});


// Drag and Drop

uploadBox.addEventListener("dragover", (event) => {

    event.preventDefault();

    uploadBox.classList.add("dragover");

});

uploadBox.addEventListener("dragleave", () => {

    uploadBox.classList.remove("dragover");

});

uploadBox.addEventListener("drop", (event) => {

    event.preventDefault();

    uploadBox.classList.remove("dragover");

    const file = event.dataTransfer.files[0];

    if (file) {

        uploadPDF(file);

    }

});


// ==========================================
// UPLOAD FUNCTION
// ==========================================

async function uploadPDF(file) {

    if (!file.name.toLowerCase().endsWith(".pdf")) {

        showToast("Please select a PDF file.");

        return;

    }

    if (file.size > 20 * 1024 * 1024) {

        showToast("PDF size must be below 20 MB.");

        return;

    }

    browseBtn.disabled = true;

    browseBtn.textContent = "Uploading...";

    documentStatus.textContent = "Processing document...";

    try {

        const formData = new FormData();

        formData.append("file", file);

        const response = await fetch(
            "http://127.0.0.1:5000/upload",
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error || "PDF upload failed.");

        }

        // Save uploaded document separately

        const newDocument = {

            id: data.document_id,

            name: data.filename,

            pages: data.pages

        };

        uploadedDocuments.push(newDocument);

        // Select newly uploaded PDF

        selectDocument(newDocument.id);
        displayDocuments();

        // Display chat screen

        welcomeScreen.classList.add("hidden");

        chatScreen.classList.remove("hidden");

        chatMessages.innerHTML = "";

        addMessage(
            `Your document "${data.filename}" has been uploaded successfully! It contains ${data.pages} pages. You can now ask questions about it.`,
            "bot"
        );

        showToast("PDF uploaded successfully!");

        questionInput.focus();

    } catch (error) {

        documentStatus.textContent = "Upload failed";

        showToast(error.message);

    } finally {

        browseBtn.disabled = false;

        browseBtn.textContent = "Browse Files";

        pdfInput.value = "";

    }

}


// ==========================================
// SELECT DOCUMENT
// ==========================================

function selectDocument(documentId) {

    const selectedDocument = uploadedDocuments.find(
        document => document.id === documentId
    );

    if (!selectedDocument) {

        showToast("Document not found.");

        return;

    }

    currentDocumentId = selectedDocument.id;

    uploadedPDF = true;

    documentName.textContent = selectedDocument.name;

    documentStatus.textContent = "Ready to chat";

}


// ==========================================
// DISPLAY UPLOADED DOCUMENTS
// ==========================================

function displayDocuments() {

    const existingContainer = document.getElementById("documentList");

    if (!existingContainer) return;

    existingContainer.innerHTML = "";

    uploadedDocuments.forEach(pdfDocument => {

        const button = document.createElement("button");

        button.className = "document-item";
        button.textContent = "📄 " + pdfDocument.name;

        button.style.display = "block";
        button.style.width = "100%";
        button.style.padding = "10px";
        button.style.marginTop = "6px";
        button.style.textAlign = "left";
        button.style.border = "1px solid #dbeafe";
        button.style.borderRadius = "8px";
        button.style.background =
            pdfDocument.id === currentDocumentId ? "#dbeafe" : "#ffffff";
    
        button.style.cursor = "pointer";

        button.addEventListener("click", () => {

            selectDocument(pdfDocument.id);

            chatMessages.innerHTML = "";

            addMessage(
                `You are now chatting with "${pdfDocument.name}". Ask your question.`,
                "bot"
            );

            displayDocuments();

            welcomeScreen.classList.add("hidden");
            chatScreen.classList.remove("hidden");

        });

        existingContainer.appendChild(button);

    });
}




// ==========================================
// CHAT MESSAGE DISPLAY
// ==========================================

function addMessage(message, sender) {

    const messageDiv = document.createElement("div");

    messageDiv.className = `message ${sender}`;

    if (sender === "bot") {

        const messageAvatar = document.createElement("div");

        messageAvatar.className = "message-avatar";

        messageAvatar.textContent = "✦";

        messageDiv.appendChild(messageAvatar);

    }

    const messageContent = document.createElement("div");

    messageContent.className = "message-content";

    messageContent.textContent = message;

    messageDiv.appendChild(messageContent);

    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    return messageDiv;

}


// ==========================================
// SEND MESSAGE TO GEMINI
// ==========================================

async function sendMessage() {

    const question = questionInput.value.trim();

    if (!question || isSending) {

        return;

    }

    if (!uploadedPDF || !currentDocumentId) {

        showToast("Please upload a PDF first.");

        return;

    }

    addMessage(question, "user");

    questionInput.value = "";

    questionInput.style.height = "auto";

    isSending = true;

    sendBtn.disabled = true;

    const loadingMessage = addMessage("Thinking...", "bot");

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/chat",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    question: question,

                    document_id: currentDocumentId

                })
            }
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error || "Something went wrong.");

        }

        loadingMessage.querySelector(".message-content").textContent =
            data.answer || "I couldn't generate an answer.";

    } catch (error) {

        loadingMessage.querySelector(".message-content").textContent =
            "Sorry, something went wrong: " + error.message;

    } finally {

        isSending = false;

        sendBtn.disabled = false;

        questionInput.focus();

        chatMessages.scrollTop = chatMessages.scrollHeight;

    }

}


// ==========================================
// SEND BUTTON
// ==========================================

sendBtn.addEventListener("click", sendMessage);


// Enter to Send

questionInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }

});


// Auto-adjust Textarea

questionInput.addEventListener("input", () => {

    questionInput.style.height = "auto";

    questionInput.style.height =
        Math.min(questionInput.scrollHeight, 120) + "px";

});


// ==========================================
// NEW CHAT
// ==========================================

// ==========================================
// NEW CHAT — UPLOAD ANOTHER PDF
// ==========================================

newChatBtn.addEventListener("click", () => {

    if (isSending) {
        showToast("Please wait for the current response.");
        return;
    }

    // Reset file input so the same PDF can also be selected again.
    pdfInput.value = "";

    // Open the file picker.
    pdfInput.click();

});


// ==========================================
// START APPLICATION
// ==========================================

initialiseApp();