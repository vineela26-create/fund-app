# Quick Reference - Feature Overview

## 🏗️ Architecture Overview

```
├── Organizer Dashboard (OrganizerDashboard.js)
│   ├── Create Group
│   ├── View Groups
│   └── Manage Join Requests (Accept/Reject)
│
├── Organizer Groups (Groups.js)
│   ├── Per-group join request details
│   ├── Accept/Reject with notifications
│   └── Bid management
│
├── Member Dashboard (MemberDashboard.js)
│   ├── Available Groups (to join)
│   ├── Joined Groups (with payment)
│   ├── Group Details Modal
│   └── Notifications Bell
│
├── Member My Groups (MyGroups.js)
│   ├── Payment Alerts (26+ & 28+ days)
│   ├── Active Groups with Stats
│   ├── Payment History
│   ├── Make Payment
│   ├── Emergency Request
│   └── Pending Requests
│
└── Sidebar Navigation (SidebarMember/SidebarOrganizer)
    ├── Dashboard
    ├── Groups/My Groups
    ├── Notifications
    └── Logout
```

## 📊 Data Models

### Groups
```javascript
{
  id: "auto-generated",
  groupName: "Monthly Saving Circle",
  description: "Monthly savings group",
  contribution: 5000,
  maxMembers: 10,
  currentMembers: 3,
  duration: 12,
  organizerId: "organizer-uid",
  totalCollected: 15000,
  membersPaid: 3,
  createdAt: timestamp,
}
```

### Join Requests
```javascript
{
  id: "auto-generated",
  groupId: "group-id",
  groupName: "Monthly Saving Circle",
  memberId: "member-uid",
  contribution: 5000,
  status: "accepted", // processing | pending | accepted | rejected | left
  lastPaidAt: timestamp,
  paid: true,
  createdAt: timestamp,
}
```

### Payments
```javascript
{
  id: "auto-generated",
  groupId: "group-id",
  groupName: "Monthly Saving Circle",
  memberId: "member-uid",
  memberName: "Alice Member",
  amount: 5000,
  status: "completed",
  createdAt: timestamp,
}
```

### Notifications
```javascript
{
  id: "auto-generated",
  to: "recipient-uid",
  type: "payment", // join_request | accept_request | reject_request | payment | bid_request
  message: "Alice Member paid ₹5000 for Monthly Saving Circle",
  groupId: "group-id",
  memberId: "member-uid",
  createdAt: timestamp,
  read: false,
}
```

### Bids (Emergency Requests)
```javascript
{
  id: "auto-generated",
  groupId: "group-id",
  memberId: "member-uid",
  amount: 2000,
  reason: "Medical emergency",
  status: "pending", // approved | rejected
  createdAt: timestamp,
}
```

## 🎨 Color Scheme (Professional Financial UI)

| Element | Color | Hex | Usage |
|---------|-------|-----|-------|
| Primary | Blue | #2563eb | Buttons, active states |
| Success | Green | #059669 | Completed actions, payments |
| Warning | Amber | #f59e0b | Due soon alerts (26-27 days) |
| Danger/Error | Red | #dc2626 | Overdue payments (28+ days) |
| Text Primary | Dark Gray | #111827 | Main text |
| Text Secondary | Medium Gray | #6b7280 | Secondary text |
| Background | Light Gray | #f8fafc | Page background |
| Card Background | White | #ffffff | Cards, containers |
| Border | Light Gray | #e5e7eb | Dividers, borders |
| Badge Success | Light Green | #d1fae5 | Status badge background |
| Badge Success Text | Dark Green | #065f46 | Status badge text |

## 🔄 Key Workflows

### Workflow 1: Join Group
```
Member Views Available Groups 
  → Clicks "Request to Join"
  → Creates joinRequest with status: "processing"
  → Notification sent to Organizer
  → Organizer sees request in dashboard
  → Organizer clicks "Accept"
  → Notification sent to Member
  → Member sees group in "My Groups"
  → Member can now make payments
```

### Workflow 2: Make Payment
```
Member views "My Groups"
  → Clicks "Make Payment" button
  → Payment recorded in Firestore
  → joinRequest updated with lastPaidAt
  → Group totals updated (totalCollected++)
  → Notification sent to Organizer
  → Payment appears in "Payment History"
  → "Last Payment" stat updates
```

