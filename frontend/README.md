# Well Engineering Software

## Run Backend
cd backend

# create venv (first time)
python -m venv .venv

# activate
# macOS/Linux: source .venv/bin/activate
# Windows PS:  .\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
uvicorn main:app --reload --port 8000

## Run Frontend
cd frontend
npm install
npm run dev
