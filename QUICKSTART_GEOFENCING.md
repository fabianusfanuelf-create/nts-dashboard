# ⚡ Quick Start: Geofencing & Location Tracking

## 🚀 Deploy in 5 Steps

### Step 1: Create Database Table (Backend Terminal)
```bash
cd backend
node scripts/add-locations-table.js
```
✅ Expected: "user_locations table created successfully!"

### Step 2: Restart Backend Server (Terminal 1)
```bash
# Kill existing process (Ctrl+C)
npm start
```
✅ Backend should start on port 5001 with locations route registered

### Step 3: Restart Frontend (Terminal 2)
```bash
cd frontend
npm start
```
✅ Frontend should start on port 3000 and proxy to backend

### Step 4: Login to Dashboard
- Open: http://localhost:3000
- Login with:
  - **Admin**: admin@nts.com / admin123
  - **Employee**: john@nts.com / password123

### Step 5: Test Location Tracking
1. Click "🗺️ Location Tracking" in sidebar
2. Grant location permission when prompted
3. Wait for location to capture (shows latitude/longitude/accuracy)
4. View office presence, occupancy trends, and your history

---

## 📊 What You'll See

### For Employees
- Current location (lat/lon/accuracy)
- Personal location history (20 most recent)
- Current office/remote status
- Occupancy statistics

### For Admins
- Real-time office presence dashboard
- Who's in office vs. remote
- 30-day occupancy trend
- Location heatmap data
- Per-employee visit statistics

---

## 🗺️ Office Geofence Details

**Location**: Windhoek, Namibia
**Coordinates**: -22.5597°, 17.0832°
**Radius**: 2km

To customize:
1. Edit `backend/routes/locations.js`
2. Find `OFFICE_GEOFENCE` object
3. Update latitude/longitude/radiusKm
4. Restart backend

---

## 🔐 Permissions & Security

✅ Location capture requires browser permission (one-time)
✅ Only authenticated users can access location data
✅ Employees see only their own location history
✅ Admins see all employee locations
✅ Location data stored securely in PostgreSQL

---

## 🧪 Testing Checklist

- [ ] Database migration completed
- [ ] Backend routes registered
- [ ] Frontend navigation working
- [ ] Can login to dashboard
- [ ] Location Tracking menu appears
- [ ] Browser geolocation permission granted
- [ ] Location captured on page load
- [ ] Admin sees office presence stats
- [ ] Admin can view occupancy trend
- [ ] Employee can view personal history

---

## 📁 Files Created

```
backend/
├── routes/locations.js              ✅ Location API endpoints
├── scripts/add-locations-table.js    ✅ Database migration
└── server.js                         ✅ UPDATED - routes registered

frontend/
├── pages/LocationTrackingPage.js     ✅ Main UI component
├── styles/LocationTrackingPage.css   ✅ Styling
├── components/Sidebar.js             ✅ UPDATED - menu added
└── App.js                            ✅ UPDATED - route added
```

---

## 🚨 Troubleshooting

### "Cannot find module './routes/locations'"
→ Make sure `locations.js` exists in `backend/routes/`

### "Location permission denied"
→ Check browser settings, reload, or test in incognito mode

### "user_locations table does not exist"
→ Run database migration: `node scripts/add-locations-table.js`

### "Cannot record location" error
→ Check backend logs, ensure JWT token valid

### No office presence data showing
→ Wait 5+ minutes after login (data refreshes every 5 min)
→ Check database for user_locations records

---

## 📈 Next Steps

After successful deployment:

1. **Monitor**: Check occupancy trends daily
2. **Analyze**: Review which times have most office presence
3. **Customize**: Adjust geofence radius if needed
4. **Report**: Use data for attendance/work-from-home insights
5. **Scale**: Add multiple office locations (future enhancement)

---

## 📞 Support

For issues:
1. Check implementation guide: `GEOFENCING_IMPLEMENTATION.md`
2. Review backend logs: `npm start` output
3. Check browser console: F12 → Console tab
4. Verify database: Connect to PostgreSQL directly

---

**Version**: 1.0
**Status**: Ready to Deploy ✅
**Last Updated**: December 2026
