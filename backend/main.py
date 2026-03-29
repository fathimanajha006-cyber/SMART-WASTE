import uvicorn
import os
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import httpx
from geopy.distance import geodesic
import time

from ai_model import predict_waste
from waste_data import WASTE_CATEGORIES, WASTE_DISPOSAL_GUIDE
from database import get_user_score, add_points_to_user, redeem_reward, add_place, log_verification, get_smart_ranked_places, get_heatmap_data, get_nearest_centers_by_type
from rules import apply_correction_rules

app = FastAPI(title="Smart Waste Segregation Assistant API")

# Allow CORS for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for demo purposes
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# the frontend dist directory will be served at the root
frontend_dist = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")

class RedeemRequest(BaseModel):
    userId: str

@app.post("/predict")
async def predict_waste_endpoint(file: UploadFile = File(...), userId: Optional[str] = None, lat: Optional[float] = None, lng: Optional[float] = None):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image.")
    
    contents = await file.read()
    
    try:
        # 1. AI Output from Local MobileNetv2
        prediction = predict_waste(contents, WASTE_CATEGORIES)
        
        predicted_label = prediction.get("category", "Uncertain")
        confidence = prediction.get("confidence", 0)
        reason = prediction.get("reason", "")
        
        if "error" in prediction:
             return {"error": prediction["error"], "source": "Gemini 2.5 Flash (Online)"}

        # 2. Apply Rule-Based Correction Layer
        final_category, was_overridden = apply_correction_rules(predicted_label, reason)
        
        # 3. Confidence Threshold Logic (Strict Mode)
        is_verified = False
        status = "Verified"
        if confidence < 0.75: # User specified threshold
            status = "Uncertain"
            is_verified = False
        else:
            is_verified = True

        # 4. Map to details (Disposal Guide)
        guide_info = WASTE_DISPOSAL_GUIDE.get(f"{final_category} Waste (e.g., bottles, bags)", {})
        if not guide_info:
             # Basic mapping if long key fails
             guide_info = next((v for k, v in WASTE_DISPOSAL_GUIDE.items() if k.startswith(final_category)), {})
             
        # Gamification: calculate points
        points_awarded = 100 # base
        if "Hazardous" in final_category:
            points_awarded = 300
        
        new_total_points = 0
        if userId and is_verified:
            new_total_points = add_points_to_user(
                userId, 
                points_awarded, 
                {"category": final_category, "confidence": confidence}
            )

        # 5. Locate nearest centers bundled in result
        nearest = []
        if lat is not None and lng is not None:
             nearest = get_nearest_centers_by_type(lat, lng, final_category)

        return {
            "category": final_category,
            "confidence": confidence,
            "uncertain": not is_verified,
            "status": status,
            "verified": is_verified,
            "source": prediction.get("source", "Gemini 2.5 Flash (Online)"),
            "icon": guide_info.get("icon", "❓"),
            "disposal": guide_info.get("disposal", "Disposal Guidelines Pending Local System."),
            "suggestions": guide_info.get("suggestions", []),
            "points_awarded": points_awarded if is_verified else 0,
            "new_total_points": new_total_points,
            "nearest_centers": nearest
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/confirm-prediction")
async def confirm_prediction_endpoint(userId: str, category: str):
    """Award points manually after user confirms an uncertain classification."""
    points = 100
    if "Hazardous" in category: points = 300
    
    new_total = add_points_to_user(userId, points, {"category": category, "manual_confirm": True})
    return {"success": True, "points_awarded": points, "new_total_points": new_total}

@app.get("/user-score")
def user_score_endpoint(userId: str):
    """Retrieve the current user's gamification points and history."""
    return get_user_score(userId)

@app.post("/redeem-reward")
def redeem_reward_endpoint(request: RedeemRequest):
    """Attempt to redeem 20k points for a voucher."""
    res = redeem_reward(request.userId)
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res["message"])
    return res

# Cache for recycling centers to avoid Overpass rate-limits
recycling_cache = {"timestamp": 0, "lat": 0, "lng": 0, "data": []}

@app.get("/recycling-centers")
async def get_recycling_centers(lat: float, lng: float):
    """Hybrid locator combining OpenStreetMap and Smart Trust Scores."""
    global recycling_cache
    now = time.time()
    
    # 1. Start with our Smart intelligence
    smart_places = get_smart_ranked_places(lat, lng)
    
    # 2. Supplement with OpenStreetMap if we are low on local places
    if len(smart_places) < 10:
        overpass_url = "http://overpass-api.de/api/interpreter"
        query = f"""
        [out:json][timeout:25];
        node["amenity"="recycling"](around:5000,{lat},{lng});
        out body;
        """
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(overpass_url, data={'data': query}, timeout=15.0)
                data = response.json()
            
            elements = data.get('elements', [])
            for el in elements:
                r_lat = el.get('lat')
                r_lon = el.get('lon')
                tags = el.get('tags', {})
                name = tags.get('name', 'Recycling Location')
                
                # Check if we already have it from Osm
                if not any(p.get('lat') == r_lat and p.get('lng') == r_lon for p in smart_places):
                    smart_places.append({
                        "id": f"osm-{el.get('id')}",
                        "name": name,
                        "lat": r_lat,
                        "lng": r_lon,
                        "distance_km": round(geodesic((lat, lng), (r_lat, r_lon)).kilometers, 2),
                        "status": "verified (OSM)",
                        "trustScore": 70,
                        "usageCount": 0
                    })
        except: pass

    # Sort final list
    smart_places.sort(key=lambda x: x.get('smart_score', 0) if 'smart_score' in x else -x['distance_km'], reverse=True)
    return smart_places[:20]

@app.post("/places")
@app.post("/add-center")
async def add_place_endpoint(name: str, type: str, lat: float, lng: float, wasteTypes: str = ""):
    """Crowdsource a new disposal location (Online Alias for POST /add-center)."""
    place_id = add_place({
        "name": name,
        "type": type,
        "lat": lat,
        "lng": lng,
        "wasteTypes": wasteTypes.split(",") if wasteTypes else ["General"]
    })
    return {"id": place_id, "status": "pending", "message": "Center submitted! Including ⭐ prefix."}

@app.post("/verify-disposal")
async def verify_disposal_endpoint(userId: str, placeId: str, lat: float, lng: float, file: UploadFile = File(...)):
    """Log a real disposal action with photo proof."""
    # In a real app, we would save the file to Disk/S3
    image_id = f"proof_{uuid.uuid4().hex[:8]}"
    success = log_verification(userId, placeId, {"lat": lat, "lng": lng}, image_id)
    if not success:
        raise HTTPException(status_code=404, detail="Place not found")
    return {"message": "Disposal verified! +200 Points earned.", "points_bonus": 200}

@app.get("/heatmap")
def get_heatmap_endpoint():
    """Returns coordinate points for activity heatmap."""
    return get_heatmap_data()

@app.get("/partners")
def get_partners():
    """List verified recycling partners."""
    return [{"name": "GreenLife Recycling", "type": "Partner", "capacity": "Moderate"}]

# Mount Catch-all for React frontend (must be after all API routes)
if os.path.exists(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")
    
    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        # Serve index.html for unknown routes to support SPA routing
        index_path = os.path.join(frontend_dist, "index.html")
        file_path = os.path.join(frontend_dist, full_path)
        
        if full_path and os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        
        if os.path.exists(index_path):
            return FileResponse(index_path)
        return {"message": "Frontend build not found. Please run npm run build in frontend directory."}
else:
    @app.get("/")
    def read_root():
        return {"message": "Frontend build not found at " + frontend_dist}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
