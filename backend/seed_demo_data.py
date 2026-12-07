"""Seed demo documents for testing all features."""
import sys
from pathlib import Path

# Add backend to path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir.parent))

from backend.app.store import get_store, new_id, now
from backend.app.ingestion import CORPUS, process_document, publish_document

# Demo PDF content
DEMO_TRAVEL_POLICY = """# Travel Policy 2024

## Domestic Travel

### Eligibility
All full-time employees are eligible for domestic travel reimbursement.

### Flight Bookings
- Book economy class for flights under 4 hours
- Business class allowed for flights over 4 hours
- Book at least 2 weeks in advance for best rates

### Accommodation
- Maximum $150 per night in metro cities
- Maximum $100 per night in other cities
- Book through approved vendors

### Meal Allowance
- Breakfast: $15
- Lunch: $25
- Dinner: $30
- Must submit itemized receipts

## International Travel

### Pre-Approval Required
All international travel must be pre-approved by department head.

### Documentation
- Valid passport (6 months validity)
- Visa arrangements handled by HR
- Travel insurance provided by company

### Reimbursement Timeline
Submit expenses within 30 days of trip completion.
"""

DEMO_LEAVE_POLICY = """# Leave Policy 2024

## Annual Leave

### Accrual
- 0-2 years: 15 days per year
- 2-5 years: 20 days per year
- 5+ years: 25 days per year

### Rules
- Maximum 10 consecutive days
- Apply 7 days in advance
- Cannot be carried forward beyond March 31

## Sick Leave

### Entitlement
12 days per year, non-cumulative

### Process
- Inform manager immediately
- Medical certificate required for 3+ days
- Half-day leave available

## Casual Leave

### Entitlement
10 days per year

### Usage
- Maximum 3 consecutive days
- Apply 24 hours in advance
- Subject to workload and approval

## Maternity/Paternity Leave

### Maternity Leave
26 weeks paid leave

### Paternity Leave
2 weeks paid leave within 6 months of birth
"""

DEMO_CODE_OF_CONDUCT = """# Employee Code of Conduct

## Professional Behavior

### Workplace Conduct
- Treat all colleagues with respect
- Maintain professional communication
- Zero tolerance for harassment
- Confidentiality is paramount

### Dress Code
- Business casual Monday-Thursday
- Casual Friday
- Professional attire for client meetings

## Conflict of Interest

### Declaration Required
Employees must declare any potential conflicts of interest.

### Outside Employment
Requires written approval from HR.

### Gifts and Entertainment
- Maximum value: $50
- Must be disclosed if exceeding limit

## Data Security

### Access Control
- Use strong passwords
- Enable 2FA on all accounts
- Lock screen when away from desk

### Information Handling
- Confidential data must not be shared externally
- Use encrypted channels for sensitive information
- Report security incidents immediately

## Social Media

### Guidelines
- Do not share confidential company information
- Clearly state personal opinions are your own
- Maintain professional image online
"""

DEMO_WFH_POLICY = """# Work From Home Policy

## Eligibility

### Who Can Apply
- Employees completed 6 months probation
- Role suitable for remote work
- Manager approval required

## Schedule

### Hybrid Model
- 3 days office, 2 days WFH
- Core hours: 10 AM - 4 PM
- Flexible start time between 8-10 AM

## Equipment

### Company Provided
- Laptop
- Monitor (upon request)
- Headset
- Keyboard and mouse

### Internet
- Minimum 50 Mbps connection required
- Reimbursement: $30/month

## Security

### Requirements
- VPN mandatory for all work
- Secure home network
- Privacy during video calls
- Locked device when not in use

## Productivity

### Expectations
- Available on Teams/Slack
- Respond within 2 hours
- Attend all scheduled meetings
- Submit weekly status report
"""


def create_demo_document(title, content, category, file_type="text/markdown"):
    """Create a demo document in the system."""
    store = get_store()
    
    doc = store.add("documents", {
        "id": new_id("doc"),
        "title": title,
        "description": f"Demo {category} policy for testing",
        "category": category,
        "fileName": f"{title.lower().replace(' ', '_')}.md",
        "fileType": file_type,
        "source": "demo_data",
        "status": "draft",
        "processingStatus": "review_required",
        "uploadedBy": "system",
        "effectiveDate": "2024-01-01",
        "storage": {
            "provider": "local",
            "publicId": f"demo_{title.lower().replace(' ', '_')}.md",
            "resourceType": "file",
            "version": "",
            "secureUrl": ""
        },
        "extractedMarkdown": content,
        "sectionCount": content.count('##'),
        "extractionWarnings": [],
        "createdAt": now()
    })
    
    ver = store.add("document_versions", {
        "documentId": doc["id"],
        "versionNumber": 1,
        "effectiveDate": "2024-01-01",
        "uploadedBy": "system",
        "status": "draft",
        "checksum": "demo_checksum"
    })
    
    store.update("documents", doc["id"], {"currentVersionId": ver["id"]})
    
    # Rebuild corpus for published docs
    CORPUS.rebuild(doc["id"], content)
    
    print(f"✅ Created: {title}")
    return doc["id"]


