# Diet Plan API - Frontend Integration Guide

## Overview
This API provides personalized diet plans for users based on their physical details and fitness goals. The system supports three plan types:
- **Weight Loss** (`weight_loss`)
- **Weight Gain** (`weight_gain`)
- **Maintain Weight** (`maintain_weight`)

The API intelligently checks if a diet plan already exists in the database before generating a new one using AI.

---

## Base URL
```
https://your-backend-url.com/api/diet-plan
```

---

## Authentication
All endpoints require authentication. Include the JWT token in the request headers:

```javascript
headers: {
  'Authorization': 'Bearer YOUR_JWT_TOKEN',
  'Content-Type': 'application/json'
}
```

---

## API Endpoints

### 1. Get or Create Diet Plan
**Endpoint:** `POST /api/diet-plan/get-or-create`

**Description:** This is the main endpoint. It checks if a diet plan exists in the database for the user and plan type. If found, returns the cached plan. If not, generates a new AI-powered plan and saves it.

**Request Body:**
```json
{
  "planType": "weight_loss"
}
```

**Plan Types:**
- `"weight_loss"` - For users wanting to lose weight
- `"weight_gain"` - For users wanting to gain weight
- `"maintain_weight"` - For users wanting to maintain current weight

**Success Response (200 - From Cache):**
```json
{
  "success": true,
  "message": "Diet plan retrieved from database",
  "fromCache": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f191e810c19729de860ea",
    "planType": "weight_loss",
    "targetCalories": 1800,
    "meals": [
      {
        "name": "Breakfast",
        "time": "8:00 AM",
        "items": [
          {
            "food": "Oatmeal with berries",
            "quantity": "1 cup",
            "calories": 300,
            "protein": 10,
            "carbs": 54,
            "fats": 6
          },
          {
            "food": "Boiled eggs",
            "quantity": "2 eggs",
            "calories": 140,
            "protein": 12,
            "carbs": 1,
            "fats": 10
          }
        ],
        "totalCalories": 440,
        "notes": "Start your day with protein and complex carbs"
      },
      {
        "name": "Mid-Morning Snack",
        "time": "11:00 AM",
        "items": [
          {
            "food": "Apple",
            "quantity": "1 medium",
            "calories": 95,
            "protein": 0,
            "carbs": 25,
            "fats": 0
          },
          {
            "food": "Almonds",
            "quantity": "10 pieces",
            "calories": 70,
            "protein": 3,
            "carbs": 2,
            "fats": 6
          }
        ],
        "totalCalories": 165,
        "notes": "Healthy snack to keep energy levels up"
      }
      // ... more meals
    ],
    "macroTargets": {
      "protein": 135,
      "carbs": 180,
      "fats": 50
    },
    "guidelines": [
      "Drink 8-10 glasses of water daily",
      "Avoid processed and sugary foods",
      "Eat meals at regular intervals",
      "Include variety of fruits and vegetables",
      "Get adequate sleep (7-8 hours)"
    ],
    "generatedBy": "AI",
    "userDetails": {
      "age": 25,
      "weight": 70,
      "height": 170,
      "gender": "male"
    },
    "createdAt": "2025-12-20T18:00:00.000Z",
    "updatedAt": "2025-12-20T18:00:00.000Z"
  }
}
```

**Success Response (201 - Newly Created):**
Same structure as above, but with `fromCache: false` and status code 201.

**Error Responses:**

```json
// 400 - Invalid plan type
{
  "success": false,
  "message": "Invalid plan type. Must be 'weight_loss', 'weight_gain', or 'maintain_weight'"
}

// 404 - Physical details not found
{
  "success": false,
  "message": "Physical details not found. Please complete your profile first."
}

// 500 - Server error
{
  "success": false,
  "message": "Failed to get or create diet plan",
  "error": "Error details"
}
```

---

### 2. Get Existing Diet Plan
**Endpoint:** `GET /api/diet-plan?planType=weight_loss`

**Description:** Retrieves an existing diet plan without generating a new one.

**Query Parameters:**
- `planType` (optional) - Filter by plan type

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    // Same structure as above
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Diet plan not found"
}
```

---

### 3. Delete Diet Plan
**Endpoint:** `DELETE /api/diet-plan`

**Description:** Deletes an existing diet plan. Use this when you want to regenerate a fresh plan.

**Request Body:**
```json
{
  "planType": "weight_loss"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Diet plan deleted successfully"
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Diet plan not found"
}
```

---

## Frontend Implementation Examples

### React/TypeScript Example

#### 1. API Service Setup

```typescript
// services/dietPlanApi.ts
import axios from 'axios';

