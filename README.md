# ანდრია ციციშვილი — Full-Stack პორტფოლიო (React 18 + React Router + Express/MongoDB)

სრულად რესპონსიული მრავალგვერდიანი პორტფოლიო **React 18**-ით, **React Router 7**-ით, **Tailwind CSS**-ით და ინტეგრაციით საკუთარ **[Express.js + MongoDB ბექენდთან](https://github.com/AndtsI4/portfoliohwbackendupdate)** და **JSONPlaceholder API**-სთან.

---

## 🌐 გვერდები და მარშრუტები (React Router)

- `/` — **მთავარი (`HomePage.jsx`)**: Hero, სტატუს-ბარი, ბიოგრაფია, მიმართულებები, პროექტები, გუნდის წევრები, კონტაქტი.
- `/about` — **ჩემ შესახებ (`AboutPage.jsx`)**: პროფილი MongoDB `/api/users` სინქრონიზაციით, სტატისტიკა და ინტერაქტიული Void Linux ტერმინალი.
- `/skills` — **სპეციალიზაცია (`SkillsPage.jsx`)**: C++, Full-Stack Web, Arduino/IoT, Void Linux დომენები (MongoDB `/api/skills` სინქრონიზაციით).
- `/projects` — **პროექტები (`ProjectsPage.jsx`)**: პროექტების კატალოგი ძებნით, კატეგორიების ფილტრებით და MongoDB `/api/projects` სინქრონიზაციით.
- `/employees` — **თანამშრომლები (`EmployeesPage.jsx`)**: JSONPlaceholder `/users` API (`GET`, `POST`, `DELETE`, `GET /posts?userId=`, ცოცხალი ძებნა).
- `/posts` — **სტატიები (`PostsPage.jsx`)**: JSONPlaceholder `/posts` API (`GET`, `POST`, `GET /posts/:id/comments`, ძებნა).
- `/backend` — **API სტუდიო (`BackendStudioPage.jsx`)**: Express + MongoDB ბექენდის მართვის პანელი (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, Search, `POST /api/seed`, `GET /api/health` და ბექენდის URL-ის შეცვლა).
- `/contact` — **კონტაქტი (`ContactPage.jsx`)**: ელ-ფოსტის კოპირება, GitHub ბმულები და კონტაქტის ფორმა.

---

## 💻 ლოკალური გაშვება

```bash
# 1. დამოკიდებულებების ინსტალაცია
npm install

# 2. (არასავალდებულო) ბექენდის URL-ის მითითება .env ფაილში (ნაგულისხმევია http://localhost:3001)
# VITE_API_URL=http://localhost:3001

# 3. დეველოპმენტ სერვერის გაშვება (http://localhost:3000)
npm run dev

# 4. საწარმოო ბილდი
npm run build
```

> შენიშვნა: თუ ბექენდი არ არის გაშვებული, პორტფოლიო ავტომატურად იყენებს ლოკალურ მონაცემებს (`src/data/portfolioData.js`), ხოლო ბექენდის ჩართვისთანავე ავტომატურად სინქრონიზდება MongoDB-სთან.

---

## ☁️ ჰოსთინგი (Vercel / Netlify)

პროექტში უკვე დამატებულია SPA routing ფაილები:
- **[vercel.json](vercel.json)** — Vercel-ზე React Router მარშრუტების მხარდაჭერისთვის
- **[public/_redirects](public/_redirects)** — Netlify / Cloudflare Pages-ისთვის

Vercel-ზე ან Netlify-ზე დეპლოისას დაამატეთ Environment Variable:
```env
VITE_API_URL=https://თქვენი-render-ბექენდი.onrender.com
```
ან შეცვალეთ ბექენდის მისამართი პირდაპირ საიტის `/backend` გვერდიდან.
