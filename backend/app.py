from flask import Flask
from flask_cors import CORS
from routes.notice_routes import notice_bp

app = Flask(__name__)

# CORS 설정 - 프론트엔드 포트 허용
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000", "http://127.0.0.1:3000"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# Notice 라우트 등록
app.register_blueprint(notice_bp, url_prefix='/api/notice')

@app.route('/')
def hello():
    return "Hello, World!"

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)