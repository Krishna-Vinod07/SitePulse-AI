
import os
import pymysql
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def get_connection():
    try:
        connection = pymysql.connect(
            host=os.getenv("DB_HOST"),
            port=int(os.getenv("DB_PORT", 3306)),
            user=os.getenv("DB_USER"),
            password=os.getenv("DB_PASSWORD"),
            database=os.getenv("DB_NAME"),
            cursorclass=pymysql.cursors.DictCursor,
            autocommit=True
        )

        return connection

    except pymysql.MySQLError as error:
        print("MySQL connection failed:", error)
        raise


# Test database connection
if __name__ == "__main__":
    try:
        connection = get_connection()

        print("Successfully connected to SitePulse AI database!")

        with connection.cursor() as cursor:
            cursor.execute("SHOW TABLES")
            tables = cursor.fetchall()

            print("Available tables:")
            for table in tables:
                print(table)

        connection.close()

    except Exception as error:
        print("Connection test failed:", error)
