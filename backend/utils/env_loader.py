import os
from pathlib import Path

def load_env():
    """
    Loads environment variables from backend/.env into os.environ.
    Ensures API keys like GEMINI_API_KEY, GROQ_API_KEY, and OPENAI_API_KEY are loaded dynamically.
    """
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if env_path.exists():
        try:
            with open(env_path, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith("#") and "=" in line:
                        key, val = line.split("=", 1)
                        key = key.strip()
                        val = val.strip().strip("'\"")
                        if key:
                            os.environ[key] = val
        except Exception:
            pass
