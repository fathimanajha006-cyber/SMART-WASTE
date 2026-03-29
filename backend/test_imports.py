try:
    print("Testing database.py...")
    from database import get_user_score, add_points_to_user, redeem_reward, add_place, log_verification, get_smart_ranked_places, get_heatmap_data
    print("Database OK")
    
    print("\nTesting rules.py...")
    from rules import apply_correction_rules
    print("Rules OK")
    
    print("\nTesting waste_data.py...")
    from waste_data import WASTE_CATEGORIES, WASTE_DISPOSAL_GUIDE
    print("WasteData OK")
    
    print("\nTesting ai_model.py...")
    from ai_model import predict_waste
    print("AIModel OK")
    
    print("\nAll imports successful!")
except Exception as e:
    import traceback
    traceback.print_exc()
