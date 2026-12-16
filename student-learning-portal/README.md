# LearnHub — Student Learning Portal

A responsive, interactive Student Learning Portal built with **Semantic HTML5**, **Modern CSS3** (Box Model, Flexbox, CSS Grid, Media Queries), and **Vanilla JavaScript** (ES6+ Functions, Arrays, Objects, DOM Manipulation, Events, Form Validation, and `localStorage` persistence).

## Folder Structure

```text
student-learning-portal/
├── index.html          # Semantic HTML5 entry point
├── css/
│   └── style.css       # Responsive styles (Box Model, Flexbox, Grid, Media Queries)
├── js/
│   └── app.js          # Course catalog, quiz modal, study planner CRUD & validation
├── assets/
│   └── logo.svg        # Brand SVG logo
└── README.md           # Project documentation & Git/GitHub Pages guide
```

## Key Features

- **Course Catalog & Live Filtering**: Search courses by keyword, filter by difficulty level or enrollment status, and enroll/unenroll with instant progress updates.
- **Interactive Lesson & Quiz Modal**: Inspect course modules, mark lessons complete, and test understanding with instant quiz feedback.
- **Study Planner (CRUD + Validation)**: Add, edit, complete, and delete personal study goals with inline form validation.
- **Responsive Design & Theme Toggle**: Adapts cleanly across desktop, tablet, and mobile screens with persistent Light/Dark mode.

## Git & GitHub Pages Deployment

```bash
git init
git status
git add .
git commit -m "Initial commit: Add LearnHub student learning portal"
git branch -M main
git remote add origin https://github.com/<your-username>/learnhub-student-portal.git
git push -u origin main
```

Then open **Settings → Pages** in your GitHub repository, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
