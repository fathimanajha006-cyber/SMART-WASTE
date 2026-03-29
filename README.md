# Smart Waste Segregation Assistant (Online Mode) ♻️

A full-stack, AI-powered platform designed for community-driven recycling and gamified waste management. Uses server-side neural classification and proximity-aware facility search.

## 🚀 Key Features
- **Neural Engine (Offline/Local)**: High-speed waste classification using `MobileNetV2` (Python/PyTorch) running on the server.
- **Proximity Bundling**: Scans automatically detect and recommend the **3-5 nearest disposal hubs** filtered by waste type (e.g., Plastic centers only for plastic items).
- **Community Crowdsourcing**: The map allows any user to manually add new recycling centers. Verified community-added spots are marked with a `⭐`.
- **Gamified Impact**: Earn points for every correct scan and disposal verification. Tracks your **KG of waste diverted** and CO2 savings.

## 🛠 Tech Stack
- **Backend**: FastAPI (Python), PyTorch (Inference), TinyDB (Persistence), Geopy (Haversine).
- **Frontend**: React, Vite, Tailwind CSS, Leaflet (Maps), Lucide (Icons).

## 📂 Project Structure
- `backend/main.py`: Core REST API & Frontend Serving.
- `backend/ai_model.py`: Local neural classification engine.
- `backend/database.py`: TinyDB helpers for users, places, and impact.
- `frontend/src/App.jsx`: Main interface with Tab switching (Scan, Map, Rewards).
- `frontend/src/components/ResultCard.jsx`: Dynamic bundled AI + Proximity result display.

## 🏃 Run Locally
1. **Model Weights**: On first start, the system downloads ~14MB of pre-trained weights.
2. **Start Server**:
   ```bash
   cd backend
   python main.py
   ```
3. **Open App**: Navigate to `http://127.0.0.1:8000/`.

## 📍 Nearby Intelligence
The assistant identifies hubs like **Sunnyvale Recycling**, **Mountain View Compost**, and **Silicon Valley E-Waste**. Any center added by the community via the "Map" tab becomes globally available in the proximity results instantly!

---

**Built with ❤️ for a Greener Planet.**
