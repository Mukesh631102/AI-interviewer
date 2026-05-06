# AI Interviewer 🤖🎤

An intelligent, voice-enabled AI interviewer that helps candidates practice for job interviews. Powered by **Flask**, **Socket.io**, and **Groq (Llama 3.3)**, this application simulates a real-world HR interview experience with real-time feedback and performance analysis.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.8%2B-brightgreen.svg)
![Flask](https://img.shields.io/badge/framework-Flask-orange.svg)

## 🚀 Features

- **Role-Specific Interviews**: Select your target job role (e.g., Software Engineer, Marketing Manager) to get relevant questions.
- **Voice Interaction**: Speak your answers naturally using the "Hold to Speak" feature (Web Speech API).
- **Realistic AI HR**: The interviewer (powered by Llama 3.3) asks challenging, context-aware questions.
- **Text-to-Speech**: AI responses are read aloud for an immersive experience.
- **Webcam Integration**: Real-time video preview to help you monitor your body language.
- **Detailed Performance Report**: At the end of the session, receive a JSON-powered analysis covering:
  - Technical Score (1-10)
  - Soft Skills Score (1-10)
  - Summary Feedback
  - Areas to Improve

## 🛠️ Tech Stack

- **Backend**: Flask, Flask-SocketIO
- **AI Model**: Llama 3.3 (via [Groq API](https://groq.com/))
- **Frontend**: HTML5, Vanilla CSS, JavaScript (ES6+)
- **APIs**: Web Speech API (STT & TTS), MediaDevices API (Camera/Mic)

## 📦 Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Mukesh631102/AI-interviewer.git
   cd AI-interviewer
   ```

2. **Create a virtual environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   FLASK_SECRET=your_secret_key
   ```

## 🎮 Usage

1. **Start the Flask server**:
   ```bash
   python app.py
   ```
2. **Open your browser** and navigate to `http://127.0.0.1:5000`.
3. **Select your role** and click "Start Interview".
4. **Grant permissions** for Camera and Microphone.
5. **Hold the "Speak" button** to answer, and the AI HR will respond in real-time.
6. Click **"Finish Interview"** to generate your performance report.

## 📂 Project Structure

```text
ai-interviewer/
├── static/
│   ├── css/          # Custom styling
│   └── js/           # Frontend logic (WebSockets, Speech, Camera)
├── templates/        # HTML pages (Index, Interview, Report)
├── utils/            # Helper scripts for AI and processing
├── app.py            # Main Flask application & SocketIO logic
├── requirements.txt  # Python dependencies
└── .gitignore        # Excluded files (venv, .env)
```

## 🛡️ License

Distributed under the MIT License. See `LICENSE` for more information.

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

---
*Developed with ❤️ by [Mukesh](https://github.com/Mukesh631102)*
