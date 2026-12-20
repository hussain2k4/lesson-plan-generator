# Lesson Plan Generator

**Live demo:** https://lesson-plan-generator-zlxt.onrender.com

> Note: The app runs on a free hosting plan, so the first load after inactivity may take up to a minute.

An AI-powered web app that helps teachers create structured lesson plans in seconds, in **English or Bangla**. Teachers can edit the generated plan and download it as a PDF.

![App screenshot](screenshots/app.png)

## Features

- Generate a complete lesson plan from subject, grade, topic, duration and objective
- Output in English or Bangla (aligned with Bangladesh NCTB style)
- Fully editable result: teachers can change any line, word or sentence
- One-click copy and PDF download (Bangla text supported)
- Structured sections: objectives, materials, warm-up, main activity, assessment, homework

## Tech Stack

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js, Express
- AI: Google Gemini API
- PDF: browser print-to-PDF (supports Bangla script)

## How to Run Locally

1. Clone the repository

```bash
git clone https://github.com/hussain2k4/lesson-plan-generator.git
cd lesson-plan-generator
```

2. Install dependencies

```bash
npm install
```

3. Create a `.env` file in the project root

```
GEMINI_API_KEY=your_api_key_here
```

4. Start the server

```bash
node server/server.js
```

5. Open http://localhost:3000

## Project Structure

```
public/    Frontend (HTML, CSS, JS)
server/    Express server and AI integration
```

## Future Improvements

- User accounts and saved lesson plans
- Bloom's taxonomy level selection
- Quiz and worksheet generator
- Automatic retry and fallback between AI providers

## Author

Built by Emam Hussain, Educational Technology and Engineering student. University of Frontier Technology, Bangladesh
