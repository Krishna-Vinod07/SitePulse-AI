# SitePulse AI – Website Uptime Monitor

An intelligent website monitoring system that continuously checks website availability, tracks response times, identifies performance issues, and uses AI to explain potential causes of website failures.

## Live Deployment

- **Live Website:** https://site-pulse-ai-six.vercel.app/
- **Backend API:** https://sitepulse-ai-backend.onrender.com/
- **API Documentation (Swagger):** https://sitepulse-ai-backend.onrender.com/docs

The frontend is deployed on Vercel, the backend is hosted on Render, and TiDB Cloud is used as the MySQL-compatible cloud database.

## Features

- **Website Management:** Add and remove websites from monitoring.
- **Automatic Monitoring:** Periodically checks registered websites at configurable intervals.
- **Status Detection:** Classifies websites as UP, SLOW, or DOWN.
- **Monitoring Dashboard:** Displays website status, uptime percentage, and response time.
- **Response-Time Analytics:** Visualizes website performance through historical charts.
- **AI-Powered Analysis:** Uses the Groq API to explain website issues, identify possible causes, and suggest troubleshooting actions.
- **Fallback Analysis:** Provides rule-based explanations when the external AI service is unavailable or returns an empty response.
- **Alert Management:** Records DOWN, SLOW, and RECOVERY alerts.
- **Configurable Settings:** Customize monitoring interval, slow-response threshold, and request timeout.
- **Light and Dark Themes:** Switch between dashboard themes.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | TiDB Cloud (MySQL-compatible) |
| Database Connectivity | PyMySQL |
| Website Monitoring | HTTPX |
| Scheduled Monitoring | APScheduler |
| AI Integration | Groq API |
| Charts | Recharts |
| Icons | Lucide React |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

## Project Structure

```text
SitePulse-AI/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── monitoring.py
│   ├── ai_analysis.py
│   ├── requirements.txt
│   └── .env.example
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
├── .gitignore
└── README.md
```

## How to Run the Project Locally

### Prerequisites

Make sure the following are installed:

- Python 3.10 or later
- Node.js and npm
- MySQL Server or a compatible TiDB database
- Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/Krishna-Vinod07/SitePulse-AI.git

cd SitePulse-AI
```

### 2. Configure the Database

Create a database named `sitepulse_db`:

```sql
CREATE DATABASE sitepulse_db;
```

The application uses the following database tables:

- `websites`
- `monitoring_history`
- `alerts`
- `app_settings`

These tables store registered websites, monitoring history, alerts, and application settings.

The application uses MySQL-compatible database connectivity through PyMySQL.

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `backend` folder.

Add the following configuration:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=sitepulse_db

DB_SSL=false

GROQ_API_KEY=YOUR_GROQ_API_KEY
GROQ_MODEL=openai/gpt-oss-20b
```

Replace the placeholder values with your actual database credentials and Groq API key.

For a TiDB Cloud connection, use the database host, port, username, password, and SSL configuration provided by TiDB Cloud.

**Important:** Never upload your `.env` file or API keys to GitHub. Keep all credentials private.

### 4. Start the Backend

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 5. Start the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the application in your browser:

http://localhost:5173

## Website Monitoring Logic

The backend periodically sends HTTP requests to registered websites and records their availability status and response time.

### Monitoring Frequency

- Default monitoring interval: 60 seconds.
- The interval can be changed through the Settings page.
- Supported interval range: 30–300 seconds.
- An initial monitoring check is also triggered when the backend starts.

### Website Status Classification

| Status | Condition |
|---|---|
| UP | Successful response within the configured slow-response threshold |
| SLOW | Successful response at or above the slow-response threshold, but not exceeding 5000 ms |
| DOWN | HTTP error response (400 or above), response time exceeding 5000 ms, or request failure |

The default slow-response threshold is 1000 ms.

The request timeout is configurable, with a default value of 10 seconds.

### Uptime Calculation

The system calculates website uptime using stored monitoring history over the previous 30 days.

- UP checks are considered available.
- SLOW checks are also considered available.
- DOWN checks are considered unavailable.

Uptime percentage is calculated based on the number of available monitoring checks relative to the total recorded checks.

## AI-Powered Issue Analysis

SitePulse AI integrates the Groq API to generate understandable explanations for websites experiencing SLOW or DOWN conditions.

The monitoring system collects relevant information, including:

- Website name and URL
- Current monitoring status
- Response time
- HTTP status code, when available
- Monitoring error details, when available

This information is provided to the AI model to generate:

1. **What Happened?** – A simple explanation of the detected issue.
2. **Possible Causes** – Potential reasons behind the issue.
3. **Recommended Actions** – Suggested troubleshooting steps.
4. **Overall Assessment** – A brief summary of website health.

### Fallback Analysis

If the Groq API is temporarily unavailable, encounters a rate limit, or returns an empty response, the application provides a rule-based fallback explanation.

This ensures that users still receive useful diagnostic information even when the external AI service cannot generate a response.

The AI and fallback explanations are based on available monitoring information. They identify possible causes but do not independently verify the actual internal cause of a website failure.

## Alerts

The application records alerts when a website changes its monitoring status.

- **DOWN:** Website becomes unavailable.
- **SLOW:** Website experiences slow response.
- **RECOVERY:** Website returns to UP after a SLOW or DOWN condition.

Alerts are stored in the database and displayed on the Alerts page.

## Configuration Settings

Users can customize monitoring preferences through the dashboard.

| Setting | Default | Supported Range |
|---|---|---|
| Monitoring Interval | 60 seconds | 30–300 seconds |
| Slow Response Threshold | 1000 ms | 100–5000 ms |
| Request Timeout | 10 seconds | 1–30 seconds |

Settings are stored in the database and persist after refreshing the application.

## Design Choices

- **React.js:** Selected to build an interactive and responsive dashboard.
- **FastAPI:** Used to develop the backend and expose REST APIs.
- **TiDB Cloud:** Selected for persistent, MySQL-compatible database storage.
- **APScheduler:** Handles periodic website monitoring.
- **HTTPX:** Performs website availability checks and measures response times.
- **Groq API:** Provides AI-powered explanations of detected website issues.
- **Rule-Based Fallback:** Ensures that users receive explanations even when the external AI service is unavailable.

## AI Tools Used

- **Groq API:** Used to generate explanations of website monitoring issues and suggest possible troubleshooting actions.
- **AI-Assisted Development Tools:** Used during development for coding assistance, debugging, and implementation support.

## Limitations

- Monitoring depends on the availability of the backend service.
- The free hosting environment may experience temporary inactivity or cold starts.
- AI explanations identify possible causes based on monitoring data and cannot guarantee the actual root cause.
- External AI availability and rate limits may affect AI-generated explanations.

## Future Improvements

- Email and notification-based alerts.
- Historical uptime reports and downloadable analytics.
- Advanced failure classification.
- More detailed website performance insights.
- Improved continuous monitoring infrastructure.

## Author

**Krishna Vinod**

Developed as part of the **AI Product Engineer Internship Assignment at Kuroshio AI**.
