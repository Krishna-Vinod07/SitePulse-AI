from ai_analysis import generate_ai_explanation

result = generate_ai_explanation(
    website_name="Google",
    website_url="https://www.google.com",
    status="SLOW",
    response_time=2500,
    status_code=200
)

print("\nSitePulse AI Explanation:")
print(result)