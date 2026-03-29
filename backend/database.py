from tinydb import TinyDB, Query
import uuid
import datetime
from geopy.distance import geodesic

db = TinyDB('db.json')
users_table = db.table('users')
places_table = db.table('places')
verifications_table = db.table('verifications')

def init_user_if_not_exists(user_id: str):
    User = Query()
    if not users_table.contains(User.userId == user_id):
        new_user = {
            "userId": user_id,
            "points": 0,
            "scans": [],
            "rewardsClaimed": [],
            "impact_kg": {"plastic": 0, "paper": 0, "organic": 0, "metal": 0, "glass": 0, "hazardous": 0},
            "created_at": str(datetime.datetime.now())
        }
        users_table.insert(new_user)
        return new_user
    return users_table.search(User.userId == user_id)[0]

def add_points_to_user(user_id: str, points: int, scan_details: dict = None):
    User = Query()
    user = init_user_if_not_exists(user_id)
    new_points = user['points'] + points
    
    scans = user.get('scans', [])
    impact = user.get('impact_kg', {"plastic": 0, "paper": 0, "organic": 0, "metal": 0, "glass": 0, "hazardous": 0})
    
    if scan_details:
        scan_record = {
            "date": str(datetime.datetime.now()),
            "category": scan_details.get("category"),
            "points_earned": points
        }
        scans.append(scan_record)
        
        # Estimate KG impact (rough estimate: 0.1kg per item)
        cat = scan_details.get("category", "unknown").lower()
        if cat in impact:
            impact[cat] += 0.1

    users_table.update({'points': new_points, 'scans': scans, 'impact_kg': impact}, User.userId == user_id)
    return new_points

def add_place(place_data: dict):
    place_id = str(uuid.uuid4())
    place_data['id'] = place_id
    place_data['trustScore'] = 50.0  # start at 50
    place_data['usageCount'] = 0
    place_data['status'] = 'pending'
    place_data['isPartner'] = False
    place_data['user_added'] = True
    places_table.insert(place_data)
    return place_id

def log_verification(user_id: str, place_id: str, gps: dict, image_id: str):
    Place = Query()
    place = places_table.get(Place.id == place_id)
    if not place: return False
    
    # 1. Add verification record
    v_id = str(uuid.uuid4())
    verifications_table.insert({
        "id": v_id,
        "placeId": place_id,
        "userId": user_id,
        "gps": gps,
        "imageId": image_id,
        "date": str(datetime.datetime.now())
    })
    
    # 2. Update place stats
    new_usage = place.get('usageCount', 0) + 1
    new_trust = min(100, place.get('trustScore', 50) + 2)
    
    # Auto-verify if usage > 5
    status = place.get('status', 'pending')
    if new_usage >= 5 and status == 'pending':
        status = 'verified'
        
    places_table.update({'usageCount': new_usage, 'trustScore': new_trust, 'status': status}, Place.id == place_id)
    
    # 3. Give user reward
    add_points_to_user(user_id, 200, {"category": "Verified Disposal"})
    return True

def get_smart_ranked_places(lat: float, lng: float, waste_type: str = None):
    all_places = places_table.all()
    results = []
    for p in all_places:
        dist = geodesic((lat, lng), (p['lat'], p['lng'])).kilometers
        
        # SmartScore formula
        smart_score = (50 if p.get('isPartner') else 0) + \
                      (30 if p.get('status') == 'verified' else 0) + \
                      (p.get('usageCount', 0) * 0.5) + \
                      p.get('trustScore', 50) - (dist * 5)
        
        p['distance_km'] = round(dist, 2)
        p['smart_score'] = round(smart_score, 2)
        results.append(p)
    
    # Sort by SmartScore desc
    results.sort(key=lambda x: x['smart_score'], reverse=True)
    return results

def get_heatmap_data():
    all_vs = verifications_table.all()
    # Filter for last 30 days... (simplified for demo)
    return [[v['gps']['lat'], v['gps']['lng'], 1] for v in all_vs]

def get_user_score(user_id: str):
    user = init_user_if_not_exists(user_id)
    points = user['points']
    badge = "Beginner"
    if points >= 15000: badge = "Recycling Pro 🌟"
    elif points >= 5000: badge = "Eco Hero 🦸"
    elif points >= 1000: badge = "Green Novice 🌱"

    return {
        "userId": user_id,
        "points": points,
        "badge": badge,
        "scans": user.get('scans', []),
        "impact_kg": user.get('impact_kg', {}),
        "rewardsClaimed": user.get('rewardsClaimed', [])
    }

def redeem_reward(user_id: str, cost: int = 20000):
    User = Query()
    user = init_user_if_not_exists(user_id)
    
    if user['points'] < cost:
        return {"success": False, "message": f"Not enough points. Need {cost}."}
    
    new_points = user['points'] - cost
    voucher_code = f"ECO-{str(uuid.uuid4())[:8].upper()}"
    
    rewards = user.get('rewardsClaimed', [])
    rewards.append({
        "voucher": voucher_code,
        "date": str(datetime.datetime.now())
    })
    
    users_table.update({'points': new_points, 'rewardsClaimed': rewards}, User.userId == user_id)
    return {
        "success": True, 
        "voucherCode": voucher_code, 
        "message": "Eco Reward redeemed successfully!"
    }

def get_nearest_centers_by_type(lat: float, lng: float, waste_type: str, limit: int = 3):
    """Local Proximity Search (Offline) using Haversine/Geodesic distance."""
    Place = Query()
    all_places = places_table.all()
    results = []
    
    # Simple mapping to normalized types
    target_type = waste_type.split()[0].lower() # "Plastic Waste" -> "plastic"
    
    for p in all_places:
        # Check if the facility accepts this waste type
        # Accepts if generic 'General' or specific match
        accepted = p.get('wasteTypes', [])
        if any(target_type in t.lower() or t.lower() == 'general' for t in accepted):
            dist = geodesic((lat, lng), (p['lat'], p['lng'])).kilometers
            
            name = p.get('name')
            if p.get('user_added'):
                name += " ⭐"
                
            p_res = {
                "name": name,
                "address": p.get('address', 'Community Spot'),
                "distance_km": round(dist, 2),
                "lat": p['lat'],
                "lng": p['lng']
            }
            results.append(p_res)
            
    # Sort by distance
    results.sort(key=lambda x: x['distance_km'])
    return results[:limit]
