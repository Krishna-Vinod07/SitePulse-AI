# SitePulse AI – Website Uptime Monitor

An intelligent website monitoring system that continuously checks website availability, tracks response times, identifies performance issues, and uses AI to explain potential causes of website failures.

## Features

- **Website Management:** Add and remove websites from monitoring.
- **Real-Time Monitoring:** Automatically checks registered websites at configurable intervals.
- **Status Detection:** Classifies websites as UP, SLOW, or DOWN.
- **Monitoring Dashboard:** Displays website status, uptime percentage, and response time.
- **Response-Time Analytics:** Visualizes website performance through charts.
- **AI-Powered Analysis:** Uses Groq AI to explain website issues and suggest possible solutions.
- **Alert Management:** Records DOWN, SLOW, and RECOVERY alerts.
- **Configurable Settings:** Customize monitoring interval, slow-response threshold, and request timeout.
- **Light and Dark Themes:** Switch between dashboard themes.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | MySQL |
| Website Monitoring | HTTPX |
| Scheduled Monitoring | APScheduler |
| AI Integration | Groq API |
| Charts | Recharts |
| Icons | Lucide React |

## Project Structure

```text
PulseWatch-AI/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── monitoring.py
│   ├── ai_analysis.py
│   ├── .env
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── data/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## How to Run the Project

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- MySQL Server
- Groq API key

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd PulseWatch-AI
```

### 2. Configure the MySQL Database

Start MySQL and create the database:

```sql
CREATE DATABASE sitepulse_db;
```

Configure the required database tables:

- websites
- monitoring_history
- alerts
- app_settings

The application uses these tables to store registered websites, monitoring history, alerts, and monitoring configurations.

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `backend` folder.

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=sitepulse_db

GROQ_API_KEY=YOUR_GROQ_API_KEY
GROQ_MODEL=openai/gpt-oss-120b
```

Replace the placeholder values with your own credentials. Never upload your `.env` file or API keys to GitHub.

### 4. Start the Backend

Open a terminal:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

On Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install fastapi uvicorn pymysql python-dotenv httpx apscheduler groq
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 5. Start the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the frontend in your browser:

`http://localhost:5173`

## Website Monitoring Logic

The backend periodically sends HTTP requests to registered websites and records their status and response time.

### Monitoring Frequency

- Default monitoring interval: 60 seconds.
- The interval can be changed through the Settings page.
- The supported interval range is 30–300 seconds.
- An initial monitoring check is also triggered when the backend starts.

### Website Status Classification

| Status | Condition |
|---|---|
| UP | Successful response within the configured slow-response threshold |
| SLOW | Successful response at or above the slow-response threshold, but not exceeding 5000 ms |
| DOWN | HTTP error response (400 or above), response time exceeding 5000 ms, or request failure |

The default slow-response threshold is 1000 ms.

The request timeout is configurable, with a default of 10 seconds.

### Uptime Calculation

The system calculates uptime using stored monitoring history over the previous 30 days.

UP and SLOW checks are considered available. DOWN checks are considered unavailable.

## AI-Powered Issue Analysis

SitePulse AI integrates the Groq API to generate understandable explanations for websites experiencing SLOW or DOWN conditions.

The monitoring system collects relevant information, including:

- Website URL and name
- Current monitoring status
- Response time
- HTTP status code, when available
- Monitoring error details, when available

This information is provided to the AI model to generate:

1. **What Happened?** – A simple explanation of the detected issue.
2. **Possible Causes** – Potential reasons behind the issue.
3. **Recommended Actions** – Suggested troubleshooting steps.
4. **Overall Assessment** – A brief summary of website health.

The AI provides possible explanations based on the available monitoring information. It does not independently verify the actual internal cause of a website failure.

## Alerts

The application records alerts when a website changes status:

- **DOWN:** Website becomes unavailable.
- **SLOW:** Website experiences slow response.
- **RECOVERY:** Website returns to UP after a SLOW or DOWN condition.

Alerts are stored in MySQL and displayed on the Alerts page.

## Configuration Settings

Users can customize the following settings through the dashboard:

| Setting | Default | Supported Range |
|---|---:|---:|
| Monitoring Interval | 60 seconds | 30–300 seconds |
| Slow Response Threshold | 1000 ms | 100–5000 ms |
| Request Timeout | 10 seconds | 1–30 seconds |

Settings are stored in MySQL and persist after refreshing the application.

## Future Improvements

- Email and notification-based alerts.
- Historical uptime reports and downloadable analytics.
- Advanced failure classification.
- More detailed website performance insights.

## Author

**Krishna Vinod**

Developed as part of the AI Product Engineer Internship assignment at Kuroshio AI.
