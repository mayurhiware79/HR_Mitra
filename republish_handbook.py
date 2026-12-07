"""Re-publish the handbook if it's archived."""
import sys
import json
from pathlib import Path

# Update the store to publish the handbook
store_path = Path(__file__).parent / "backend" / ".data" / "store.json"
if not store_path.exists():
    print(f"Store not found at {store_path}")
    sys.exit(1)

with open(store_path, 'r', encoding='utf-8') as f:
    store = json.load(f)

# Find the handbook
handbook = None
for doc in store.get('documents', []):
    if doc.get('source') == 'handbook':
        handbook = doc
        break

if not handbook:
    print("Handbook not found in store")
    sys.exit(0)

if handbook.get('status') == 'archived':
    print(f"Handbook is archived (ID: {handbook['id']}). Re-publishing...")
    handbook['status'] = 'published'
    handbook['processingStatus'] = 'published'
    
    with open(store_path, 'w', encoding='utf-8') as f:
        json.dump(store, f, indent=1, ensure_ascii=False)
    
    print("✓ Handbook re-published successfully")
else:
    print(f"Handbook already published (status: {handbook.get('status')})")
