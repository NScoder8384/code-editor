# 🚀 Browser-Based IDE - Full Setup Guide

## 📋 Project Structure

```
code editor/
├── backend/
│   ├── server.js           # Express server with code execution
│   ├── package.json        # Backend dependencies
│   ├── .env               # Environment variables
│   └── temp/              # Temporary files for code execution
│
├── frontend/
│   ├── public/
│   │   └── index.html     # HTML template
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── App.css        # Styling
│   │   └── index.js       # React entry point
│   ├── package.json       # Frontend dependencies
│   └── .env              # Environment variables
│
└── .gitignore
```

---

## 🏗️ Architecture Overview

### **Backend (Node.js/Express)**

- **POST /run** → Accepts code + language + input
- **Execution Engines:** JavaScript (VM2), Python, C++, Java
- **Sandboxing:** Prevents malicious code with timeouts and restricted access
- **Output:** Returns execution result or error

### **Frontend (React + Monaco)**

- **Editor:** Monaco Editor for syntax highlighting & code completion
- **Language Selector:** Dropdown to choose programming language
- **Input/Output:** Console for user input and execution results
- **Real-time Updates:** Sends code to backend and displays output

---

## ⚙️ Local Setup (Development)

### **1. Backend Setup**

```bash
cd backend
npm install
node server.js
```

**Output:**

```
✅ Server running on port 5000
📝 Supported languages: javascript, python, cpp, java
```

### **2. Frontend Setup** (in new terminal)

```bash
cd frontend
npm install
npm start
```

**Output:**

```
Compiled successfully!
Local: http://localhost:3000
```

### **3. Test It**

Open `http://localhost:3000` and try:

**JavaScript Example:**

```javascript
console.log("Hello, World!");
```

**Python Example:**

```python
name = input("Enter your name: ")
print(f"Hello, {name}!")
```

---

## 🔒 Security & Sandboxing

### **JavaScript**

- Uses **VM2** library for sandbox execution
- Prevents direct file system access
- 5-second timeout limit

### **Python/C++/Java**

- Runs in isolated subprocess
- Temporary files auto-deleted
- Timeout protection against infinite loops

### **Rate Limiting** (Recommended for production)

```bash
npm install express-rate-limit
```

---

## 🌐 Deployment

### **Option 1: Vercel (Frontend) + Railway (Backend)**

#### **Deploy Backend to Railway**

1. **Prepare Backend:**

```bash
# backend/.env (Update for production)
PORT=5000
NODE_ENV=production
```

2. **Push to GitHub:**

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/ide.git
git push -u origin main
```

3. **Connect to Railway:**
   - Go to [railway.app](https://railway.app)
   - Click "New Project" → "Deploy from GitHub"
   - Select your repository → Select `/backend` as root directory
   - Railway auto-detects Node.js and deploys
   - Get your backend URL (e.g., `https://ide-backend.railway.app`)

#### **Deploy Frontend to Vercel**

1. **Update API URL:**

```
# frontend/.env.production
REACT_APP_API_URL=https://ide-backend.railway.app
```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project" → Import from GitHub
   - Select frontend folder: `/frontend`
   - Set environment variables:
     - `REACT_APP_API_URL=https://ide-backend.railway.app`
   - Click Deploy
   - Get your frontend URL (e.g., `https://ide-frontend.vercel.app`)

### **Option 2: Render (Full Stack)**

1. **Deploy Backend:**
   - Go to [render.com](https://render.com)
   - New "Web Service" → Connect GitHub repo
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Environment: Add `PORT=5000`
   - Get backend URL

2. **Update Frontend `.env.production` with Render backend URL**

3. **Deploy Frontend:**
   - Same as Vercel steps

### **Option 3: Docker + Docker Compose**

```dockerfile
# backend/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm install
EXPOSE 5000
CMD ["node", "server.js"]
```

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY . .
RUN npm install && npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```yaml
# docker-compose.yml
version: "3"
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production

  frontend:
    build: ./frontend
    ports:
      - "80:80"
```

---

## 📦 Add More Languages

### **Example: Add Go Support**

1. **Update `backend/server.js`:**

```javascript
LANGUAGES = {
  // ...existing languages
  go: { ext: "go", runner: "go" },
};
```

2. **Add Go execution handler:**

```javascript
else if (language === "go") {
  const tempFile = path.join(tmpDir, `temp_${Date.now()}.go`);
  fs.writeFileSync(tempFile, code);

  const compile = spawn("go", ["run", tempFile]);
  // ... (handle output like Python)
}
```

3. **Update `frontend/src/App.js`:**

```javascript
const LANGUAGES = {
  // ...existing
  go: {
    name: "Go",
    defaultCode:
      'package main\nimport "fmt"\nfunc main() {\n    fmt.Println("Hello, Go!")\n}',
  },
};
```

---

## 🐛 Troubleshooting

| Issue               | Solution                                         |
| ------------------- | ------------------------------------------------ |
| Backend not running | Check if port 5000 is available: `lsof -i :5000` |
| CORS errors         | Make sure `cors` is enabled in `server.js`       |
| Monaco not loading  | Clear cache: `npm cache clean --force`           |
| Code timeout        | Increase `EXECUTION_TIMEOUT` in `server.js`      |
| Python not found    | Install Python: `apt-get install python3`        |

---

## 📈 Performance Tips

1. **Add caching** for frequently executed code
2. **Implement job queues** (Bull/RabbitMQ) for heavy loads
3. **Use WebSockets** for real-time output streaming
4. **Enable gzip compression** on Express
5. **Use CDN** for frontend assets on Vercel

---

## 🔒 Production Checklist

- [ ] Enable rate limiting
- [ ] Add authentication/authorization
- [ ] Use HTTPS only
- [ ] Add logging and monitoring
- [ ] Set resource limits (memory, CPU)
- [ ] Implement database for code history
- [ ] Add email notifications
- [ ] Enable CORS only for trusted domains
- [ ] Use environment variables for secrets
- [ ] Regular security audits

---

## 🎯 Next Steps

1. ✅ Get it running locally
2. ✅ Deploy to Vercel + Railway
3. ✅ Add user authentication
4. ✅ Save code snippets to database
5. ✅ Share code links feature
6. ✅ Code templates/snippets library

---

## 📞 Support

For issues or questions, check:

- [Express Docs](https://expressjs.com)
- [React Docs](https://react.dev)
- [Monaco Editor Docs](https://microsoft.github.io/monaco-editor/)
- [Railway Docs](https://docs.railway.app)
- [Vercel Docs](https://vercel.com/docs)