const API_BASE_URL = 'https://your-backend-url.com/api';

export interface DietPlanItem {
  food: string;
  quantity: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface Meal {
  name: string;
  time: string;
  items: DietPlanItem[];
  totalCalories: number;
  notes?: string;
}

export interface MacroTargets {
  protein: number;
  carbs: number;
  fats: number;
}

export interface DietPlan {
  _id: string;
  userId: string;
  planType: 'weight_loss' | 'weight_gain' | 'maintain_weight';
  targetCalories: number;
  meals: Meal[];
  macroTargets: MacroTargets;
  guidelines: string[];
  generatedBy: string;
  userDetails: {
    age: number;
    weight: number;
    height: number;
    gender: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface DietPlanResponse {
  success: boolean;
  message?: string;
  data?: DietPlan;
  fromCache?: boolean;
}

export const dietPlanApi = {
  // Get or create diet plan
  getOrCreateDietPlan: async (
    planType: 'weight_loss' | 'weight_gain' | 'maintain_weight',
    token: string
  ): Promise<DietPlanResponse> => {
    const response = await axios.post(
      `${API_BASE_URL}/diet-plan/get-or-create`,
      { planType },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Get existing diet plan
  getDietPlan: async (
    token: string,
    planType?: string
  ): Promise<DietPlanResponse> => {
    const url = planType 
      ? `${API_BASE_URL}/diet-plan?planType=${planType}`
      : `${API_BASE_URL}/diet-plan`;
    
    const response = await axios.get(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  },

  // Delete diet plan
  deleteDietPlan: async (
    planType: 'weight_loss' | 'weight_gain' | 'maintain_weight',
    token: string
  ): Promise<DietPlanResponse> => {
    const response = await axios.delete(
      `${API_BASE_URL}/diet-plan`,
      {
        data: { planType },
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  }
};
```

#### 2. React Component Example

```tsx
// components/DietPlanPage.tsx
import React, { useState, useEffect } from 'react';
import { dietPlanApi, DietPlan, Meal } from '../services/dietPlanApi';

type PlanType = 'weight_loss' | 'weight_gain' | 'maintain_weight';

const DietPlanPage: React.FC = () => {
  const [selectedPlanType, setSelectedPlanType] = useState<PlanType>('weight_loss');
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);

  // Get token from your auth system
  const token = localStorage.getItem('authToken') || '';

  const fetchDietPlan = async (planType: PlanType) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await dietPlanApi.getOrCreateDietPlan(planType, token);
      
      if (response.success && response.data) {
        setDietPlan(response.data);
        setFromCache(response.fromCache || false);
      } else {
        setError(response.message || 'Failed to fetch diet plan');
      }
    } catch (err: any) {
      if (err.response?.status === 404) {
        setError('Please complete your physical details first');
      } else {
        setError(err.response?.data?.message || 'An error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePlanTypeChange = (planType: PlanType) => {
    setSelectedPlanType(planType);
    fetchDietPlan(planType);
  };

  const handleRegeneratePlan = async () => {
    if (!dietPlan) return;
    
    setLoading(true);
    try {
      // Delete existing plan
      await dietPlanApi.deleteDietPlan(selectedPlanType, token);
      // Fetch new plan
      await fetchDietPlan(selectedPlanType);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to regenerate plan');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDietPlan(selectedPlanType);
  }, []);

  if (loading) {
    return <div className="loading">Generating your personalized diet plan...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (!dietPlan) {
    return <div>No diet plan available</div>;
  }

  return (
    <div className="diet-plan-container">
      <header className="diet-plan-header">
        <h1>Your Personalized Diet Plan</h1>
        {fromCache && (
          <span className="cache-badge">Loaded from saved plan</span>
        )}
      </header>

      {/* Plan Type Selector */}
      <div className="plan-type-selector">
        <button
          className={selectedPlanType === 'weight_loss' ? 'active' : ''}
          onClick={() => handlePlanTypeChange('weight_loss')}
        >
          Weight Loss
        </button>
        <button
          className={selectedPlanType === 'weight_gain' ? 'active' : ''}
          onClick={() => handlePlanTypeChange('weight_gain')}
        >
          Weight Gain
        </button>
        <button
          className={selectedPlanType === 'maintain_weight' ? 'active' : ''}
          onClick={() => handlePlanTypeChange('maintain_weight')}
        >
          Maintain Weight
        </button>
      </div>

      {/* Summary */}
      <div className="diet-summary">
        <div className="summary-card">
          <h3>Target Calories</h3>
          <p className="calories">{dietPlan.targetCalories} kcal/day</p>
        </div>
        <div className="summary-card">
          <h3>Protein</h3>
          <p>{dietPlan.macroTargets.protein}g</p>
        </div>
        <div className="summary-card">
          <h3>Carbs</h3>
          <p>{dietPlan.macroTargets.carbs}g</p>
        </div>
        <div className="summary-card">
          <h3>Fats</h3>
          <p>{dietPlan.macroTargets.fats}g</p>
        </div>
      </div>

      {/* Meals */}
      <div className="meals-section">
        <h2>Daily Meal Plan</h2>
        {dietPlan.meals.map((meal, index) => (
          <div key={index} className="meal-card">
            <div className="meal-header">
              <h3>{meal.name}</h3>
              <span className="meal-time">{meal.time}</span>
            </div>
            <div className="meal-items">
              {meal.items.map((item, itemIndex) => (
                <div key={itemIndex} className="meal-item">
                  <div className="item-name">
                    <strong>{item.food}</strong>
                    <span className="quantity">{item.quantity}</span>
                  </div>
                  <div className="item-nutrition">
                    <span>{item.calories} kcal</span>
                    <span>P: {item.protein}g</span>
                    <span>C: {item.carbs}g</span>
                    <span>F: {item.fats}g</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="meal-total">
              Total: {meal.totalCalories} kcal
            </div>
            {meal.notes && (
              <div className="meal-notes">
                <em>{meal.notes}</em>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Guidelines */}
      <div className="guidelines-section">
        <h2>Guidelines</h2>
        <ul>
          {dietPlan.guidelines.map((guideline, index) => (
            <li key={index}>{guideline}</li>
          ))}
        </ul>
      </div>

      {/* Regenerate Button */}
      <button 
        className="regenerate-btn"
        onClick={handleRegeneratePlan}
        disabled={loading}
      >
        Regenerate Diet Plan
      </button>
    </div>
  );
};

export default DietPlanPage;
```

#### 3. CSS Styling Example

```css
/* DietPlanPage.css */
.diet-plan-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Inter', sans-serif;
}

.diet-plan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.diet-plan-header h1 {
  font-size: 2rem;
  color: #1a1a1a;
}

.cache-badge {
  background: #4caf50;
  color: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
}

.plan-type-selector {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
}

.plan-type-selector button {
  flex: 1;
  padding: 12px 24px;
  border: 2px solid #e0e0e0;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s;
}

.plan-type-selector button.active {
  background: #2196f3;
  color: white;
  border-color: #2196f3;
}

.diet-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.summary-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
}

.summary-card h3 {
  font-size: 0.9rem;
  margin-bottom: 10px;
  opacity: 0.9;
}

.summary-card p {
  font-size: 1.5rem;
  font-weight: bold;
  margin: 0;
}

.calories {
  font-size: 2rem !important;
}

.meals-section h2 {
  font-size: 1.5rem;
  margin-bottom: 20px;
  color: #1a1a1a;
}

.meal-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.meal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #f5f5f5;
}

.meal-header h3 {
  margin: 0;
  color: #2196f3;
}

.meal-time {
  color: #666;
  font-size: 0.9rem;
}

.meal-items {
  margin-bottom: 15px;
}

.meal-item {
  padding: 12px;
  background: #f9f9f9;
  border-radius: 8px;
  margin-bottom: 10px;
}

.item-name {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.quantity {
  color: #666;
  font-size: 0.9rem;
}

.item-nutrition {
  display: flex;
  gap: 15px;
  font-size: 0.85rem;
  color: #666;
}

.meal-total {
  font-weight: bold;
  color: #2196f3;
  padding-top: 10px;
  border-top: 1px solid #e0e0e0;
}

.meal-notes {
  margin-top: 10px;
  padding: 10px;
  background: #fff3cd;
  border-radius: 6px;
  color: #856404;
}

.guidelines-section {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 30px;
}

.guidelines-section h2 {
  margin-top: 0;
}

.guidelines-section ul {
  list-style: none;
  padding: 0;
}

.guidelines-section li {
  padding: 10px 0;
  padding-left: 30px;
  position: relative;
}

.guidelines-section li:before {
  content: "✓";
  position: absolute;
  left: 0;
  color: #4caf50;
  font-weight: bold;
}

.regenerate-btn {
  width: 100%;
  padding: 15px;
  background: #ff5722;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s;
}

.regenerate-btn:hover {
  background: #e64a19;
}

.regenerate-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.loading {
  text-align: center;
  padding: 40px;
  font-size: 1.2rem;
  color: #666;
}

.error {
  background: #ffebee;
  color: #c62828;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
}
```

---

### Vanilla JavaScript Example

```javascript
// Simple vanilla JS implementation
const API_BASE_URL = 'https://your-backend-url.com/api';
const token = localStorage.getItem('authToken');

async function getDietPlan(planType) {
  try {
    const response = await fetch(`${API_BASE_URL}/diet-plan/get-or-create`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ planType })
    });

    const data = await response.json();
    
    if (data.success) {
      displayDietPlan(data.data);
      if (data.fromCache) {
        console.log('Plan loaded from cache');
      } else {
        console.log('New plan generated');
      }
    } else {
      console.error(data.message);
    }
  } catch (error) {
    console.error('Error fetching diet plan:', error);
  }
}

function displayDietPlan(plan) {
  const container = document.getElementById('diet-plan-container');
  
  let html = `
    <h1>Your ${plan.planType.replace('_', ' ')} Plan</h1>
    <div class="summary">
      <p>Target Calories: ${plan.targetCalories} kcal/day</p>
      <p>Protein: ${plan.macroTargets.protein}g | Carbs: ${plan.macroTargets.carbs}g | Fats: ${plan.macroTargets.fats}g</p>
    </div>
    <div class="meals">
  `;
  
  plan.meals.forEach(meal => {
    html += `
      <div class="meal">
        <h3>${meal.name} - ${meal.time}</h3>
        <ul>
    `;
    
    meal.items.forEach(item => {
      html += `<li>${item.food} (${item.quantity}) - ${item.calories} kcal</li>`;
    });
    
    html += `
        </ul>
        <p>Total: ${meal.totalCalories} kcal</p>
      </div>
    `;
  });
  
  html += '</div>';
  container.innerHTML = html;
}

// Usage
getDietPlan('weight_loss');
```

---

## Important Notes

### 1. Prerequisites
Before calling the diet plan API, ensure:
- User is authenticated (has valid JWT token)
- User has completed their physical details (age, weight, height, gender)

### 2. Caching Behavior
- The API automatically caches diet plans in the database
- Each user can have one plan per plan type (3 total)
- Use the `fromCache` flag to show users if they're viewing a saved plan
- To regenerate a plan, first delete it, then call get-or-create again

### 3. Error Handling
Always handle these scenarios:
- 404: Physical details not found → Redirect to profile completion
- 400: Invalid plan type → Show error message
- 500: Server error → Show retry option

### 4. Loading States
- Initial plan generation can take 5-15 seconds (AI processing)
- Show a loading indicator during this time
- Cached plans load instantly

### 5. Plan Types Explained
- **Weight Loss**: 500 calorie deficit from TDEE
- **Weight Gain**: 500 calorie surplus from TDEE
- **Maintain Weight**: Matches TDEE (Total Daily Energy Expenditure)

---

## Testing the API

### Using Postman/Thunder Client

1. **Get or Create Plan:**
```
POST https://your-backend-url.com/api/diet-plan/get-or-create
Headers:
  Authorization: Bearer YOUR_TOKEN
  Content-Type: application/json
Body:
{
  "planType": "weight_loss"
}
```

2. **Get Existing Plan:**
```
GET https://your-backend-url.com/api/diet-plan?planType=weight_loss
Headers:
  Authorization: Bearer YOUR_TOKEN
```

3. **Delete Plan:**
```
DELETE https://your-backend-url.com/api/diet-plan
Headers:
  Authorization: Bearer YOUR_TOKEN
  Content-Type: application/json
Body:
{
  "planType": "weight_loss"
}
```

---

## Support
For issues or questions, contact the backend development team.
