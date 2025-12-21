# Diet Plan Feature - Implementation Summary

## ✅ What Was Created

### 1. Database Model (`models/dietPlan.js`)
- **DietPlan Schema** with the following features:
  - User-specific diet plans (linked to userId)
  - Three plan types: `weight_loss`, `weight_gain`, `maintain_weight`
  - Detailed meal structure with nutritional information
  - Macro targets (protein, carbs, fats)
  - Guidelines and notes
  - Timestamps for tracking

### 2. Controller (`controllers/dietPlanController.js`)
- **Smart Caching Logic**: Checks database before generating new plans
- **AI-Powered Generation**: Uses Gemini AI to create personalized diet plans
- **BMR Calculation**: Uses Mifflin-St Jeor Equation for accurate calorie needs
- **Three Main Functions**:
  - `getOrCreateDietPlan()` - Main endpoint that checks DB first
  - `getDietPlan()` - Retrieve existing plans
  - `deleteDietPlan()` - Remove plans for regeneration
- **Fallback System**: Default plans if AI generation fails

### 3. Routes (`routes/dietPlanRoutes.js`)
- `POST /api/diet-plan/get-or-create` - Get or create diet plan
- `GET /api/diet-plan` - Get existing plan
- `DELETE /api/diet-plan` - Delete plan for regeneration

### 4. Integration (`app.js`)
- Added diet plan routes to the Express app
- Endpoint: `/api/diet-plan`

### 5. Documentation (`DIET_PLAN_API_DOCUMENTATION.md`)
- Complete API reference
- TypeScript/React implementation examples
- Vanilla JavaScript examples
- CSS styling guide
- Error handling guidelines
- Testing instructions

---

## 🎯 How It Works

### Flow Diagram
```
User Request → Check DB → Plan Exists? 
                              ↓ Yes: Return cached plan
                              ↓ No: ↓
                         Get Physical Details
                              ↓
                         Calculate BMR & Target Calories
                              ↓
                         Generate Plan with AI
                              ↓
                         Save to Database
                              ↓
                         Return New Plan
```

### Plan Types & Calorie Calculation

1. **Weight Loss**
   - Target: TDEE - 500 calories
   - Creates calorie deficit for weight loss

2. **Weight Gain**
   - Target: TDEE + 500 calories
   - Creates calorie surplus for muscle gain

3. **Maintain Weight**
   - Target: TDEE (Total Daily Energy Expenditure)
   - Maintains current weight

**TDEE Calculation:**
- BMR (Basal Metabolic Rate) using Mifflin-St Jeor Equation
- Multiplied by activity factor (1.55 for moderate activity)

---

## 📊 Database Schema

```javascript
{
  userId: ObjectId,              // Reference to User
  planType: String,              // "weight_loss" | "weight_gain" | "maintain_weight"
  targetCalories: Number,        // Daily calorie target
  meals: [
    {
      name: String,              // "Breakfast", "Lunch", etc.
      time: String,              // "8:00 AM"
      items: [
        {
          food: String,          // "Oatmeal"
          quantity: String,      // "1 cup"
          calories: Number,      // 150
          protein: Number,       // 5g
          carbs: Number,         // 27g
          fats: Number          // 3g
        }
      ],
      totalCalories: Number,
      notes: String
    }
  ],
  macroTargets: {
    protein: Number,
    carbs: Number,
    fats: Number
  },
  guidelines: [String],
  userDetails: {
    age: Number,
    weight: Number,
    height: Number,
    gender: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🚀 API Endpoints

### 1. Get or Create Diet Plan
```http
POST /api/diet-plan/get-or-create
Authorization: Bearer <token>
Content-Type: application/json

{
  "planType": "weight_loss"
}
```

**Response:**
- `fromCache: true` - Plan retrieved from database
- `fromCache: false` - New plan generated and saved

### 2. Get Existing Plan
```http
GET /api/diet-plan?planType=weight_loss
Authorization: Bearer <token>
```

### 3. Delete Plan
```http
DELETE /api/diet-plan
Authorization: Bearer <token>
Content-Type: application/json

