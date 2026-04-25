# NexusGuard: AI-Powered Fraud & Corruption Detection System

NexusGuard is a full-stack, AI-powered system designed to analyze financial transaction data, detect fraudulent activities using Machine Learning, and visualize the insights through a premium, interactive dashboard.

## 🌟 Features

- **AI Machine Learning Engine**: Utilizes a Random Forest classifier (via `scikit-learn`) blended with heuristic risk rules to analyze transactions and assign a probability-based risk score (0-100).
- **Synthetic Data Pipeline**: Includes a Python generator that synthesizes realistic financial datasets, featuring logical anomaly patterns based on amount, merchant type, distance, and velocity.
- **FastAPI Backend**: A high-performance REST API that serves live transaction data, summary statistics, and exposes an AI prediction endpoint.
- **Premium Dashboard UI**: A React frontend built with Vite and Tailwind CSS v4, featuring a dark-themed glassmorphic design.
- **AI Fraud Simulator**: An interactive frontend tool that allows you to input custom transaction parameters and instantly receive an AI analysis with explainable risk factors.
- **Data Visualization**: Real-time charts powered by Recharts (Transaction Volume & Risk Distribution).

## 🚀 Tech Stack

- **Frontend**: React, Vite, Tailwind CSS v4, Recharts, Lucide-React
- **Backend**: Python, FastAPI, Uvicorn, Pandas, Scikit-learn
- **Machine Learning**: Scikit-Learn (RandomForestClassifier)

## 📦 Project Structure

```
.
├── backend/
│   ├── data/              # Dataset and data generation scripts
│   ├── models/            # ML training scripts and saved models
│   ├── main.py            # FastAPI server
│   └── requirements.txt   # Python dependencies
├── frontend/
│   ├── src/               # React components and styling
│   ├── package.json       # Node dependencies
│   └── vite.config.js     # Vite configuration
└── README.md
```

## 🛠️ Installation & Setup

### 1. Backend Setup

Open a terminal and navigate to the `backend` directory:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`
pip install -r requirements.txt
```

Generate the dataset and train the Machine Learning model:

```bash
python data/generate_dataset.py
python models/train.py
```

Start the FastAPI server:

```bash
python main.py
```
*The backend API will run on `http://localhost:8000`*

### 2. Frontend Setup

Open a new terminal and navigate to the `frontend` directory:

```bash
cd frontend
npm install
npm run dev
```
*The frontend dashboard will run on `http://localhost:5176` (or another port specified by Vite).*

## 💡 How to Use the Simulator

1. Open the dashboard in your browser.
2. Locate the **AI Fraud Simulator** panel.
3. Enter highly anomalous data to test the system (e.g., Amount: $8000, Merchant: Crypto, Distance: 800mi, Recent Txs: 15).
4. Click **Run AI Analysis** to see the system instantly flag the transaction as HIGH RISK with detailed explainability.

## 📄 License

This project is open-source and available under the MIT License.
