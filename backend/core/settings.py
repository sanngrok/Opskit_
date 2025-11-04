import os

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")  # 없으면 템플릿 fallback
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")  # 기본 모델
