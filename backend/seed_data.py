from tinydb import TinyDB, Query
import uuid

db = TinyDB('db.json')
places_table = db.table('places')

# Example Offline Centers (Local Dataset)
LOCAL_CENTERS = [
    {
        "name": "Sunnyvale Recycling Hub",
        "type": "Recycling Center",
        "wasteTypes": ["Plastic", "Metal", "Paper"],
        "lat": 37.3688,
        "lng": -122.0363,
        "address": "123 Solar Ave, Sunnyvale",
        "trustScore": 95,
        "status": "verified"
    },
    {
        "name": "Mountain View Compost Site",
        "type": "Compost Site",
        "wasteTypes": ["Organic"],
        "lat": 37.3861,
        "lng": -122.0839,
        "address": "456 Green St, Mountain View",
        "trustScore": 92,
        "status": "verified"
    },
    {
        "name": "Silicon Valley E-Waste",
        "type": "Scrap Shop",
        "wasteTypes": ["Hazardous", "Metal"],
        "lat": 37.3382,
        "lng": -121.8863,
        "address": "789 Circuit Rd, San Jose",
        "trustScore": 88,
        "status": "verified"
    },
    {
        "name": "Bay Area Glass Works",
        "type": "Recycling Center",
        "wasteTypes": ["Glass"],
        "lat": 37.4419,
        "lng": -122.1430,
        "address": "101 Crystal Blvd, Palo Alto",
        "trustScore": 90,
        "status": "verified"
    }
]

def seed():
    for center in LOCAL_CENTERS:
        # Check if already exists by name
        Place = Query()
        if not places_table.contains(Place.name == center['name']):
            center['id'] = str(uuid.uuid4())
            center['usageCount'] = 0
            center['isPartner'] = True
            places_table.insert(center)
            print(f"Seeded: {center['name']}")

if __name__ == "__main__":
    seed()
