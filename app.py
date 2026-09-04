import os
import json
from flask import Flask, render_template, request
from flask_socketio import SocketIO, emit
from dotenv import load_dotenv

from utils.ai_agent import InterviewAgent
from utils.evaluator import InterviewEvaluator
from utils.audio_processor import AudioProcessor

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('FLASK_SECRET', 'open-source-ai-interviewer-secret-key')
socketio = SocketIO(app, cors_allowed_origins="*", async_mode=None)

# Initialize AI Agent and Evaluator
agent = InterviewAgent()
evaluator = InterviewEvaluator()
audio_proc = AudioProcessor()

# In-memory storage for session history
# In production, consider Redis or a database backend
chat_histories = {}

# --- ROUTES ---

@app.route('/')
def index():
    """Landing page for role selection."""
    return render_template('index.html')

@app.route('/interview')
def interview():
    """The live interview room."""
    role = request.args.get('role', 'Software Engineer')
    return render_template('interview.html', role=role)

@app.route('/report')
def report():
    """The final performance analysis page."""
    return render_template('report.html')

# --- SOCKET LOGIC ---

@socketio.on('user_answer')
def handle_answer(data):
    role = data.get('role', 'Software Engineer')
    raw_text = data.get('text', '')
    user_text = audio_proc.clean_transcript(raw_text)
    session_id = request.sid

    if not user_text:
        return

    # Initialize history if new session
    if session_id not in chat_histories:
        chat_histories[session_id] = []
    
    # Append user answer
    chat_histories[session_id].append({"role": "user", "content": user_text})

    # Get AI HR Response
    ai_response = agent.get_response(chat_histories[session_id], role=role)
    chat_histories[session_id].append({"role": "assistant", "content": ai_response})
    
    # Send voice-ready text back to frontend
    emit('hr_question', {'text': ai_response})

@socketio.on('generate_report')
def handle_report(data):
    session_id = request.sid
    role = data.get('role', 'Candidate')
    history = chat_histories.get(session_id, [])
    
    if not history:
        fallback = json.dumps({
            "technical_score": 0,
            "soft_skills_score": 0,
            "feedback": "No interview transcript recorded. Please complete at least one question.",
            "areas_to_improve": ["Ensure mic permissions are granted", "Speak clearly into microphone", "Attempt multiple questions"]
        })
        emit('final_report', fallback)
        return

    report_json_str = evaluator.generate_report(history, role=role)
    
    # Clean up session memory
    chat_histories.pop(session_id, None)
    
    # Send the JSON string to the frontend
    emit('final_report', report_json_str)

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', 'True').lower() in ('true', '1', 't')
    socketio.run(app, debug=debug, port=port)