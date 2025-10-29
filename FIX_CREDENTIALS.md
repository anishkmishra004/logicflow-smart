# 🔧 Fix: "Missing credentials for PLAIN"

## The Problem

Your backend is running but doesn't have SMTP credentials configured.

## ✅ Quick Fix (2 Minutes)

### Step 1: Get Gmail App Password

1. Visit: **https://myaccount.google.com/apppasswords**
2. Sign in with your Gmail account
3. Select:
   - **App:** Mail
   - **Device:** Other (name it "LogicFlow")
4. Click **Generate**
5. **Copy the 16-character password** (looks like: `abcd efgh ijkl mnop`)

### Step 2: Update server/.env File

1. Open: `server/.env` file (use Notepad or VS Code)
2. Replace these lines:

```env
SMTP_USER=your-email@gmail.com          ← Your Gmail address
SMTP_PASSWORD=replace-with-app-password ← Paste 16-char password here
```

3. **Example:**
```env
SMTP_SERVICE=gmail
SMTP_USER=john@gmail.com
SMTP_PASSWORD=abcd efgh ijkl mnop
FROM_NAME=LogicFlow Workflow

PORT=3000
VITE_API_URL=http://localhost:3000
```

### Step 3: Restart Backend

```bash
cd server
npm start
```

Look for:
```
✅ SMTP configured for: gmail
✅ Sender: your-email@gmail.com
```

### Step 4: Test Email

1. Go to http://localhost:8080
2. Add "Send Email" node
3. Configure with YOUR email as recipient
4. Click "Run"
5. Check your inbox! 📬

---

## Still Getting Errors?

### "Authentication failed"
- Make sure you're using App Password (not regular password)
- Check that 2FA is enabled
- Try generating a new App Password

### "Cannot connect to SMTP"
- Backend not running? Start it: `cd server && npm start`
- .env file in wrong location? Should be in `server/.env`
- Check .env file has no extra spaces

### Need Help?
Check the `SETUP_INSTRUCTIONS.txt` file I created with detailed screenshots!

---

## ✅ Success!

Once configured, your workflow will send **real emails** to inboxes!

No more "Missing credentials" error! 🎉