### Workflow 3: Payment Alert
```
26 days since payment:
  → Yellow alert: "Payment Due Soon"
  → "Pay Now" button visible

28+ days since payment:
  → Red alert: "Payment Overdue (X days)"
  → "Pay Now" button visible
  
Member clicks "Pay Now":
  → Payment processed (see Workflow 2)
  → Alert disappears
```

### Workflow 4: Emergency Bid
```
Member in "My Groups"
  → Clicks "Emergency Request"
  → Enters amount and reason
  → Creates bid document
  → Notification sent to Organizer
  → Organizer reviews bid request
  → Organizer approves/rejects
  → Notification sent back to Member
```

## 📱 UI Components

### Page Layout
- **Header**: "My Groups" + "Manage your group memberships and payments"
- **Sidebar**: Navigation menu (left side, flex layout)
- **Main Content**: Full-width below header
- **Footer**: Not yet implemented

### Sections
1. **Payment Alerts Section**
   - Heading: "Payment Alerts"
   - Shows: Yellow (due soon) and Red (overdue) alert cards
   - Each card has: Group name, last paid date, "Pay Now" button

2. **Active Groups Section**
   - Heading: "Active Groups"
   - Cards layout: Grid with responsive columns
   - Card content:
     - Header: Group name + "Active" badge
     - Stats: Monthly Amount, Group Size, Last Payment date
     - Description: Group description text
     - Payment History: Last 3 payments
     - Actions: "Make Payment", "Emergency Request" buttons

3. **Pending Requests Section**
   - Heading: "Pending Requests"
   - Shows: Groups with "processing" or "pending" status
   - Card shows: Group name, status, contribution amount

## 🔐 Security Notes

1. **User Authentication**:
   - Firebase Auth (email/password)
   - User UID used throughout
   - No sensitive data in client-side state

2. **Database Rules** (Recommended Firestore Rules):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /groups/{document=**} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth.uid == resource.data.organizerId;
      allow delete: if request.auth.uid == resource.data.organizerId;
    }
    match /joinRequests/{document=**} {
      allow read: if request.auth.uid == resource.data.memberId || 
                     request.auth.uid == get(/databases/$(database)/documents/groups/$(resource.data.groupId)).data.organizerId;
      allow create: if request.auth != null;
      allow update: if request.auth.uid == get(/databases/$(database)/documents/groups/$(resource.data.groupId)).data.organizerId;
    }
    match /payments/{document=**} {
      allow read: if request.auth.uid == resource.data.memberId || 
                     request.auth.uid == get(/databases/$(database)/documents/groups/$(resource.data.groupId)).data.organizerId;
      allow create: if request.auth != null;
    }
    match /notifications/{document=**} {
      allow read: if request.auth.uid == resource.data.to;
      allow create: if request.auth != null;
      allow update: if request.auth.uid == resource.data.to;
    }
  }
}
```

## 📈 Metrics to Track

**For Members**:
- Total paid (sum of all payments)
- Payment consistency (days between payments)
- Current group status (active/pending/rejected)
- Payment history (last payment date, amount)

**For Organizers**:
- Total collected (sum of all payments)
- Members paid (count)
- Payment percentage (collected / expected)
- Group status (full/partial/empty)
- Active requests (pending/processing/accepted)

## 🚀 Performance Optimization Tips

1. **Limit real-time listeners**: Only listen to necessary collections
2. **Pagination**: For large payment histories, implement pagination
3. **Caching**: Cache group data to reduce re-renders
4. **Lazy loading**: Load notifications only when needed
5. **Index optimization**: Create Firestore indexes for queries with multiple conditions

## 📞 API/Backend Endpoints (Future)

- `POST /api/groups/create` - Create group
- `POST /api/groups/join` - Request to join
- `POST /api/groups/accept` - Accept join request
- `POST /api/groups/reject` - Reject join request
- `POST /api/payments/create` - Record payment
- `GET /api/payments/group/:id` - Get group payments
- `POST /api/notifications/send` - Send notification
- `GET /api/notifications/:uid` - Get user notifications
- `POST /api/bids/create` - Create emergency bid

---

**Last Updated**: Current Session
**Ready**: For development and testing
