# ♻️ Smart Waste Segregation Assistant: Master Instruction Guide

Copy this entire markdown file into a new chat with **Antigravity** to replicate the full-stack, AI-powered Smart Waste application in a new system.

---

## 🏗️ Project Overview
Build a high-performance waste classification and disposal locator system that works **offline/online** using a local server-side neural engine.

### Core Features:
1. **AI Classifier**: Neural classification using `MobileNetV2` (PyTorch).
2. **Proximity Search**: Bundled nearest disposal centers (Top 3-5) based on user GPS and waste type.
3. **Crowdsourcing**: Community-submitted facilities marked with `⭐` and indexed in real-time.
4. **Gamification**: Point rewards, badges, and Eco-Impact tracking (KG diverted).

---

## 🛠️ Phase 1: Backend & AI Logic
**Ask Antigravity to:**
1. Initialize a **FastAPI** backend with a virtual environment.
2. Create `ai_model.py` using **PyTorch** and `torchvision.models.mobilenet_v2` for offline inference.
3. Implement a **Category Mapping** dictionary to map ImageNet IDs to: `Plastic, Paper, Organic, Metal, Glass, Hazardous`.
4. Implement an image preprocessing pipeline (Resize 224x224, Normalization).
5. Add a **Strict Confidence Gate**: If confidence < 0.75, return `uncertain: true`.

---

## 🗺️ Phase 2: Database & Proximity
**Ask Antigravity to:**
1. Use **TinyDB** for local server-side storage (Users, Places, Verifications).
2. Implement **Haversine/Geodesic** distance calculation using `geopy`.
3. Build a function `get_nearest_centers_by_type(lat, lng, waste_type)` that:
   - Filters centers by categories they accept.
   - Includes user-added centers marked with `⭐`.
   - Returns the nearest 3 facilities.
4. Create a **Seeding Script** with initial recycling hubs for Sunnyvale/Mountain View area.

---

## 🎮 Phase 3: REST API & Gamification
**Ask Antigravity to:**
1. Expose `POST /predict?userId=...&lat=...&lng=...`:
   - Returns classification + bundled nearest centers + `uncertain` flag.
2. Expose `POST /confirm-prediction`:
   - Awards points manually after a user confirms an "uncertain" scan.
3. Expose `POST /verify-disposal`:
   - Logs photo proof and increases the trust score of the facility.
4. Expose `GET /user-score`:
   - Returns points, badges, and KG impact tracking.

---

## 🎨 Phase 4: Frontend (React & Tailwind)
**Ask Antigravity to:**
1. Create a **React (Vite)** project with **Tailwind CSS** and **Lucide-react icons**.
2. Build a **Unified Serving Layer**: Backend serves `frontend/dist`.
3. Create the following components:
   - `ImageUploader`: Camera/File input.
   - `ResultCard`: Premium UI for AI results + **Proximity List**.
   - `MapLocator`: Leaflet-based map showing all centers and heatmap.
   - `RewardsDashboard`: User profile with impact metrics.
   - `AddPlaceForm`: Crowdsourcing form for new disposal spots.

---

## 🧠 Critical AI Prompts (Rules)
*Ensure Antigravity applies these rules in `rules.py`:*
- "Water bottles", "containers", and "clear packaging" must always be classified as **Plastic**.
- "Beer bottles", "jars", and "thick glass" must be **Glass**.
- "Batteries" and "Lighters" must be **Hazardous**.

---

## 🚀 Final Integration Prompt:
> "Antigravity, please build the Smart Waste Segregation Assistant. Use a local MobileNetV2 model for the backend, TinyDB for storage, and React for the frontend. Ensure the /predict endpoint bundles the 3 nearest recycling centers (including ⭐ crowdsourced ones) using user GPS coordinates. If AI confidence is < 0.75, show a manual confirmation box before awarding points."

---

**Project DNA:**
- Backend: Python 3.10+ (FastAPI)
- ML: PyTorch (torch, torchvision)
- Database: TinyDB
- UI: React 18+ (Vite)
