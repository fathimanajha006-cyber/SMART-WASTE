import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY or API_KEY == "your_api_key_here":
    print("❌ ERROR: No valid API Key found in .env")
    exit(1)

genai.configure(api_key=API_KEY)

try:
    # Try a simple text-only query to see if the key is valid
    model = genai.GenerativeModel("gemini-1.5-flash")
    response = model.generate_content("Say 'API Key is Working!'")
    print(f"✅ SUCCESS: {response.text.strip()}")
except Exception as e:
    print(f"❌ API KEY ERROR: {e}")
