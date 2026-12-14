import os
import uuid
import pymupdf

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from werkzeug.utils import secure_filename

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Upload settings
app.config["MAX_CONTENT_LENGTH"] = 20 * 1024 * 1024  # 20 MB

# Gemini setup
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing. Check your .env file.")

client = genai.Client(api_key=api_key)

MODEL = "gemini-3.5-flash-lite"

# Store uploaded documents separately
documents = {}


def split_into_chunks(text, chunk_size=1200, overlap=150):
    """Split document text into smaller sections."""

    chunks = []
    start = 0

    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - overlap

    return chunks


def find_relevant_chunks(chunks, question, limit=6):
    """Find document sections that best match the question."""

    words = set(question.lower().split())

    scored_chunks = []

    for chunk in chunks:
        chunk_words = set(chunk.lower().split())
        score = len(words.intersection(chunk_words))

        scored_chunks.append((score, chunk))

    scored_chunks.sort(key=lambda item: item[0], reverse=True)

    relevant = [
        chunk for score, chunk in scored_chunks[:limit]
        if score > 0
    ]

    # If no matching keywords are found, use the opening sections.
    if not relevant:
        relevant = chunks[:limit]

    return relevant


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "PDF Chatbot Backend is running!"
    })


@app.route("/upload", methods=["POST"])
def upload_pdf():

    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]

    if not file.filename:
        return jsonify({"error": "Please select a file"}), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Please upload a PDF file"}), 400

    try:
        pdf_data = file.read()

        if not pdf_data.startswith(b"%PDF-"):
            return jsonify({"error": "Invalid PDF file"}), 400

        pdf = pymupdf.open(stream=pdf_data, filetype="pdf")

        if len(pdf) == 0:
            pdf.close()
            return jsonify({"error": "This PDF is empty."}), 400

        if len(pdf) > 250:
            pdf.close()
            return jsonify({
                "error": "This PDF has too many pages. Maximum allowed: 250."
            }), 400

        extracted_text = ""

        for page_number, page in enumerate(pdf):
            extracted_text += (
                f"\n[Page {page_number + 1}]\n"
                + page.get_text()
            )

        page_count = len(pdf)
        pdf.close()

        if not extracted_text.strip():
            return jsonify({
                "error": "No readable text found in this PDF."
            }), 400

        # Create a unique ID for this document
        document_id = str(uuid.uuid4())

        filename = secure_filename(file.filename)

        # Split document into manageable sections
        chunks = split_into_chunks(extracted_text)

        # Save document separately
        documents[document_id] = {
            "filename": filename,
            "text": extracted_text,
            "chunks": chunks,
            "pages": page_count
        }

        return jsonify({
            "message": "PDF uploaded successfully!",
            "document_id": document_id,
            "filename": filename,
            "pages": page_count,
            "characters": len(extracted_text)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/documents", methods=["GET"])
def get_documents():

    document_list = []

    for document_id, document in documents.items():
        document_list.append({
            "document_id": document_id,
            "filename": document["filename"],
            "pages": document["pages"]
        })

    return jsonify({"documents": document_list})


@app.route("/chat", methods=["POST"])
def chat():

    data = request.get_json(silent=True) or {}

    question = data.get("question", "").strip()
    document_id = data.get("document_id", "").strip()

    if not question:
        return jsonify({"error": "Please enter a question."}), 400

    if not document_id:
        return jsonify({"error": "Please select a PDF first."}), 400

    if document_id not in documents:
        return jsonify({
            "error": "Document not found. Please upload it again."
        }), 404

    try:
        document = documents[document_id]

        relevant_chunks = find_relevant_chunks(
            document["chunks"],
            question
        )

        context = "\n\n".join(relevant_chunks)

        prompt = f"""
You are a helpful PDF assistant.

Answer the user's question using the provided document sections.

INSTRUCTIONS:
1. Use the document as your primary source.
2. Give clear and accurate answers.
3. Keep answers easy to understand.
4. Mention page numbers when available.
5. If the answer is not available, clearly say so.
6. Never invent information.
7. Use headings or bullet points when helpful.

DOCUMENT NAME:
{document["filename"]}

DOCUMENT SECTIONS:
{context}

USER QUESTION:
{question}
"""

        response = client.models.generate_content(
            model=MODEL,
            contents=prompt
        )

        return jsonify({
            "answer": response.text,
            "filename": document["filename"]
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "error": "File is too large. Maximum upload size is 20 MB."
    }), 413


if __name__ == "__main__":
    app.run(debug=True, port=5000)