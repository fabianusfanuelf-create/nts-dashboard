# 🗺️ Geofencing & Location Tracking Implementation Guide

## Overview
This guide explains how to implement geofencing and location tracking in the NTS Dashboard to monitor employee office presence and track user locations.

---

## 📋 What Gets Added

### 1. **Backend Components**

#### Location Routes (`backend/routes/locations.js`)
- `POST /api/locations/record-login` - Records user location on login
- `GET /api/locations/history/:userId` - Fetches user's location history
- `GET /api/locations/office-presence` - Gets current office occupancy (admin only)
- `GET /api/locations/visit-stats/:userId` - Gets office visit statistics (admin only)
- `GET /api/locations/heatmap` - Gets location heatmap data (admin only)
- `GET /api/locations/occupancy-trend` - Gets daily occupancy trends (admin only)

#### Database Migration (`backend/scripts/add-locations-table.js`)
Creates `user_locations` table with:
- User ID (references users table)
- Latitude/Longitude coordinates
- Accuracy (GPS accuracy)
- In-office status (boolean)
- Location type (login, checkin, etc.)
- Timestamps

#### Geofence Configuration
```javascript
OFFICE_GEOFENCE = {
  latitude: -22.5597,   // Windhoek, Namibia
  longitude: 17.0832,
  radiusKm: 2           // 2km radius around office
}
```

### 2. **Frontend Components**

#### Location Tracking Page (`frontend/src/pages/LocationTrackingPage.js`)
Features:
- Real-time location capture using browser Geolocation API
- Current user location display
- Office presence dashboard (who's in office, who's remote)
- Occupancy trend chart (last 30 days)
- Personal location history
- Geofence information card

#### Styling (`frontend/src/styles/LocationTrackingPage.css`)
- Responsive design for mobile, tablet, desktop
- Color-coded status badges (green for office, red for remote)
- Statistical cards with icons
- Tabbed interface

---

## 🔧 Installation Steps

### Step 1: Create Database Table
```bash
cd backend
node scripts/add-locations-table.js
```

### Step 2: Update Server.js
Add to `backend/server.js`:

```javascript
const locationRoutes = require('./routes/locations');

// Add this route registration
app.use('/api/locations', locationRoutes);
```

### Step 3: Update App.js (Frontend Router)
Add to `frontend/src/App.js`:

```javascript
import LocationTrackingPage from './pages/LocationTrackingPage';

// In your route configuration:
<Route path="/location-tracking" element={<LocationTrackingPage />} />
```

### Step 4: Add Navigation Menu Item
Update your sidebar/navigation to include:

```javascript
{
  icon: '🗺️',
  label: 'Location Tracking',
  path: '/location-tracking',
  requiredRole: 'admin' // Optional: restrict to admins
}
```

