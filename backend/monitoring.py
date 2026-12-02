
import time
import httpx

from database import get_connection


def get_monitoring_settings():
    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT monitoring_interval, slow_threshold, request_timeout
                FROM app_settings
                WHERE id = 1
                """
            )

            settings = cursor.fetchone()

        if not settings:
            return {
                "monitoring_interval": 60,
                "slow_threshold": 1000,
                "request_timeout": 10
            }

        return settings

    finally:
        connection.close()


def check_website(website):
    website_id = website["id"]
    url = website["url"]
    previous_status = website.get("status", "PENDING")

    settings = get_monitoring_settings()

    slow_threshold = int(settings["slow_threshold"])
    request_timeout = int(settings["request_timeout"])

    response_time = None
    status_code = None

    try:
        start_time = time.perf_counter()

        response = httpx.get(
            url,
            timeout=request_timeout,
            follow_redirects=True
        )

        end_time = time.perf_counter()

        response_time = round(
            (end_time - start_time) * 1000
        )

        status_code = response.status_code

        if status_code >= 400 or response_time > 5000:
            status = "DOWN"

        elif response_time >= slow_threshold:
            status = "SLOW"

        else:
            status = "UP"

    except httpx.RequestError:
        status = "DOWN"

    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                """
                INSERT INTO monitoring_history
                (website_id, status, response_time, status_code)
                VALUES (%s, %s, %s, %s)
                """,
                (website_id, status, response_time, status_code)
            )

            cursor.execute(
                """
                SELECT
                    SUM(
                        CASE
                            WHEN status IN ('UP', 'SLOW')
                            THEN 1 ELSE 0
                        END
                    ) * 100.0 / COUNT(*) AS uptime
                FROM monitoring_history
                WHERE website_id = %s
                AND checked_at >= NOW() - INTERVAL 30 DAY
                """,
                (website_id,)
            )

            result = cursor.fetchone()
            uptime = float(result["uptime"] or 0)

            cursor.execute(
                """
                UPDATE websites
                SET status = %s,
                    uptime = %s,
                    response_time = %s,
                    last_checked = NOW()
                WHERE id = %s
                """,
                (
                    status,
                    uptime,
                    response_time or 0,
                    website_id
                )
            )

            # Generate alerts only when status changes
            if status != previous_status:

                alert_type = None
                message = None

                if status == "DOWN":
                    alert_type = "DOWN"
                    message = (
                        f"{website['name']} is DOWN. "
                        "The website could not be reached successfully."
                    )

                elif status == "SLOW":
                    alert_type = "SLOW"
                    message = (
                        f"{website['name']} is responding slowly. "
                        f"Current response time: {response_time} ms."
                    )

                elif (
                    status == "UP"
                    and previous_status in ("SLOW", "DOWN")
                ):
                    alert_type = "RECOVERY"
                    message = (
                        f"{website['name']} is back UP and "
                        "responding normally."
                    )

                if alert_type:
                    cursor.execute(
                        """
                        INSERT INTO alerts
                        (website_id, alert_type, message)
                        VALUES (%s, %s, %s)
                        """,
                        (website_id, alert_type, message)
                    )

                    print(f"ALERT: {alert_type} - {message}")

        print(
            f"{url} | {status} | "
            f"{response_time if response_time is not None else 'N/A'} ms"
        )

    finally:
        connection.close()


def run_all_checks():
    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id, name, url, status FROM websites"
            )
            websites = cursor.fetchall()

    finally:
        connection.close()

    for website in websites:
        try:
            check_website(website)

        except Exception as error:
            print(
                f"Monitoring failed for {website['url']}: {error}"
            )


if __name__ == "__main__":
    run_all_checks()