def create_demo_conversations():
    """Create demo conversation history."""
    store = get_store()
    
    conversations = [
        {
            "question": "What is the travel reimbursement policy?",
            "answer": "According to our Travel Policy, meal allowances are: Breakfast $15, Lunch $25, Dinner $30. For accommodation, the maximum is $150/night in metro cities and $100/night in other cities. All expenses must be submitted within 30 days of trip completion.",
            "citations": ["Travel Policy 2024"]
        },
        {
            "question": "How many sick leave days do I get?",
            "answer": "You are entitled to 12 sick leave days per year, which are non-cumulative. For leaves of 3 or more days, a medical certificate is required.",
            "citations": ["Leave Policy 2024"]
        },
        {
            "question": "Can I work from home?",
            "answer": "Yes! Our hybrid model allows 3 days in office and 2 days working from home. You must have completed 6 months probation and have manager approval. The company provides laptop, monitor, and reimburses $30/month for internet.",
            "citations": ["Work From Home Policy"]
        }
    ]
    
    try:
        for idx, conv in enumerate(conversations):
            conv_id = new_id("conv")
            store.add("conversations", {
                "id": conv_id,
                "userId": "demo_user",
                "userEmail": "employee@example.com",
                "createdAt": now(),
                "lastMessageAt": now(),
                "messageCount": 2
            })
            
            # User message
            store.add("messages", {
                "id": new_id("msg"),
                "conversationId": conv_id,
                "role": "user",
                "content": conv["question"],
                "timestamp": now()
            })
            
            # Assistant message
            store.add("messages", {
                "id": new_id("msg"),
                "conversationId": conv_id,
                "role": "assistant",
                "content": conv["answer"],
                "timestamp": now(),
                "citations": conv["citations"]
            })
        
        print(f"✅ Created {len(conversations)} demo conversations")
    except Exception as e:
        print(f"⚠️  Conversations skipped (may already exist): {e}")


def publish_all_demo_docs():
    """Publish all demo documents."""
    store = get_store()
    docs = store.list("documents", where=lambda d: d.get("source") == "demo_data")
    
    for doc in docs:
        try:
            store.update("documents", doc["id"], {
                "status": "published",
                "processingStatus": "published"
            })
            if doc.get("currentVersionId"):
                store.update("document_versions", doc["currentVersionId"], {
                    "status": "published"
                })
            print(f"✅ Published: {doc['title']}")
        except Exception as e:
            print(f"❌ Error publishing {doc['title']}: {e}")


def main():
    print("\n" + "="*60)
    print("🎯 SEEDING DEMO DATA FOR HR MITRA")
    print("="*60 + "\n")
    
    # Create demo documents
    print("📄 Creating Demo Documents...")
    create_demo_document("Travel Policy 2024", DEMO_TRAVEL_POLICY, "Travel")
    create_demo_document("Leave Policy 2024", DEMO_LEAVE_POLICY, "Leave")
    create_demo_document("Code of Conduct", DEMO_CODE_OF_CONDUCT, "Conduct")
    create_demo_document("Work From Home Policy", DEMO_WFH_POLICY, "IT")
    
    print("\n📊 Publishing Demo Documents...")
    publish_all_demo_docs()
    
    print("\n💬 Creating Demo Conversations...")
    create_demo_conversations()
    
    print("\n" + "="*60)
    print("✅ DEMO DATA SEEDED SUCCESSFULLY!")
    print("="*60)
    print("\n📋 You now have:")
    print("   • 4 published policy documents")
    print("   • 3 conversation examples")
    print("   • Full-text search enabled")
    print("\n🚀 Test the system:")
    print("   1. Login as employee@example.com")
    print("   2. Browse Policy Library")
    print("   3. View documents inline")
    print("   4. Ask questions to AI")
    print("   5. Check conversation history")
    print("\n")


if __name__ == "__main__":
    main()
