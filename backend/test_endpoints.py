"""Quick endpoint testing script."""
import requests
import json

BASE_URL = "http://localhost:8000"
HR_TOKEN = "dev:hr@example.com"
EMPLOYEE_TOKEN = "dev:employee@example.com"

def test_endpoint(name, method, url, token=None, data=None):
    """Test a single endpoint."""
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    if data:
        headers["Content-Type"] = "application/json"
    
    try:
        if method == "GET":
            response = requests.get(url, headers=headers, timeout=5)
        elif method == "POST":
            response = requests.post(url, headers=headers, json=data, timeout=5)
        elif method == "DELETE":
            response = requests.delete(url, headers=headers, timeout=5)
        
        status = "✅" if response.status_code < 400 else "❌"
        print(f"{status} {name}: {response.status_code}")
        return response.status_code < 400
    except Exception as e:
        print(f"❌ {name}: ERROR - {e}")
        return False

def main():
    print("\n" + "="*60)
    print("🧪 TESTING HR MITRA ENDPOINTS")
    print("="*60 + "\n")
    
    tests_passed = 0
    tests_total = 0
    
    # Health check
    print("🏥 Health Check:")
    tests_total += 1
    if test_endpoint("Health", "GET", f"{BASE_URL}/api/health"):
        tests_passed += 1
    
    # Authentication
    print("\n🔐 Authentication:")
    tests_total += 1
    if test_endpoint("HR Auth", "GET", f"{BASE_URL}/api/auth/me", HR_TOKEN):
        tests_passed += 1
    tests_total += 1
    if test_endpoint("Employee Auth", "GET", f"{BASE_URL}/api/auth/me", EMPLOYEE_TOKEN):
        tests_passed += 1
    
    # Documents (Employee)
    print("\n📚 Documents (Employee Access):")
    tests_total += 1
    if test_endpoint("List Documents", "GET", f"{BASE_URL}/api/documents", EMPLOYEE_TOKEN):
        tests_passed += 1
    
    # Documents (HR Admin)
    print("\n📋 Documents (HR Admin Access):")
    tests_total += 1
    if test_endpoint("List All Documents", "GET", f"{BASE_URL}/api/documents", HR_TOKEN):
        tests_passed += 1
    tests_total += 1
    if test_endpoint("Document Stats", "GET", f"{BASE_URL}/api/documents/stats", HR_TOKEN):
        tests_passed += 1
    
    # Questions
    print("\n💬 AI Q&A:")
    tests_total += 1
    if test_endpoint(
        "Ask Question",
        "POST",
        f"{BASE_URL}/api/questions/ask",
        EMPLOYEE_TOKEN,
        {"question": "What is the leave policy?"}
    ):
        tests_passed += 1
    
    # Conversations
    print("\n🗨️ Conversations:")
    tests_total += 1
    if test_endpoint("List Conversations", "GET", f"{BASE_URL}/api/conversations", EMPLOYEE_TOKEN):
        tests_passed += 1
    
    # Results
    print("\n" + "="*60)
    print(f"📊 TEST RESULTS: {tests_passed}/{tests_total} passed")
    print("="*60)
    
    if tests_passed == tests_total:
        print("✅ ALL TESTS PASSED! System is working correctly! 🎉")
    else:
        print(f"⚠️  {tests_total - tests_passed} test(s) failed. Check the logs above.")
    print()

if __name__ == "__main__":
    main()
