# CareerAI – AI-Powered Career & Placement Platform

CareerAI is an AI-powered career and job placement platform designed to help students find jobs, analyze resumes, identify skill gaps, and prepare for their careers. It also helps recruiters manage job postings and applicants.

## 🚀 Features

- **AI Resume Analyzer:** Analyze resumes and get improvement suggestions.
- **Job Portal:** Browse and explore available job opportunities.
- **AI Career Assistant:** Get AI-powered career guidance.
- **Skill Gap Analyzer:** Identify missing skills based on career goals.
- **Learning Roadmap:** Get structured learning paths.
- **Student Dashboard:** Manage profiles, applications, and skills.
- **Recruiter Dashboard:** Post jobs and manage applicants.
- **Interview Preparation:** Support interview preparation and scheduling.
- **Authentication:** Secure user authentication and role-based access.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

### AI Service
- Python
- FastAPI
- Groq LLM
- Tavily API

### Tools & Services
- Git & GitHub
- MongoDB Atlas
- Render

## 📁 Project Structure

```text
AI-Career-Placements/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── package.json
│
├── ai-service/
│   ├── main.py
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/mrutunjayan/AI-Career-Placements.git
cd AI-Career-Placements
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Setup Backend

Open another terminal:

```bash
cd backend
npm install
npm start
```

### 4. Setup AI Service

Open another terminal:

```bash
cd ai-service
pip install -r requirements.txt
uvicorn main:app --reload
```

## 🔐 Environment Variables

Configure your environment variables locally.

**Backend (.env)**

```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
```

**Frontend (.env)**

```env
VITE_API_URL=your_backend_url
```

**AI Service (.env)**

```env
GROQ_API_KEY=your_groq_api_key
TAVILY_API_KEY=your_tavily_api_key
```

Never upload actual API keys, passwords, or `.env` files to GitHub.

## 🌐 Deployment

The application is intended to be deployed using:

- Frontend: Render Static Site
- Backend: Render Web Service
- AI Service: Render Web Service
- Database: MongoDB Atlas

## 👨‍💻 Developer

**Mrutyunjaya Nayak**

B.Tech – Computer Science and Engineering

Interests: Full Stack Development, Artificial Intelligence, and Generative AI.

---

⭐ If you find this project useful, consider giving it a star!
