# PlantCare AI - Intelligent Plant Disease Screening System

A responsive, offline-first web application designed for early plant disease screening using on-device deep learning. PlantCare AI pairs a lightweight PyTorch vision model (`MobileNetV2`) with an intuitive bilingual user interface (English and Kannada / ಕನ್ನಡ) to provide instant condition assessments, symptom descriptions, preventive cultural practices, and agricultural care guides.

---

## 🌿 Key Features

1. **AI Leaf Diagnosis (`/diagnose` & `/diagnose/:id`)**:
   - Upload leaf photos via drag-and-drop, file browsing, or mobile camera capture (`capture="environment"`).
   - Real-time client-side validation (JPEG, PNG, WebP; max 5 MB; min 64×64 px).
   - Real deep learning inference powered by Hugging Face `transformers` and PyTorch CPU.
   - Dynamic classification across **38 plant conditions** (14 crops) dynamically read from `model.config.id2label`.
   - Confidence thresholding:
     - **Confident (`≥ 70%`)**: Detailed disease diagnosis with symptoms, prevention, and management advice.
     - **Uncertain (`40% - 69%`)**: Displays top-3 predictions and recommends retaking the photo in clearer lighting.
     - **Unsupported (`< 40%`)**: Recommends uploading a supported single leaf.
   - Clear educational tooltip: *Why confidence is not diagnostic accuracy*.

2. **Real-Time Data Dashboard (`/`)**:
   - Summary statistics: Total scans, healthy plants, potential disease detections, and uncertain captures.
   - Interactive Recharts visualization showing 14-day scanning activity and most frequent conditions.
   - Quick-access list of recent diagnoses.

3. **Scan History & Records Management (`/history`)**:
   - Searchable, filterable log of past diagnoses.
   - Filter by status (Confident, Uncertain, Unsupported) and condition (Healthy vs Diseased).
   - Delete records with confirmation modal (removes SQLite row and local image file safely).
   - Fully responsive: Desktop table view collapses into clean mobile card layouts.

4. **Agricultural Care Guide (`/care-guide`)**:
   - Comprehensive profiles for all 14 supported crops (*Apple, Blueberry, Cherry, Corn, Grape, Orange, Peach, Bell Pepper, Potato, Raspberry, Soybean, Squash, Strawberry, Tomato*).
   - Search and explore watering instructions, sunlight requirements, common diseases, and cultural prevention strategies.

5. **Bilingual Support (English & Kannada / ಕನ್ನಡ)**:
   - Complete localization across all four pages, menus, error states, and care recommendations.
   - Authentic Kannada script rendered with Google Fonts (`Noto Sans Kannada`).
   - Saved persistently in browser `localStorage`.

---

## 🧠 AI Model Architecture & Critical Limitations

### Model Specification
- **Base Architecture**: MobileNetV2 (1.0x multiplier, 224×224 resolution)
- **Hugging Face Checkpoint**: `linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification`
- **Footprint**: ~10 MB weights; optimized for low-latency CPU inference.
- **Dataset**: Trained on the PlantVillage dataset covering 38 healthy and diseased categories.

### ⚠️ Lab vs. Field Performance Reality
- **Laboratory Conditions**: The model was trained primarily on the PlantVillage benchmark dataset, where individual leaves were placed flat against plain, uniform grey/black backgrounds under controlled studio lighting.
- **Real-World Field Conditions**: In farm or garden settings, photos may feature:
  - Complex backgrounds (soil, weeds, hands, tools).
  - High dynamic range lighting, intense sunlight, or deep shadows.
  - Leaves with physical insect damage, nutrient deficiencies, or multiple co-infections.
- **Confidence vs Diagnostic Certainty**:
  The confidence percentage produced by the softmax activation represents mathematical proximity to the training feature distribution. It does **not** equal biological truth or field accuracy.

### 🚜 Agricultural & Safety Disclaimer
> **Important**: PlantCare AI provides preliminary visual screening only and is **not** a substitute for professional agricultural advisory. All management guidance emphasizes cultural sanitation, crop rotation, and aeration. **Never apply chemical fungicides or pesticides based solely on AI predictions.** Always consult your local Agriculture Extension Officer or Krishi Vigyan Kendra (KVK) before taking chemical action.

---

## 🛠️ Tech Stack

