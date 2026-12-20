# ანდრია ციციშვილი — Full-Stack პორტფოლიო (React 18 + Axios + JWT Auth + Gemini AI)

სრულად რესპონსიული მრავალგვერდიანი პორტფოლიო **React 18**-ით, **React Router 7**-ით, **Axios**-ით, **JWT ავტორიზაციით** და **Gemini AI (`@google/genai`)** ინტეგრაციით, დაკავშირებული საკუთარ **[Express.js + MongoDB + bcrypt/JWT + Gemini ბექენდთან](https://github.com/AndtsI4/portfoliohwbackendupdate)**.

---

## 🌐 გვერდები და მარშრუტები (React Router)

- `/` — **მთავარი (`HomePage.jsx`)**: Hero, სტატუს-ბარი, ბიოგრაფია, მიმართულებები, პროექტები, მომხმარებლები, კონტაქტი.
- `/auth` — **ავტორიზაცია / რეგისტრაცია (`AuthPage.jsx`)**: რეგისტრაცია (`POST /api/auth/register`), შესვლა (`POST /api/auth/login`), JWT სესია და გასვლა (Logout).
- `/employees` — **გუნდი (`EmployeesPage.jsx`)**: MongoDB `/api/users` **Axios**-ით და **JWT Bearer** ტოკენით (სრული CRUD + ძებნა).
- `/backend` — **API სტუდიო (`BackendStudioPage.jsx`)**: Express + MongoDB მართვის პანელი (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, Search, `POST /api/seed`, **Gemini AI აღწერის გენერაცია**).
- `/ai` — **Gemini AI სტუდიო (`AiAssistantPage.jsx`)**: აღწერის გენერატორი (`POST /api/ai/generate-description`) და AI ასისტენტი (`POST /api/ai/chat`).
- `/about` — **პროფილი (`AboutPage.jsx`)**: ბიოგრაფია MongoDB სინქრონიზაციით და Void Linux ტერმინალი.
- `/skills` — **სპეციალიზაცია (`SkillsPage.jsx`)**: დომენები (MongoDB სინქრონიზაციით).
- `/projects` — **პროექტები (`ProjectsPage.jsx`)**: პროექტების კატალოგი ძებნით, ფილტრებით და MongoDB სინქრონიზაციით.
- `/posts` — **სტატიები (`PostsPage.jsx`)**: JSONPlaceholder `/posts` API **Axios**-ით + კომენტარები + ძებნა.
- `/contact` — **კონტაქტი (`ContactPage.jsx`)**: საკონტაქტო არხები და ფორმა.

---

## 💻 ლოკალური გაშვება

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # Production ბილდი
```

---

## ☁️ Render.com ჰოსთინგი

პროექტში დამატებულია **[render.yaml](render.yaml)** (და ასევე [vercel.json](vercel.json), [public/_redirects](public/_redirects)):
1. [Render.com](https://render.com/) → **New Static Site / Blueprint** → აირჩიეთ `AndtsI4/portfoliohw`.
2. Environment Variable-ში მიუთითეთ:
   ```env
   VITE_API_URL=https://თქვენი-ბექენდი.onrender.com
   ```
3. ბექენდის მხარეს არ დაგავიწყდეთ **MongoDB Atlas → Network Access**-ში IP-ის (`0.0.0.0/0`) დამატება და **Render**-ის Env-ში `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`-ის გაწერა.
