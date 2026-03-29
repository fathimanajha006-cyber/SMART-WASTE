import google.generativeai as genai
import os
from dotenv import load_dotenv
import json
from PIL import Image
from io import BytesIO
import PIL.Image

# Load environment variables from .env
load_dotenv()

# Configure Gemini API
API_KEY = os.getenv("GEMINI_API_KEY")

if API_KEY and API_KEY != "your_api_key_here":
    genai.configure(api_key=API_KEY)
else:
    print("WARNING: GEMINI_API_KEY not found or using placeholder. Please update .env file.")

# Model selection - using Gemini 2.5 Flash as requested
MODEL_NAME = "gemini-2.5-flash"

def predict_waste(image_bytes: bytes, candidate_labels: list[str]):
    """
    Advanced Online classification using Gemini 2.5 Flash.
    Returns structured JSON with category, confidence, and reasoning.
    """
    # Ensure fresh load of .env
    load_dotenv(override=True)
    current_key = os.getenv("GEMINI_API_KEY")

    if not current_key or current_key == "your_api_key_here":
        print("❌ Prediction failed: GEMINI_API_KEY is missing or placeholder.")
        return {"error": "API Key is missing. Please set GEMINI_API_KEY in the backend/.env file."}

    # Re-configure to be sure
    genai.configure(api_key=current_key)
    print(f"📡 API Key detected. Starting Gemini analysis with model: {MODEL_NAME}")

    try:
        # 1. Initialize the model
        model = genai.GenerativeModel(MODEL_NAME)

        # 2. Prepare the image
        img = PIL.Image.open(BytesIO(image_bytes))

        # 3. Construct the prompt
        prompt = f"""
        Analyze this image and classify the waste item into exactly one of these categories:
        {', '.join(candidate_labels)}

        Return your response ONLY as a JSON object with the following fields:
        {{
          "category": "The matched category from the list",
          "confidence": 0.95, (a number between 0 and 1)
          "reason": "Brief explanation of why it fits this category"
        }}

        Be strict. If you are unsure, provide the closest match but lower the confidence.
        If it's absolutely not waste or clearly not identifiable, use "Uncertain".
        """

        # 4. Generate response
        response = model.generate_content([prompt, img])
        
        # 5. Extract JSON from response
        text_response = response.text.strip()
        
        # Handle cases where Gemini wraps JSON in markdown blocks
        if "```json" in text_response:
            text_response = text_response.split("```json")[-1].split("```")[0].strip()
        elif "```" in text_response:
            text_response = text_response.split("```")[-1].split("```")[0].strip()

        data = json.loads(text_response)

        # Ensure the category is one of the candidates (capitalized)
        category = data.get("category", "Uncertain")
        # Standardize capitalization to match candidate list if possible
        for candidate in candidate_labels:
            if candidate.lower() == category.lower():
                category = candidate
                break
        
        return {
            "category": category,
            "confidence": data.get("confidence", 0.0),
            "reason": data.get("reason", "Analyzed by Gemini AI."),
            "source": "Gemini 2.5 Flash (Online Core)"
        }

    except Exception as e:
        print(f"Gemini API Error: {e}")
        import traceback
        traceback.print_exc()
        return {
            "error": "Failed to communicate with Gemini API.",
            "details": str(e)
        }