- **Frontend**:
  - React 18 + Vite
  - Tailwind CSS (Nature SaaS design palette: `#1F4D3A` Forest Green, `#6BBF59` Leaf Green, `#FAF6EC` Cream)
  - Lucide React icons
  - Recharts (responsive SVG charts)
  - React Router DOM v6
- **Backend**:
  - Python 3.11 / 3.12
  - FastAPI & Uvicorn
  - SQLAlchemy 2.0 + SQLite
  - PyTorch (CPU) & Hugging Face `transformers`
  - Pillow (image validation, decoding, resolution check)
  - Pydantic v2 (strict request/response validation)
  - `python-dotenv` & `python-multipart`

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Python**: 3.11 or 3.12
- **Node.js**: 18+ (Node.js 20 LTS recommended)

### 2. Backend Setup
```powershell
# Navigate to the backend directory
cd backend

# Create and activate virtual environment (optional but recommended)
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
- API will be accessible at: `http://localhost:8000`
- Interactive Swagger docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/api/health`

### 3. Frontend Setup
In a new terminal window:
```powershell
# Navigate to the frontend directory
cd frontend

# Install npm packages
npm install

# Start Vite development server
npm run dev
```
- Open your browser at: `http://localhost:5173`
- The Vite dev server proxies `/api` requests directly to `http://localhost:8000`.

---

## 🧪 Running Automated Tests

A comprehensive suite of 15 pytest unit and integration tests verifies API endpoints, model lifecycle, image validation, and error envelopes:

```powershell
cd backend
pytest -v
```

Test coverage includes:
- `test_health.py`: Healthcheck and model status reporting.
- `test_diagnose.py`: Image upload validation, unsupported image formats, minimum resolution, 503 `MODEL_UNAVAILABLE` error resilience, and full diagnostic report generation.
- `test_scans.py`: CRUD operations, filtering, pagination, and path-traversal prevention on `/api/images/{filename}`.
- `test_stats.py`: Aggregate statistics, 14-day activity graphs, and condition frequencies.
- `test_care_guide.py`: Database seeding, bilingual search, and item serialization.
- `test_recommendations.py`: Integrity of 38 disease recommendations in English and Kannada.

---

## 📁 Project Structure

```
plantcare-ai/
├── README.md
├── backend/
│   ├── app/
│   │   ├── config.py             # Environment configurations
│   │   ├── database.py           # SQLite connection & session
│   │   ├── main.py               # FastAPI app, CORS, lifespan startup
│   │   ├── models.py             # SQLAlchemy models (Scan, CareGuide)
│   │   ├── schemas.py            # Pydantic schemas
│   │   ├── routes/               # API endpoints
│   │   │   ├── health.py
│   │   │   ├── diagnose.py
│   │   │   ├── scans.py
│   │   │   ├── care_guide.py
│   │   │   └── stats.py
│   │   ├── services/             # Core business logic
│   │   │   ├── image_service.py
│   │   │   ├── inference_service.py
│   │   │   ├── recommendation_service.py
│   │   │   └── scan_service.py
│   │   └── data/                 # Recommendations & Care Guide datasets
│   │       ├── recommendations.json
│   │       └── care_guide.json
│   ├── tests/                    # 15 Pytest test cases
│   ├── uploads/                  # Local storage for scan images
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/           # Reusable UI components
    │   ├── pages/                # 4 Core Application Pages
    │   │   ├── Dashboard.jsx
    │   │   ├── Diagnose.jsx
    │   │   ├── History.jsx
    │   │   └── CareGuide.jsx
    │   ├── i18n/                 # Localization (en.json, kn.json)
    │   ├── services/             # API client
    │   ├── App.jsx               # Routes & Providers
    │   ├── main.jsx              # React DOM entry
    │   └── index.css             # Tailwind imports & typography
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 🔒 Security & Privacy

- **Local Storage Only**: All uploaded leaf photos stay stored in the local `backend/uploads/` directory on your device. No images are sent to third-party cloud servers.
- **Path Traversal Protection**: Image retrieval endpoint `/api/images/{filename}` strictly verifies that requested filenames match an active database record and remain within the authorized uploads directory.
- **Strict Error Envelope**: Consistent error structure `{"error": {"code": "...", "message": "..."}}` prevents internal trace exposure.
