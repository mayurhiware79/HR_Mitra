# 📚 API Documentation

Complete API reference for HR Mitra backend.

**Base URL**: `http://localhost:8000` (development)  
**Authentication**: Bearer token (JWT)

---

## 🔐 Authentication

All endpoints require Bearer token except `/api/health`.

```http
Authorization: Bearer <token>
```

**Dev Mode Tokens:**
- `Bearer dev:hr@example.com` - HR Admin
- `Bearer dev:employee@example.com` - Employee

---

## 📋 Endpoints

### Health Check
```http
GET /api/health
```
Returns system status and document count.

### Authentication
```http
GET /api/auth/me
```
Get current user information.

### Documents

**List Documents**
```http
GET /api/documents
```
Returns documents based on user role (HR admins see all, employees see published only).

**Get Document**
```http
GET /api/documents/{id}
```
Get document details.

**Upload Document** (HR Admin only)
```http
POST /api/documents/upload
Content-Type: multipart/form-data

Fields:
- file: Document file (PDF, DOCX, MD, TXT)
- title: Document title
- category: Category name
- description: Optional description
- effectiveDate: Date (YYYY-MM-DD)
```

**Publish Document** (HR Admin only)
```http
POST /api/documents/{id}/publish
```

**Archive Document** (HR Admin only)
```http
POST /api/documents/{id}/archive
```

**Delete Document** (HR Admin only)
```http
DELETE /api/documents/{id}
```

**Stream Document**
```http
GET /api/documents/{id}/stream
```
Returns document file for inline viewing.

**Get Extracted Text**
```http
GET /api/documents/{id}/markdown
```
Returns extracted markdown from document.

### Questions

**Ask Question**
```http
POST /api/questions/ask
Content-Type: application/json

{
  "question": "What is the leave policy?",
  "conversationId": "optional-conv-id"
}
```

Returns answer with citations and confidence score.

**List Conversations**
```http
GET /api/questions/conversations
```
Returns user's conversation history.

**Get Conversation**
```http
GET /api/questions/conversations/{id}
```
Returns full conversation with all messages.

**Submit Feedback**
```http
POST /api/questions/feedback
Content-Type: application/json

{
  "messageId": "msg_id",
  "rating": "helpful" or "not_helpful",
  "comment": "Optional feedback"
}
```

---

## 🚨 Error Responses

Standard error format:
```json
{
  "detail": "Error message"
}
```

**HTTP Status Codes:**
- `200` - Success
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `413` - File Too Large
- `415` - Unsupported Media Type
- `500` - Internal Server Error

---

## 📖 Interactive Docs

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## 🧪 Testing Examples

**Using cURL:**
```bash
# Health check
curl http://localhost:8000/api/health

# Get current user
curl -H "Authorization: Bearer dev:hr@example.com" \
  http://localhost:8000/api/auth/me

# Ask a question
curl -X POST http://localhost:8000/api/questions/ask \
  -H "Authorization: Bearer dev:employee@example.com" \
  -H "Content-Type: application/json" \
  -d '{"question": "What is the leave policy?"}'
```

**Using Python:**
```python
import requests

BASE_URL = "http://localhost:8000"
TOKEN = "dev:hr@example.com"
headers = {"Authorization": f"Bearer {TOKEN}"}

# Get documents
response = requests.get(f"{BASE_URL}/api/documents", headers=headers)
documents = response.json()

# Ask question
response = requests.post(
    f"{BASE_URL}/api/questions/ask",
    headers=headers,
    json={"question": "What is the probation period?"}
)
answer = response.json()
```

---

For complete API details, visit the interactive documentation at http://localhost:8000/docs
