
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl, Field
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger

from database import get_connection
from monitoring import run_all_checks
from ai_analysis import generate_ai_explanation


# ==================================================
# FASTAPI APPLICATION
# ==================================================

app = FastAPI(
    title="SitePulse AI API",
    description="AI-Powered Website Uptime Monitoring System",
    version="1.0.0"
)


# ==================================================
# CORS CONFIGURATION
# ==================================================


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://site-pulse-ai-six.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# ==================================================
# REQUEST MODELS
# ==================================================

class WebsiteCreate(BaseModel):
    name: str
    url: HttpUrl


class SettingsUpdate(BaseModel):
    monitoring_interval: int = Field(ge=30, le=300)
    slow_threshold: int = Field(ge=100, le=5000)
    request_timeout: int = Field(ge=1, le=30)


# ==================================================
# SCHEDULER
# ==================================================

scheduler = BackgroundScheduler()


def get_saved_monitoring_interval():
    """Read the saved monitoring interval from MySQL."""

    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT monitoring_interval
                FROM app_settings
                WHERE id = 1
                """
            )

            settings = cursor.fetchone()

            if settings:
                return int(settings["monitoring_interval"])

            return 60

    except Exception as error:
        print("Could not load monitoring interval:", error)
        return 60

    finally:
        connection.close()


@app.on_event("startup")
def start_monitoring():

    if not scheduler.running:

        interval = get_saved_monitoring_interval()

        scheduler.add_job(
            run_all_checks,
            trigger="interval",
            seconds=interval,
            id="website_monitoring",
            replace_existing=True,
            max_instances=1,
            coalesce=True,
            misfire_grace_time=30
        )

        scheduler.add_job(
            run_all_checks,
            trigger="date",
            id="initial_monitoring_check",
            replace_existing=True
        )

        scheduler.start()

        print("SitePulse AI monitoring scheduler started.")
        print("Initial monitoring check scheduled.")
        print(f"Websites will be checked every {interval} seconds.")


@app.on_event("shutdown")
def stop_monitoring():

    if scheduler.running:
        scheduler.shutdown(wait=False)
        print("SitePulse AI monitoring scheduler stopped.")


# ==================================================
# HOME API
# ==================================================

@app.get("/")
def home():

    return {
        "message": "Welcome to SitePulse AI Backend!",
        "status": "Running"
    }


# ==================================================
# ADD WEBSITE API
# ==================================================

@app.post("/api/websites")
def add_website(website: WebsiteCreate):

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                """
                INSERT INTO websites (name, url, status)
                VALUES (%s, %s, 'PENDING')
                """,
                (website.name, str(website.url))
            )

            website_id = cursor.lastrowid

        return {
            "message": "Website added successfully",
            "id": website_id,
            "name": website.name,
            "url": str(website.url),
            "status": "PENDING"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        connection.close()


# ==================================================
# GET ALL WEBSITES API
# ==================================================

@app.get("/api/websites")
def get_websites():

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                """
                SELECT *
                FROM websites
                ORDER BY id DESC
                """
            )

            websites = cursor.fetchall()

        return websites

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        connection.close()


# ==================================================
# DELETE WEBSITE API
# ==================================================

@app.delete("/api/websites/{website_id}")
def delete_website(website_id: int):

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                "DELETE FROM websites WHERE id = %s",
                (website_id,)
            )

            if cursor.rowcount == 0:
                raise HTTPException(
                    status_code=404,
                    detail="Website not found"
                )

        return {
            "message": "Website deleted successfully"
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        connection.close()


# ==================================================
# MANUAL MONITORING API
# ==================================================

@app.post("/api/monitoring/run")
def run_monitoring_manually():

    try:
        run_all_checks()

        return {
            "message": "Website monitoring check completed successfully"
        }

    except Exception as error:

        print("Monitoring error:", error)

        raise HTTPException(
            status_code=500,
            detail="Website monitoring could not be completed."
        )


# ==================================================
# MONITORING HISTORY API
# ==================================================

@app.get("/api/websites/{website_id}/history")
def get_monitoring_history(website_id: int):

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                "SELECT id FROM websites WHERE id = %s",
                (website_id,)
            )

            if not cursor.fetchone():
                raise HTTPException(
                    status_code=404,
                    detail="Website not found"
                )

            cursor.execute(
                """
                SELECT *
                FROM monitoring_history
                WHERE website_id = %s
                ORDER BY checked_at DESC
                LIMIT 100
                """,
                (website_id,)
            )

            history = cursor.fetchall()

        return history

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        connection.close()


# ==================================================
# ALERTS API
# ==================================================

@app.get("/api/alerts")
def get_alerts(
    limit: int = Query(default=50, ge=1, le=100)
):

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                """
                SELECT
                    a.id,
                    a.website_id,
                    w.name AS website_name,
                    w.url AS website_url,
                    a.alert_type,
                    a.message,
                    a.created_at
                FROM alerts a
                LEFT JOIN websites w
                    ON a.website_id = w.id
                ORDER BY a.created_at DESC
                LIMIT %s
                """,
                (limit,)
            )

            alerts = cursor.fetchall()

        return alerts

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        connection.close()


# ==================================================
# GROQ AI ISSUE ANALYSIS API
# ==================================================

@app.get("/api/websites/{website_id}/ai-analysis")
def get_ai_analysis(website_id: int):

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                """
                SELECT
                    id,
                    name,
                    url,
                    status,
                    response_time
                FROM websites
                WHERE id = %s
                """,
                (website_id,)
            )

            website = cursor.fetchone()

            if not website:
                raise HTTPException(
                    status_code=404,
                    detail="Website not found"
                )

            if website["status"] == "PENDING":
                return {
                    "website": website["name"],
                    "status": "PENDING",
                    "explanation": (
                        "This website has not been monitored yet. "
                        "Please wait for the first monitoring check."
                    )
                }

            if website["status"] == "UP":
                return {
                    "website": website["name"],
                    "status": "UP",
                    "explanation": (
                        "This website is currently healthy and "
                        "responding normally. No issue analysis is required."
                    )
                }

            cursor.execute(
                """
                SELECT status_code, response_time
                FROM monitoring_history
                WHERE website_id = %s
                ORDER BY checked_at DESC
                LIMIT 1
                """,
                (website_id,)
            )

            history = cursor.fetchone()

            response_time = website["response_time"] or 0

            status_code = (
                history["status_code"]
                if history else None
            )

    except HTTPException:
        raise

    except Exception as error:

        print("Database error during AI analysis:", error)

        raise HTTPException(
            status_code=500,
            detail="Could not retrieve website monitoring information."
        )

    finally:
        connection.close()

    try:
        explanation = generate_ai_explanation(
            website_name=website["name"],
            website_url=website["url"],
            status=website["status"],
            response_time=response_time,
            status_code=status_code
        )

        return {
            "website": website["name"],
            "status": website["status"],
            "response_time": response_time,
            "status_code": status_code,
            "explanation": explanation
        }

    except Exception as error:

        print("Groq AI error:", error)

        raise HTTPException(
            status_code=502,
            detail=(
                "AI analysis is temporarily unavailable. "
                "Please try again."
            )
        )


# ==================================================
# GET SETTINGS API
# ==================================================

@app.get("/api/settings")
def get_settings():

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                """
                SELECT
                    monitoring_interval,
                    slow_threshold,
                    request_timeout
                FROM app_settings
                WHERE id = 1
                """
            )

            settings = cursor.fetchone()

            if not settings:
                raise HTTPException(
                    status_code=404,
                    detail="Application settings not found. Please initialize the settings table."
                )

        return settings

    except HTTPException:
        raise

    except Exception as error:

        print("Settings retrieval error:", error)

        raise HTTPException(
            status_code=500,
            detail="Could not retrieve application settings."
        )

    finally:
        connection.close()


# ==================================================
# UPDATE SETTINGS API
# ==================================================

@app.put("/api/settings")
def update_settings(settings: SettingsUpdate):

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                """
                UPDATE app_settings
                SET
                    monitoring_interval = %s,
                    slow_threshold = %s,
                    request_timeout = %s
                WHERE id = 1
                """,
                (
                    settings.monitoring_interval,
                    settings.slow_threshold,
                    settings.request_timeout
                )
            )

            if cursor.rowcount == 0:

                cursor.execute(
                    """
                    SELECT id
                    FROM app_settings
                    WHERE id = 1
                    """
                )

                if not cursor.fetchone():
                    raise HTTPException(
                        status_code=404,
                        detail="Application settings not found."
                    )

        # Apply the new monitoring interval immediately.
        if scheduler.running:

            scheduler.reschedule_job(
                "website_monitoring",
                trigger=IntervalTrigger(
                    seconds=settings.monitoring_interval
                )
            )

        return {
            "message": "Settings updated successfully.",
            "settings": {
                "monitoring_interval": settings.monitoring_interval,
                "slow_threshold": settings.slow_threshold,
                "request_timeout": settings.request_timeout
            }
        }

    except HTTPException:
        raise

    except Exception as error:

        print("Settings update error:", error)

        raise HTTPException(
            status_code=500,
            detail="Could not update application settings."
        )

    finally:
        connection.close()
