# 📍 Smart Attendance System - Location + Time Logic

## Features Implemented

### 1. **Location-Based Check-In (GPS Tracking)**
- Real-time GPS location capture using browser's Geolocation API
- Haversine formula for precise distance calculation
- Configurable office radius (default: 500 meters)
- Location verification on both check-in and check-out
- Distance tracking and display in attendance records

### 2. **Time-Based Logic**
- **Check-in Window**: 08:00 - 10:00 (configurable)
- **Late Threshold**: 09:30 AM
  - After this time → Marked as "Late"
- **Half Day Threshold**: 12:00 PM
  - After this time → Automatic "Half Day" status
- **Check-out Window**: 17:00 - 20:00

### 3. **Smart Status Flags**
- ✅ **On Time**: Check-in before late threshold
- ⚠️ **Late**: Check-in after 9:30 AM but before 12:00 PM
- 🔴 **Very Late/Half Day**: Check-in after 12:00 PM

### 4. **Configurable Settings**
- Office location (Latitude/Longitude)
- Allowed radius for check-in
- Time thresholds for late and half-day
- Toggle location verification on/off
- Check-in and check-out time windows

## How to Use

### For Employees:

1. **Smart Check-In** 📍
   - Click "Smart Check-In" button
   - Select your name from dropdown
   - Allow location access when prompted
   - System will verify:
     - ✓ You are within office radius
     - ✓ Current time
     - ✓ Assign appropriate status (On Time/Late/Half Day)
   - Click "Check In/Out"

2. **Check-Out**
   - Use same "Smart Check-In" button
   - System automatically detects if you're checking out
   - Location is verified again

### For Admins:

1. **Configure Settings** ⚙️
   - Click settings icon (⚙️) in top right
   - Set office location coordinates
   - Set allowed radius (in meters)
   - Configure time thresholds
   - Enable/disable location requirement
   - Click "Save Settings"

2. **View Attendance**
   - See all attendance records in table
   - 📍 icon indicates location-verified check-in/check-out
   - Hover over 📍 to see exact GPS coordinates and distance
   - "Flag" column shows On Time/Late status
   - "Location" column shows distance from office

## Default Settings

```javascript
Office Location:
- Latitude: 19.0760 (Mumbai)
- Longitude: 72.8777
- Radius: 500 meters

Time Settings:
- Check-in Start: 08:00
- Check-in End: 10:00
- Late Threshold: 09:30
- Half Day Threshold: 12:00
- Check-out Start: 17:00
- Check-out End: 20:00
```

## Location Privacy

- Location data is only captured during check-in/check-out
- GPS coordinates are stored in localStorage (client-side)
- No continuous tracking - only point-in-time capture
- Users must explicitly allow location access
- Can be disabled in settings if not required

## Error Handling

The system handles:
- ❌ Location permission denied
- ❌ GPS unavailable
- ❌ Out of office radius
- ❌ Location timeout
- ❌ Already checked in/out

## Browser Compatibility

Requires browsers that support:
- Geolocation API (Chrome, Firefox, Safari, Edge)
- HTTPS connection (required for geolocation)
- localStorage

## Benefits

1. **Prevents Proxy Attendance**: Location verification ensures physical presence
2. **Automatic Status Assignment**: No manual marking of late/half-day
3. **Audit Trail**: GPS coordinates stored for each check-in/out
4. **Flexible Configuration**: Adapt to different office locations and policies
5. **Real-time Tracking**: Instant attendance marking with timestamps
6. **Transparency**: Employees see their status immediately

## Future Enhancements (Optional)

- [ ] Multiple office locations support
- [ ] Work from home mode (disable location)
- [ ] Attendance reports with location data
- [ ] Map view of check-in locations
- [ ] Geofencing alerts
- [ ] Integration with payroll for late deductions
- [ ] Mobile app support
- [ ] Face recognition (optional)

## Technical Details

**Distance Calculation**: Haversine Formula
```javascript
R = 6371e3; // Earth's radius in meters
distance = 2R × arcsin(√(sin²(Δφ/2) + cos(φ1) × cos(φ2) × sin²(Δλ/2)))
```

**Accuracy**: ±10-50 meters (GPS accuracy depends on device)

**Data Stored per Record**:
- Employee ID, Name
- Date, Time (Check-in, Check-out)
- Status (Present, Late, Half Day, Absent)
- Flag (On Time, Late, Very Late)
- GPS Coordinates (Latitude, Longitude)
- Distance from office
- Location verification status

---

**Note**: Make sure to run the app on HTTPS in production as browsers require secure context for geolocation API.
