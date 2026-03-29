import re

def apply_correction_rules(ai_category: str, reason: str):
    """Overrides AI classification based on strong keyword matches in the reason."""
    
    reason_lc = reason.lower()
    
    # Rule 1: Prioritize Plastic for transparent/flexible misconceptions
    plastic_keywords = ["bottle", "wrapper", "packet", "container", "polybag", "pouch"]
    if any(k in reason_lc for k in plastic_keywords):
        if ai_category == "Glass":
            return "Plastic", True
            
    # Rule 2: Food/Organic keywords
    organic_keywords = ["food", "peel", "leftover", "skin", "fruit", "vegetable", "plant", "scraps"]
    if any(k in reason_lc for k in organic_keywords):
        if ai_category != "Organic":
            return "Organic", True
            
    # Rule 3: Heavy Metal keywords
    metal_keywords = ["can", "foil", "aluminum", "tin", "scrap metal", "wire"]
    if any(k in reason_lc for k in metal_keywords):
        if ai_category != "Metal":
            return "Metal", True
            
    # Rule 4: Clear Glass identifiers
    glass_keywords = ["jar", "shard", "broken glass", "bulb", "flask"]
    if any(k in reason_lc for k in glass_keywords):
        if ai_category != "Glass":
            return "Glass", True
            
    return ai_category, False
