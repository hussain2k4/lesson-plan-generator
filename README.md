# Smart Lesson Planner

An AI teaching assistant for teachers in Bangladesh. It creates lesson plans, quizzes and worksheets in **Bangla or English**, with a special focus on the NCTB curriculum.

**Live demo:** https://lesson-plan-generator-zlxt.onrender.com

> The app runs on a free hosting plan, so the first load after inactivity may take up to a minute.

## Features

- **Quick Generate:** lesson plan from subject, class, topic, duration, language and objective
- **NCTB Based mode:** Class → Book → Chapter → Learning outcome, with an outcome alignment section
- **Bloom’s Taxonomy:** choose the levels for objectives and assessment
- **Quiz and worksheet:** generated from the edited lesson plan, with answer keys
- **Teacher dashboard:** register, save, edit and delete lessons
- **Export:** copy or download as PDF
- **Reliability:** automatic retry and fallback between Gemini models

## Screenshots

| Generator | Bangla lesson plan |
|---|---|
| ![Generator](screenshots/1-generator.png) | ![Lesson plan](screenshots/2-lesson-bn.png) |
| **NCTB books** | **Outcome selection** |
| ![NCTB](screenshots/3-nctb.png) | ![Outcomes](screenshots/4-outcome.png) |
| **Quiz** | **Dashboard** |
| ![Quiz](screenshots/5-quiz.png) | ![Dashboard](screenshots/6-dashboard.png) |

## Tech Stack

| Part | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript |
| Backend | Node.js, Express |
| AI | Google Gemini API |
| Database and login | Supabase (PostgreSQL, Auth, Row Level Security) |
| Hosting | Render |

## How It Works

```
Teacher → Web app → Express server → Gemini API
Teacher reviews and edits → Save (Supabase) or PDF
```

The Gemini API key stays on the server.

## Run Locally

```bash
git clone https://github.com/hussain2k4/lesson-plan-generator.git
cd lesson-plan-generator
npm install
```

Create a `.env` file in the project root:

```
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.1-flash-lite
```

Start the server and open http://localhost:3000

```bash
npm start
```

### Supabase setup

Run this in the Supabase SQL Editor:

```sql
create table lesson_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  topic text not null,
  subject text,
  grade text,
  lesson_plan text not null,
  quiz text,
  worksheet text,
  created_at timestamptz default now()
);

alter table lesson_plans enable row level security;

create policy "own rows" on lesson_plans
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on lesson_plans to authenticated;
```

Then put your project URL and publishable key in `public/js/supabaseClient.js`. Never put a secret or `service_role` key there.

## Project Structure

```
public/
├── index.html, nctb.html, login.html, dashboard.html
├── css/       styles
├── js/        frontend logic and NCTB data
└── assets/    logo and book covers
server/        Express server and AI integration
screenshots/
```

## Limitations

- NCTB data is a demo: Class 7 Science and ICT, selected chapters only
- AI output can be wrong, so a teacher must review it
- Not yet tested with teachers

## Future Work

- More classes, books and chapters
- RAG with textbooks
- Teacher testing
- Age- and level-appropriate lessons using educational psychology, sociology and learning theories

## Credits

- Curriculum outcomes and book covers: National Curriculum and Textbook Board (NCTB), Bangladesh
- AI generation: Google Gemini API
- Development assistance: ChatGPT and Claude

This project extends our earlier personal project, “Lesson Plan Generator”.

## Author

Md. Emam Hussain, Educational Technology and Engineering, University of Frontier Technology, Bangladesh
