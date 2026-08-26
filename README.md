# SoundSense 🎧

SoundSense is a comprehensive hearing health and noise-exposure monitoring platform. It combines a highly responsive, modern React-based frontend with a Machine Learning (Random Forest) backend powered by FastAPI to evaluate hearing risks, track exposure, and suggest preventive habits.

---

## 🏗️ Project Architecture

```mermaid
graph TD
    subgraph Frontend [React Web App]
        UI[Dashboard & Testing UI] --> Engine[Audio Engine & Noise Meter]
        UI --> MLClient[mlModel.js API Client]
    end
    
    subgraph Backend [FastAPI ML Server]
        API[api.py FastAPI App] --> Predictor[Model Predictor]
        Model[(rf_model.pkl)] --> Predictor
    end

    MLClient -- POST /predict --> API
    Predictor -- Risk Level & Reason --> MLClient
```

The repository is structured into two main components:
1. **/frontend**: The interactive React application featuring audiometry screening, gamified training (`EarDetectionGame`), real-time noise metering, risk calculations, and dashboard visualization.
2. **/backend_ml**: The Python machine learning backend that serves predictions via FastAPI based on a trained Random Forest classifier.

---

## ⚡ Quick Start

### 1. Prerequisite Environments
Make sure you have the following installed on your machine:
- **Node.js** (v16.x or higher recommended)
- **Python 3.8+**

---

### 2. Running the Backend (FastAPI)

Navigate to the `backend_ml` directory:
```bash
cd backend_ml
```

#### Set up Virtual Environment (Recommended)
```bash
# Create a virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate

# Activate it (macOS/Linux)
source venv/bin/activate
```

#### Install Dependencies
```bash
pip install -r requirements.txt
```

#### Train the ML Model
The backend relies on a trained Random Forest model (`rf_model.pkl`). To generate the dataset and train the model:
```bash
python model.py
```
This will output:
- `dataset.csv`: Generated synthetic data
- `rf_model.pkl`: The trained classifier
- `confusion_matrix.png`: Evaluation visualization

#### Launch the API Server
```bash
python -m uvicorn api:app --port 8000 --reload
```
The server will be running at [http://localhost:8000](http://localhost:8000).

---

### 3. Running the Frontend (React)

Navigate to the `frontend` directory:
```bash
cd ../frontend
```

#### Install Dependencies
```bash
npm install
```

#### Start the App
```bash
npm start
```
The application will launch automatically in your browser at [http://localhost:3000](http://localhost:3000).

---

## 🛠️ Key Features & Files

- **Hearing Screening & Audiometry**: Simulates left and right ear hearing thresholds at various frequencies.
- **Risk Prediction Pipeline**:
  - Frontend triggers calls in [mlModel.js](file:///d:/PBL-SoundSense/frontend/src/utils/mlModel.js) to the backend API.
  - Backend [api.py](file:///d:/PBL-SoundSense/backend_ml/api.py) runs the Random Forest model and applies heuristic adjustments based on listening habits and noise levels.
- **Real-Time Noise Meter**: Uses Web Audio API to analyze microphone input DB levels.
- **Ear Detection Game**: Gamified training tool for sound localization.