{
  "planType": "weight_loss"
}
```

---

## 💡 Key Features

### ✨ Smart Caching
- Plans are stored in MongoDB
- Subsequent requests return cached plans instantly
- No unnecessary AI API calls
- Reduces costs and improves performance

### 🤖 AI-Powered
- Uses Gemini AI for personalized meal plans
- Considers user's age, weight, height, and gender
- Creates varied, nutritious meal suggestions
- Includes portion sizes and nutritional breakdown

### 🔄 Regeneration Support
- Users can delete and regenerate plans
- Useful when users want fresh meal ideas
- Simple DELETE → POST flow

### 📱 Frontend Ready
- Complete TypeScript interfaces
- React component examples
- Styling guidelines included
- Error handling patterns

---

## 🧪 Testing

### Prerequisites
1. User must be authenticated
2. User must have physical details saved

### Test Flow
```bash
# 1. Create/Get a weight loss plan
POST /api/diet-plan/get-or-create
{ "planType": "weight_loss" }

# 2. Verify it's cached (should return fromCache: true)
POST /api/diet-plan/get-or-create
{ "planType": "weight_loss" }

# 3. Get the plan
GET /api/diet-plan?planType=weight_loss

# 4. Delete the plan
DELETE /api/diet-plan
{ "planType": "weight_loss" }

# 5. Create a new plan (should generate fresh)
POST /api/diet-plan/get-or-create
{ "planType": "weight_loss" }
```

---

## 📝 Frontend Implementation Checklist

- [ ] Install axios or use fetch API
- [ ] Create TypeScript interfaces for diet plan data
- [ ] Implement API service functions
- [ ] Create diet plan display component
- [ ] Add plan type selector (3 buttons)
- [ ] Display meals with nutritional info
- [ ] Show macro targets and guidelines
- [ ] Add loading states (AI generation takes time)
- [ ] Handle errors (404 for missing physical details)
- [ ] Add regenerate functionality
- [ ] Style with provided CSS or custom design

---

## 🔐 Security

- All endpoints require authentication
- JWT token validation via `authenticate` middleware
- User can only access their own diet plans
- Plan type validation prevents invalid data

---

## 📖 Documentation Files

1. **DIET_PLAN_API_DOCUMENTATION.md** - Complete API reference with examples
2. **README_DIET_PLAN.md** - This summary file

---

## 🎨 Example Response

```json
{
  "success": true,
  "message": "Diet plan retrieved from database",
  "fromCache": true,
  "data": {
    "_id": "...",
    "userId": "...",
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
          }
        ],
        "totalCalories": 300,
        "notes": "Start your day with complex carbs"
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
      "Avoid processed foods"
    ],
    "createdAt": "2025-12-20T18:00:00.000Z",
    "updatedAt": "2025-12-20T18:00:00.000Z"
  }
}
```

---

## 🚨 Common Issues & Solutions

### Issue: "Physical details not found"
**Solution:** User must complete their profile with age, weight, height, and gender first.

### Issue: AI generation fails
**Solution:** System automatically falls back to default diet plan template.

### Issue: Plan not updating
**Solution:** Delete the existing plan first, then create a new one.

---

## 🔄 Next Steps

1. Test the API endpoints with Postman/Thunder Client
2. Implement frontend components
3. Add user feedback for plan generation progress
4. Consider adding meal customization features
5. Add export/print functionality for diet plans

---

## 📞 Support

For questions or issues:
- Check the detailed documentation: `DIET_PLAN_API_DOCUMENTATION.md`
- Review the controller code: `controllers/dietPlanController.js`
- Test with the provided examples

---

**Created:** December 20, 2025  
**Version:** 1.0.0  
**Status:** ✅ Ready for Production
