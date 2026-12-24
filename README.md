# AI Chatbot using Node.js

An AI-powered chatbot built using **Node.js, Express.js, and the OpenRouter API**. The application connects to a Large Language Model (LLM) to generate intelligent, context-aware responses to user messages through an API-based chatbot system.

## ✨ Features

- AI-generated conversational responses.
- Integration with the OpenRouter API.
- Uses the GPT-OSS-20B model through OpenRouter.
- Backend built with Node.js and Express.js.
- Handles user messages and API responses.
- Error handling for API communication.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| OpenRouter API | LLM API integration |
| GPT-OSS-20B | Language model |
| JavaScript | Application logic |

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/AI-Chatbot-NodeJS.git
cd AI-Chatbot-NodeJS
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
OPENROUTER_API_KEY=your_api_key_here
```

Replace `your_api_key_here` with your OpenRouter API key.

**Important:** Never upload your actual API key to GitHub. Add `.env` to your `.gitignore` file.

### 4. Run the Application

```bash
node server.js
```

If your project uses a different entry-point filename, replace `server.js` with the correct filename.

## 📂 Project Structure

```text
AI-Chatbot-NodeJS/
│
├── server.js
├── package.json
├── package-lock.json
├── .env
├── .gitignore
└── README.md
```

*Update this structure according to the actual files in your repository.*

## 🔑 API Integration

The chatbot uses the OpenRouter API to communicate with a Large Language Model.

The application sends user messages to the configured model and receives AI-generated responses, which are then returned to the user.

## 🔒 Security

- Store API keys in environment variables.
- Do not expose API credentials in public repositories.
- Add `.env` to `.gitignore`.

## 📌 Project Status

Developed as a learning project to explore backend development, REST APIs, and Large Language Model integration.

## 👩‍💻 Author

Developed as part of hands-on learning in Node.js and Generative AI.

---

**AI Chatbot – Bringing intelligent conversations to life with Node.js and Generative AI.**
