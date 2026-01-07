# Testing Guide - Chit Fund App

## End-to-End Testing Workflow

### Scenario 1: Organizer Creates Group & Member Joins

#### Step 1: Organizer Login & Create Group
1. Open app and sign up as **Organizer** with:
   - Email: `organizer1@example.com`
   - Name: `John Organizer`

2. Navigate to **Organizer Dashboard**
3. Click "Create Group" and fill:
   - **Group Name**: "Monthly Saving Circle"
   - **Contribution**: 5000
   - **Max Members**: 10
   - **Duration**: 12 months
   - **Description**: "Monthly savings group for friends"
4. Click "Create" → Should see success message
5. Verify group appears in **Groups** section

#### Step 2: Member Signup & Request to Join
1. **Open new browser tab/incognito** and sign up as **Member** with:
   - Email: `member1@example.com`
   - Name: `Alice Member`

2. Navigate to **Member Dashboard**
3. Under "Available Groups" → Find "Monthly Saving Circle"
4. Click "Request to Join" → Should see status "Processing"
5. ✅ **Expected**: Notification sent to organizer

#### Step 3: Organizer Accepts Request
1. Back to **Organizer tab**
2. Go to **Organizer Dashboard**
3. Under "Join Requests" → Find request from "Alice Member"
4. Click **"Accept"** button
5. ✅ **Expected**: 
   - Request status changes to "Accepted"
   - Notification sent to member

#### Step 4: Member Sees Update & Views My Groups
1. Back to **Member tab**
2. Member Dashboard → Check notifications bell (top-right)
3. Should see notification: "Your request to join 'Monthly Saving Circle' was accepted"
4. Click on group card → Group details modal
5. Navigate to **My Groups** page
6. ✅ **Expected**: "Monthly Saving Circle" appears in "Active Groups"

### Scenario 2: Member Makes Payment

#### Step 1: Make Payment
1. In **My Groups** page (Member tab)
2. Find "Monthly Saving Circle" card
3. Click **"Make Payment"** button
4. ✅ **Expected**: 
   - Success alert: "✅ Payment successful"
   - Card updates with new payment in history
   - "Last Payment" stat updates

#### Step 2: Verify Organizer Receives Notification
1. Back to **Organizer tab**
2. Check notification bell
3. ✅ **Expected**: Notification shows "Alice Member paid ₹5000 for Monthly Saving Circle"

### Scenario 3: Payment Alerts

#### Step 1: Simulate Overdue Payment (Testing)
1. In **My Groups** page (Member tab)
2. Make a payment (from Scenario 2)
3. Wait 26+ days would be needed for real date, so for testing:
   - **Dev Tools Console**: Manually adjust `Date.now()` or modify Firestore timestamps (if backend supports)
   - OR: Create test data with old timestamps
   
4. ✅ **Expected**: Payment Alert appears:
   - 26-27 days: **Yellow warning** "Payment Due Soon"
   - 28+ days: **Red alert** "Payment Overdue (X days)"
   - "Pay Now" button visible

#### Step 2: Quick Payment from Alert
1. Click **"Pay Now"** in alert card
2. ✅ **Expected**: Payment recorded, alert disappears

### Scenario 4: Emergency Bid Request

#### Step 1: Member Requests Emergency Funds
1. In **My Groups** page (Member tab)
2. Find active group card
3. Click **"Emergency Request"** button
4. Enter:
   - **Amount**: 2000
   - **Reason**: "Medical emergency"
5. Click "Submit"
6. ✅ **Expected**: Alert "Emergency bid request sent"

#### Step 2: Organizer Receives Notification
1. Back to **Organizer tab**
2. Check notification bell
3. ✅ **Expected**: Notification shows "Alice Member requested ₹2000 for Medical emergency"

### Scenario 5: Multiple Members

#### Step 1: Add Second Member
1. Open **third browser tab/incognito**
2. Sign up as:
   - Email: `member2@example.com`
   - Name: `Bob Member`
3. Request to join same group
4. Back to **Organizer tab** → Accept request
5. Back to **Member 2 tab** → Should appear in My Groups

#### Step 2: Both Members Make Payments
1. **Member 1 tab**: Make payment (if not already done)
2. **Member 2 tab**: Make payment
3. Back to **Organizer tab**
4. ✅ **Expected**: 
   - Notifications from both members
   - Group shows "2 members" and increasing totals

## Visual Verification Checklist

### UI Elements to Verify:
- [ ] Sidebar navigation visible on all pages
- [ ] Notification bell in top-right corner
- [ ] Unread badge shows count on bell
- [ ] Dropdown notification list shows on click
- [ ] All buttons have clear labels (no emojis)
- [ ] Status badges use text: "Processing", "Pending", "Accepted", "Rejected"
- [ ] Alert cards use colors: Yellow (warning), Red (overdue), Green (success)
- [ ] Stats boxes show correct values
- [ ] Payment history displays last 3 payments
- [ ] Cards have proper shadows and spacing

### Data Accuracy to Verify:
- [ ] Group contribution amount matches across all views
- [ ] Member count matches reality
- [ ] Total collected updates after each payment
- [ ] Last payment date is current/recent
- [ ] Notification timestamps are correct
- [ ] Payment history is sorted by date (newest first)

## Common Issues & Solutions

### Issue 1: Member doesn't see group on dashboard
**Solution**: 
- Ensure group is created by organizer
- Refresh page (Ctrl+F5)
- Check Firestore: `groups` collection exists
- Check `joinRequests` collection shows the request

### Issue 2: Payment not showing in history
**Solution**:
- Check Firestore: `payments` collection has entry
- Verify `groupId` and `memberId` match
- Check timestamp format is correct (serverTimestamp)
- Refresh page

### Issue 3: Notification not appearing
**Solution**:
- Check Firestore: `notifications` collection has entry
- Verify `to` field matches organizer's UID
- Check `read: false` is set initially
- Refresh page and check bell

### Issue 4: Payment alert not showing
**Solution**:
- Verify payment timestamp is old (26+ days)
- Check math: `(Date.now() - timestamp) / (1000 * 60 * 60 * 24)`
- Ensure request status is "accepted"
- Check dates in browser DevTools

## Performance Checks

1. **Real-time Updates**:
   - Update group in one tab → Verify appears in another tab within 2 seconds
   
2. **Load Time**:
   - MyGroups page should load in < 3 seconds
   - Payment processing should complete in < 2 seconds

3. **Memory**:
   - Check browser DevTools Memory tab
   - Ensure no memory leaks on page navigation

## Cleanup & Reset

To reset for fresh testing:

1. **Firestore Console** (Firebase.google.com):
   - Delete all documents from:
     - `groups`
     - `joinRequests`
     - `payments`
     - `notifications`
     - `bids`

2. **Authentication**:
   - Delete test user accounts

3. **Local Storage** (if used):
   - Browser DevTools → Application → Clear Storage

4. **Refresh**:
   - Restart app: `npm start`

---

**Last Updated**: Current Session
**Test Status**: Ready for manual testing
