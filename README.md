# ანდრია ციციშვილი — Full-Stack პორტფოლიო (React 18 + Axios + JWT Auth + Express/MongoDB)

სრულად რესპონსიული მრავალგვერდიანი პორტფოლიო **React 18**-ით, **React Router 7**-ით, **Axios**-ითა და **JWT ავტორიზაციით**, რომელიც სრულად ინტეგრირებულია საკუთარ **[Express.js + MongoDB + bcrypt/JWT ბექენდთან](https://github.com/AndtsI4/portfoliohwbackendupdate)**.

---

## 🌐 გვერდები და მარშრუტები (React Router)

- `/` — **მთავარი (`HomePage.jsx`)**: Hero, სტატუს-ბარი, ბიოგრაფია, მიმართულებები, პროექტები, მომხმარებლების სია, კონტაქტი.
- `/auth` — **ავტორიზაცია / რეგისტრაცია (`AuthPage.jsx`)**: დამოუკიდებელი გვერდი რეგისტრაციისთვის (`POST /api/auth/register`), შესვლისთვის (`POST /api/auth/login`), JWT ტოკენის შენახვისთვის და გასვლისთვის (Logout).
- `/employees` — **მომხმარებლების სია (`EmployeesPage.jsx`)**: დაკავშირებულია ჩვენს Express + MongoDB ბექენდთან (`/api/users`) **Axios**-ით და **JWT Bearer** ტოკენით (სრული CRUD + ძებნა).
- `/backend` — **API სტუდიო (`BackendStudioPage.jsx`)**: Express + MongoDB ბექენდის მართვის პანელი (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, Search, `POST /api/seed`).
- `/about` — **ჩემ შესახებ (`AboutPage.jsx`)**: პროფილი MongoDB `/api/users` სინქრონიზაციით, სტატისტიკა და Void Linux ტერმინალი.
- `/skills` — **სპეციალიზაცია (`SkillsPage.jsx`)**: დომენები (MongoDB `/api/skills` სინქრონიზაციით).
- `/projects` — **პროექტები (`ProjectsPage.jsx`)**: პროექტების კატალოგი ძებნით, ფილტრებით და MongoDB `/api/projects` სინქრონიზაციით.
- `/posts` — **სტატიები (`PostsPage.jsx`)**: JSONPlaceholder `/posts` API **Axios**-ით + კომენტარები + ძებნა.
- `/contact` — **კონტაქტი (`ContactPage.jsx`)**: საკონტაქტო არხები და ფორმა.

---

## 💻 ლოკალური გაშვება

```bash
# 1. დამოკიდებულებების ინსტალაცია
npm install

# 2. (არასავალდებულო) ბექენდის URL .env ფაილში (ნაგულისხმევია http://localhost:3001)
# VITE_API_URL=http://localhost:3001

# 3. დეველოპმენტ სერვერის გაშვება (http://localhost:3000)
npm run dev

# 4. საწარმოო ბილდი
npm run build
```