### Step 5: Restart Servers
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm start
```

---

## 🎯 Key Features

### For Employees
- ✅ Automatic location capture on login
- ✅ View personal location history
- ✅ See if they're detected as "in office" or "remote"
- ✅ Update location manually

### For Admins
- ✅ Real-time office presence dashboard
  - See who's in office vs. remote
  - View employee details (name, email, department, last update)
  - View occupancy percentage
- ✅ Historical trends
  - 30-day occupancy graph
  - Daily unique users
  - Office vs. remote breakdown
- ✅ Heatmap data
  - See most common office locations
  - Frequency analysis
- ✅ Per-employee statistics
  - Visit frequency
  - Office vs. remote login counts

---

## 🔐 Privacy & Permissions

### Location Data Security
- Only authenticated users can see their own location history
- Admins can see all employee locations (use responsibly!)
- Location accuracy is recorded (±meters)
- Data is stored in PostgreSQL with proper indexing

### Browser Permissions
- Users must grant location permission when first accessing the page
- Uses `navigator.geolocation` API
- Works best with HTTPS (for production)

---

## 🗺️ Geofence Details

### Office Geofence
- **City**: Windhoek, Namibia
- **Coordinates**: -22.5597°, 17.0832°
- **Radius**: 2km
- **Calculation**: Haversine formula for accurate distance

### How It Works
1. User logs in or visits location tracking page
2. Browser requests permission for location access
3. GPS coordinates captured with accuracy estimate
4. Distance calculated from office geofence center
5. If within 2km radius → marked as "in office"
6. If beyond 2km → marked as "remote"

---

## 📊 Database Schema

```sql
CREATE TABLE user_locations (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  accuracy DECIMAL(10, 2),
  in_office BOOLEAN DEFAULT false,
  location_type VARCHAR(50) DEFAULT 'login',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_user_locations_user_id ON user_locations(user_id);
CREATE INDEX idx_user_locations_created_at ON user_locations(created_at);
CREATE INDEX idx_user_locations_in_office ON user_locations(in_office);
```

---

## 📱 API Response Examples

### Record Location Response
```json
{
  "location": {
    "id": 1,
    "user_id": 1,
    "latitude": -22.5597,
    "longitude": 17.0832,
    "accuracy": 25.5,
    "in_office": true,
    "location_type": "login",
    "created_at": "2026-12-01T10:30:00Z"
  },
  "inOffice": true,
  "message": "Welcome to office!"
}
```

### Office Presence Response
```json
{
  "timestamp": "2026-12-01T10:35:00Z",
  "inOffice": [
    {
      "id": 1,
      "email": "john@namtech.com.na",
      "first_name": "John",
      "last_name": "Kazembe",
      "department": "Sales",
      "in_office": true,
      "created_at": "2026-12-01T10:30:00Z"
    }
  ],
  "remote": [...],
  "stats": {
    "totalUsers": 6,
    "inOfficeCount": 2,
    "remoteCount": 4,
    "officePercentage": "33.3"
  }
}
```

---

## 🚀 Usage Tips

### For Best Accuracy
- Enable location services on device
- Use mobile device for most accurate GPS
- Wait for location accuracy to stabilize (usually <30 seconds)

### Customizing Geofence
Edit in `backend/routes/locations.js`:

```javascript
const OFFICE_GEOFENCE = {
  latitude: YOUR_LAT,      // Update with actual office latitude
  longitude: YOUR_LON,     // Update with actual office longitude
  radiusKm: 2              // Adjust radius as needed
};
```

### Monitoring Occupancy
Check occupancy-trend endpoint daily to see:
- Peak office days
- Remote working patterns
- Team presence statistics

---

## ⚠️ Considerations

### Browser Compatibility
- Works on all modern browsers
- Requires HTTPS for production
- Some browsers may deny location permission
- Mobile devices have better GPS accuracy

### Data Storage
- Location data persists in PostgreSQL
- Consider retention policy (keep for 90-180 days?)
- Can be used for future analytics

### Performance
- Indexes on user_id and created_at for fast queries
- Heatmap queries limited to 30-day window
- Real-time queries use last 24 hours

---

## 📈 Future Enhancements

Potential additions:
- [ ] Real-time map visualization
- [ ] Geofence alerts (when users leave/enter office)
- [ ] Work-from-home policy enforcement
- [ ] Meeting room occupancy tracking
- [ ] Location-based notifications
- [ ] Export reports to CSV
- [ ] Heatmap visualization on map
- [ ] Mobile app integration
- [ ] Multi-office support
- [ ] Automated attendance tracking

---

## 🧪 Testing

### Manual Testing
1. Login and check "Location Tracking" page
2. Grant location permission
3. Verify location is captured
4. Check if "in office" status is correct
5. View location history (personal)
6. Admin: View office presence dashboard
7. Admin: Check occupancy trends

### Test Cases
- User in office (within 2km)
- User remote (beyond 2km)
- Multiple users simultaneously
- 30-day trend calculation
- Location accuracy variations

---

## 🔄 Deployment Checklist

- [ ] Database migration script run
- [ ] `locations.js` route file added to backend
- [ ] Server.js updated with locations route
- [ ] LocationTrackingPage.js added to frontend
- [ ] LocationTrackingPage.css added to frontend
- [ ] App.js updated with location route
- [ ] Navigation menu updated
- [ ] Servers restarted
- [ ] Manual testing completed
- [ ] Privacy policy updated (if needed)
- [ ] User documentation created

---

## 📞 Support

For issues:
- Check browser console for geolocation errors
- Verify location permission granted
- Ensure database table created successfully
- Check backend logs for API errors
- Verify user is authenticated

---

**Version**: 1.0
**Last Updated**: December 2026
**Status**: Ready for Implementation
