# PDF Chatbot 🤖
![PDF Chatbot Preview](screenshots/chatbot-preview.png)

An AI-powered PDF chatbot that allows users to upload PDF documents, ask questions, and receive intelligent answers based on the content of their documents.

## Features

- **PDF Upload:** Upload PDF documents up to 20 MB.
- **Multiple Documents:** Upload and switch between multiple PDFs.
- **AI-Powered Conversations:** Ask questions about uploaded documents using Google Gemini.
- **Document Understanding:** Extract text from PDF files using PyMuPDF.
- **Personalised Workspace:** Custom username and chatbot interface.
- **Interactive UI:** Clean, responsive interface with a blue-themed design.
- **Document-Based Answers:** Responses use relevant sections from the selected PDF.

## Tech Stack

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Python
- Flask
- Flask-CORS
- PyMuPDF

**AI Integration**
- Google Gemini API

## Project Structure

```text
PDF_Chatbot/
│
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/jyotika-tech/PDF-Chatbot.git

### 2. Navigate to the project

```bash
cd PDF_Chatbot
```

### 3. Install dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 4. Configure the Gemini API key

Create a `.env` file inside the backend folder.

Add:

```env
GEMINI_API_KEY=your_api_key_here
```

Replace the placeholder with your own Gemini API key.

### 5. Start the backend

From the backend folder, run:

```bash
python app.py
```

The Flask server will run at:

```text
http://127.0.0.1:5000
```

### 6. Open the frontend

Open `frontend/index.html` in your browser.

## How It Works

1. The user enters their name.
2. The user uploads a PDF document.
3. The Flask backend extracts text using PyMuPDF.
4. Extracted text is divided into smaller chunks.
5. Relevant sections are selected based on the user's question.
6. The selected document context is sent to Google Gemini.
7. Gemini generates an answer based on the provided document content.
8. The answer is displayed in the chatbot interface.

## Future Improvements

- Persistent document storage.
- Saved chat history.
- Improved document retrieval.
- Support for scanned PDFs.
- Deployment to a cloud platform.

## Developer

Developed as a Python and AI integration project to explore document processing, backend development, and conversational AI.