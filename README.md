# Setup Instructions - Multitenant Booking App

## Prerequisites
- Node.js 18+ installed
- Firebase account created
- Firebase CLI installed: `npm install -g firebase-tools`

## Initial Setup

### 1. Firebase Configuration

#### Create Firebase Project
1. Go to Firebase Console (https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Enable Firestore Database
4. Enable Authentication (Email/Password)
5. Get your Firebase config from Project Settings

#### Update Firebase Config
Edit `src/firebase/config.ts` and replace the placeholder values:
```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

#### Update .firebaserc
Edit `.firebaserc` and add your Firebase project ID:
```json
{
  "projects": {
    "default": "your-firebase-project-id"
  }
}
```

### 2. Deploy Firestore Rules
```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

### 3. Create Admin User
Since the app uses email/password authentication:
1. Go to Firebase Console → Authentication → Users
2. Add user manually with email and password
3. This will be your admin account

### 4. Create Demo Tenant in Firestore

Go to Firestore Console and create this structure:

```
tenants/
  └── default/
      ├── name: "Demo Salon"
      ├── slug: "default"
      ├── createdAt: <timestamp>
      └── subcollections:
          ├── services/ (empty initially)
          ├── employees/ (empty initially)
          ├── bookings/ (empty initially)
          └── settings/
              └── schedule/
                  ├── openTime: "09:00"
                  ├── closeTime: "18:00"
                  ├── closedDays: [0]  // Sunday
                  └── slotInterval: 15
```

### 5. Create Tenant Branding (Optional)

For custom branding, create a folder in `public/branding/YOUR_TENANT_SLUG/`:
- `styles.css` - Custom CSS variables
- `logo.png` - Tenant logo
- `manifest.webmanifest` - PWA manifest
- `icon-192.png` - App icon 192x192
- `icon-512.png` - App icon 512x512

The default branding will be used if custom branding is not found.

## Development

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

App will be available at: `http://localhost:5173/t/default`

### Build for Production
```bash
npm run build
```

### Deploy to Firebase Hosting
```bash
firebase deploy --only hosting
```

## App Structure

### URLs
- Client Home: `/t/{tenantSlug}`
- Book Appointment: `/t/{tenantSlug}/book`
- Find Booking: `/t/{tenantSlug}/find-booking`
- Admin Login: `/t/{tenantSlug}/admin/login`
- Admin Dashboard: `/t/{tenantSlug}/admin/dashboard`

### Multi-tenant Setup

Each tenant needs:
1. Firestore document in `tenants/{tenantId}` collection
2. Branding folder in `public/branding/{tenantSlug}/` (optional, falls back to default)
3. The `tenantSlug` should match the Firestore document ID

## Adding Services, Employees, and Settings

### Via Firebase Console (Initially)

1. **Add a Service:**
```
tenants/{tenantId}/services/{autoId}
{
  name: "Corte de Pelo",
  description: "Corte y peinado",
  duration: 30,
  price: 1500,
  active: true,
  createdAt: <timestamp>
}
```

2. **Add an Employee:**
```
tenants/{tenantId}/employees/{autoId}
{
  name: "María García",
  email: "maria@salon.com",
  active: true,
  createdAt: <timestamp>
}
```

### Via Admin Dashboard (After Login)

Once logged in as admin, you can manage services and employees through the UI (currently showing lists, full CRUD to be implemented).

## Pending Features (Roadmap)

The following features have infrastructure in place but need UI implementation:

1. **Booking Flow**
   - Service selection (multiple)
   - Employee selection
   - Date picker
   - Time slot selection
   - Customer form
   - Booking confirmation

2. **Admin Features**
   - Complete CRUD for services
   - Complete CRUD for employees
   - Settings management UI
   - Booking calendar view
   - Booking status updates
   - Statistics dashboard

3. **Email Notifications**
   - Install Firebase Trigger Email extension
   - Configure email templates
   - Set up Cloud Functions

4. **PWA Enhancements**
   - Service worker fine-tuning
   - Install prompt
   - Offline mode improvements

## Testing Checklist

- [ ] Load tenant homepage at `/t/default`
- [ ] View services list
- [ ] Login as admin
- [ ] View admin dashboard tabs
- [ ] Add services/employees via Firestore
- [ ] Verify real-time updates
- [ ] Test find booking by email
- [ ] Test PWA capabilities on mobile

## Troubleshooting

**Import errors:**
- Make sure all dependencies are installed: `npm install`
- Check that Firebase config is correct

**Tenant not loading:**
- Verify tenant document exists in Firestore
- Check browser console for errors
- Ensure slug in URL matches Firestore document ID

**Auth not working:**
- Verify Authentication is enabled in Firebase Console
- Check that admin user exists
- Verify Firebase config is correct

## Next Steps

1. Implement complete booking flow with calendar and time slots
2. Complete admin CRUD operations for all entities
3. Add settings management UI
4. Implement email notifications using Firebase extensions
5. Add statistics and reporting
6. Enhance PWA features
7. Add multi-language support
8. Implement role-based access control
