# Frontend Integration Guide

## API Endpoints

### 1. Get Experts List
```
GET /api/experts
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Experts retrieved successfully",
  "data": [
    {
      "_id": "...",
      "expertId": "uuid-string",
      "name": "Rahul",
      "specialty": "Gym Expert",
      "description": "Certified Gym Expert specializing in personalized workout plans",
      "isAI": true,
      "instruction": "...",
      "imageId": "gridfs-file-id",
      "imageUrl": "/api/experts/image/gridfs-file-id",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

### 2. Migration Setup (One-time)
```bash
# Run these commands to populate experts and images in database
npm run migrate:experts
npm run migrate:expert-images
```

## Socket Events

### Connect to Expert
```javascript
socket.emit('connect_to_expert', {
  expertId: 'uuid-string'
});

// Listen for connection confirmation
socket.on('expert_connected', (data) => {
  console.log('Connected to expert:', data.expert);
  console.log('Conversation ID:', data.conversationId);
});
```

### Send Message to Expert
```javascript
socket.emit('send_message_to_expert', {
  expertId: 'uuid-string',
  message: 'Hello, I need help with my workout plan',
  userDetails: {
    age: 25,
    weight: 70,
    height: 175,
    goal: 'weight loss'
  }
});

// Listen for message confirmation
socket.on('message_sent', (data) => {
  console.log('Message sent:', data.message);
});

// Listen for expert response
socket.on('expert_response', (data) => {
  console.log('Expert response:', data.message);
});
```

## Frontend Implementation Example

```javascript
import io from 'socket.io-client';

class ExpertChat {
  constructor(token, serverUrl = 'http://localhost:8000') {
    this.socket = io(serverUrl, {
      auth: { token }
    });
    
    this.setupListeners();
  }
  
  setupListeners() {
    this.socket.on('expert_connected', (data) => {
      this.onExpertConnected(data);
    });
    
    this.socket.on('expert_response', (data) => {
      this.onExpertResponse(data);
    });
    
    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }
  
  connectToExpert(expertId) {
    this.socket.emit('connect_to_expert', { expertId });
  }
  
  sendMessage(expertId, message, userDetails) {
    this.socket.emit('send_message_to_expert', {
      expertId,
      message,
      userDetails
    });
  }
  
  onExpertConnected(data) {
    // Update UI to show connected expert
    console.log('Connected to:', data.expert.name);
  }
  
  onExpertResponse(data) {
    // Display expert response in chat
    console.log(`${data.message.expertName}: ${data.message.content}`);
  }
}

// Usage
// For localhost
const expertChat = new ExpertChat(userToken);

// For different PC (replace with actual IP)
const expertChat = new ExpertChat(userToken, 'http://192.168.1.100:8000');

expertChat.connectToExpert('expert-uuid');
expertChat.sendMessage('expert-uuid', 'Hello!', {
  age: 25,
  weight: 70,
  height: 175,
  goal: 'muscle gain'
});
```

## Required User Details for Expert Consultation

When sending messages to experts, include user physical details:
- `age`: Number
- `weight`: Number (in kg)
- `height`: Number (in cm)  
- `goal`: String (e.g., 'weight loss', 'muscle gain', 'flexibility')

## Network Configuration

### For Different PCs:
```javascript
// Replace 192.168.1.100 with the actual IP of the PC running the backend
const API_BASE_URL = 'http://192.168.1.100:8000';
const SOCKET_URL = 'http://192.168.1.100:8000';

// API calls
fetch(`${API_BASE_URL}/api/experts`, {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// Socket connection
const socket = io(SOCKET_URL, {
  auth: { token }
});
```

### Environment Variables:
```javascript
// .env file
REACT_APP_API_URL=http://192.168.1.100:8000
REACT_APP_SOCKET_URL=http://192.168.1.100:8000

// Usage in code
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:8000');
```

## Error Handling

Listen for error events:
```javascript
socket.on('error', (error) => {
  console.error('Error:', error.message);
  // Handle specific errors:
  // - "Expert not found"
  // - "Message cannot be empty"
  // - "Failed to connect to expert"
});
```