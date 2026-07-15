/* ══════════════════════════════════════════
   ResumeIQ — AI Resume Analyzer
   script.js — Core Analysis Engine
   ══════════════════════════════════════════ */

// ── DOM References ──
const resumeInput = document.getElementById('resumeInput');
const charCountEl = document.getElementById('charCount');
const analyzeBtn  = document.getElementById('analyzeBtn');

// ── Live Character Counter ──
resumeInput.addEventListener('input', () => {
  charCountEl.textContent = resumeInput.value.length;
});


/* ══════════════════════════════════════════
   Sample Resume Database
   ══════════════════════════════════════════ */
const samples = {

  strong: `John Doe — Software Engineer
Email: john.doe@email.com | GitHub: github.com/johndoe | LinkedIn: linkedin.com/in/johndoe

SUMMARY
Results-driven software engineer with 4+ years of experience building scalable web applications. Led a team of 5 developers to deliver a real-time analytics platform that reduced data processing time by 60%. Proficient in Python, JavaScript, React, Node.js, and AWS cloud services.

EXPERIENCE
Senior Software Engineer — TechCorp Inc. (2021–Present)
• Architected and deployed a microservices platform handling 50M+ API requests/day using Python and AWS Lambda
• Led migration from monolithic to microservices architecture, improving deployment frequency by 300%
• Mentored 3 junior developers through code reviews and pair programming sessions
• Implemented CI/CD pipeline with GitHub Actions reducing release time from 2 days to 30 minutes

Software Developer — StartupXYZ (2019–2021)
• Built a React-based dashboard that increased user engagement by 45%
• Designed RESTful APIs serving 10,000+ concurrent users with Node.js and Express
• Collaborated with the product team to ship 12 features in 6 months

EDUCATION
B.S. in Computer Science — State University (GPA: 3.8/4.0)
Relevant coursework: Data Structures, Algorithms, Machine Learning, Database Systems

PROJECTS
• Open-source CLI tool for automated code review (500+ GitHub stars)
• Real-time chat application using WebSockets and Redis (1000+ users)

SKILLS
Languages: Python, JavaScript, TypeScript, Java, SQL
Frameworks: React, Node.js, Django, Express, FastAPI
Tools: AWS, Docker, Kubernetes, Git, Jenkins, PostgreSQL, MongoDB

CERTIFICATIONS
AWS Certified Solutions Architect — Associate (2023)`,

  weak: `My Resume

I am looking for a job in tech. I know some coding. I used to do stuff with computers at my previous job.

Education: I went to college and got a degree.

Skills: Computer, Microsoft Office, Typing`,

  mid: `Jane Smith
jane.smith@gmail.com

EXPERIENCE
Junior Developer — WebAgency (2022–2024)
• Worked on various web projects using JavaScript and HTML/CSS
• Helped team with bug fixes and testing
• Participated in weekly sprint meetings

EDUCATION
B.S. in Information Technology — City College (2022)

SKILLS
JavaScript, HTML, CSS, Python basics, Git, Microsoft Office

PROJECTS
• Built a personal portfolio website
• Created a to-do list app using React`
};

/**
 * Load a sample resume into the textarea
 * @param {string} type - 'strong' | 'weak' | 'mid'
 */
function loadSample(type) {
  resumeInput.value = samples[type];
  charCountEl.textContent = resumeInput.value.length;
}


/* ══════════════════════════════════════════
   Keyword Database for Analysis
   ══════════════════════════════════════════ */
const KEYWORD_DB = {
  'Technical Skills': [
    'python', 'javascript', 'java', 'c++', 'react', 'node.js',
    'sql', 'aws', 'docker', 'kubernetes', 'typescript', 'git',
    'mongodb', 'postgresql', 'api'
  ],
  'Impact Words': [
    'led', 'built', 'designed', 'architected', 'improved',
    'increased', 'reduced', 'implemented', 'delivered', 'optimized',
    'launched', 'managed', 'created', 'developed'
  ],
  'Sections': [
    'experience', 'education', 'skills', 'projects', 'summary',
    'certifications', 'achievements', 'internship'
  ]
};


/* ══════════════════════════════════════════
   Main Entry Point — Triggered by Button
   ══════════════════════════════════════════ */
function analyzeResume() {
  const text = resumeInput.value.trim();
  if (!text) {
    resumeInput.focus();
    return;
  }

  // Show loading state
  analyzeBtn.classList.add('loading');
  analyzeBtn.disabled = true;

  // Simulate AI processing delay for UX
  setTimeout(() => {
    const result = computeAnalysis(text);
    renderResults(result);

    analyzeBtn.classList.remove('loading');
    analyzeBtn.disabled = false;
  }, 1500);
}


/* ══════════════════════════════════════════
   Analysis Engine — 5-Dimension Scoring
   ══════════════════════════════════════════ */

/**
 * Compute a multi-dimensional resume analysis
 * @param {string} text - Raw resume text
 * @returns {Object} Full analysis result object
 */
function computeAnalysis(text) {
  const lower     = text.toLowerCase();
  const words     = lower.split(/\s+/);
  const wordCount = words.length;
  const lines     = text.split('\n').filter(l => l.trim());

  // ── 1. Technical Skills (0–20) ──
  const techWords = KEYWORD_DB['Technical Skills'];
  const foundTech = techWords.filter(w => lower.includes(w));
  const skillsScore = Math.min(20, Math.round((foundTech.length / 6) * 20));

  // ── 2. Experience (0–20) ──
  let expScore = 0;
  if (lower.includes('experience') || lower.includes('internship')) expScore += 6;
  const bulletCount = (text.match(/[•\-\*]\s/g) || []).length;
  expScore += Math.min(8, bulletCount);
  const quantifiers = (lower.match(/\d+%|\d+\+|\d+x|\$\d+/g) || []).length;
  expScore += Math.min(6, quantifiers * 2);
  expScore = Math.min(20, expScore);

  // ── 3. Education (0–20) ──
  let eduScore = 0;
  if (lower.includes('education') || lower.includes('degree') ||
      lower.includes('university') || lower.includes('college')) eduScore += 8;
  if (/gpa|cgpa|grade/i.test(lower)) eduScore += 4;
  if (/b\.s\.|b\.a\.|m\.s\.|m\.a\.|ph\.d/i.test(lower)) eduScore += 4;
  if (lower.includes('coursework') || lower.includes('certification')) eduScore += 4;
  eduScore = Math.min(20, eduScore);

  // ── 4. Impact & Action Verbs (0–20) ──
  const impactWords = KEYWORD_DB['Impact Words'];
  const foundImpact = impactWords.filter(w => lower.includes(w));
  const impactScore = Math.min(20, Math.round((foundImpact.length / 5) * 20));

  // ── 5. Structure & Formatting (0–20) ──
  let fmtScore = 0;
  const sections = KEYWORD_DB['Sections'];
  const foundSections = sections.filter(w => lower.includes(w));
  fmtScore += Math.min(8, foundSections.length * 2);
  if (wordCount >= 150) fmtScore += 4;
  if (wordCount >= 300) fmtScore += 4;
  if (lines.length >= 15) fmtScore += 2;
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text)) fmtScore += 2;
  fmtScore = Math.min(20, fmtScore);

  // ── Total Score ──
  const total = skillsScore + expScore + eduScore + impactScore + fmtScore;

  // ── Category Objects ──
  const categories = [
    {
      key: 'skills', icon: '⚡', name: 'Technical Skills',
      score: skillsScore, max: 20,
      desc: `Found ${foundTech.length} of ${techWords.length} tracked keywords`
    },
    {
      key: 'experience', icon: '💼', name: 'Experience',
      score: expScore, max: 20,
      desc: `${bulletCount} bullet points, ${quantifiers} quantified achievements`
    },
    {
      key: 'education', icon: '🎓', name: 'Education',
      score: eduScore, max: 20,
      desc: foundSections.includes('education')
        ? 'Education section detected'
        : 'No clear education section found'
    },
    {
      key: 'impact', icon: '🎯', name: 'Impact & Action',
      score: impactScore, max: 20,
      desc: `${foundImpact.length} action/impact verbs found`
    },
    {
      key: 'formatting', icon: '📐', name: 'Structure & Format',
      score: fmtScore, max: 20,
      desc: `${foundSections.length} of ${sections.length} standard sections present`
    }
  ];

  // ── Smart Suggestions ──
  const suggestions = [];

  if (foundTech.length < 4) {
    suggestions.push('Add more technical skills — recruiters scan for languages, frameworks, and tools like Python, React, AWS, Docker, etc.');
  }
  if (bulletCount < 5) {
    suggestions.push('Use bullet points (•) to describe your accomplishments. Aim for 3–5 bullets per role.');
  }
  if (quantifiers < 2) {
    suggestions.push('Quantify your impact with numbers — e.g., "Improved load time by 40%" or "Managed a team of 8."');
  }
  if (!lower.includes('project')) {
    suggestions.push('Include a Projects section to showcase hands-on work, especially personal or open-source contributions.');
  }
  if (foundImpact.length < 3) {
    suggestions.push('Start bullets with strong action verbs: Led, Built, Designed, Optimized, Delivered, Implemented.');
  }
  if (wordCount < 200) {
    suggestions.push('Your resume is quite short. Aim for 400–600 words for a one-page resume to give enough context.');
  }
  if (!lower.includes('summary') && !lower.includes('objective')) {
    suggestions.push('Add a professional Summary at the top — a 2-3 line pitch highlighting your value proposition.');
  }
  if (!/linkedin|github|portfolio/i.test(lower)) {
    suggestions.push('Include links to your LinkedIn, GitHub, or portfolio website for credibility.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Great job! Your resume covers all the key areas. Keep tailoring it for specific roles.');
  }

  // ── Verdict & Summary ──
  let verdict, summary;
  if (total >= 85) {
    verdict = 'Outstanding Resume';
    summary = 'Your resume demonstrates strong technical competence, measurable impact, and excellent structure. You\'re well-positioned for interviews.';
  } else if (total >= 65) {
    verdict = 'Solid Foundation';
    summary = 'Your resume covers the essentials well. A few targeted improvements in weaker categories could make it stand out significantly more.';
  } else if (total >= 40) {
    verdict = 'Needs Improvement';
    summary = 'Your resume has good bones but is missing several key elements that recruiters and ATS systems look for. Focus on the suggestions below.';
  } else {
    verdict = 'Significant Gaps';
    summary = 'Your resume needs substantial reworking. It\'s missing critical sections and content that hiring managers expect. Start with the top suggestions.';
  }

  // ── AI Feedback Text ──
  // Sort a copy to find strongest/weakest
  const sorted = [...categories].sort((a, b) => b.score - a.score);
  let feedback = `Overall Score: ${total}/100\n\n`;
  feedback += `Your resume ${total >= 65 ? 'shows a solid foundation' : 'has room for growth'} across the five dimensions we analyze.\n\n`;
  feedback += `Strongest area: ${sorted[0].name} (${sorted[0].score}/${sorted[0].max}).\n`;
  feedback += `Weakest area: ${sorted[sorted.length - 1].name} (${sorted[sorted.length - 1].score}/${sorted[sorted.length - 1].max}).\n\n`;
  feedback += `Word count: ${wordCount} words across ${lines.length} lines.`;

  // ── Keyword Results ──
  const keywordResults = {};
  for (const [group, kws] of Object.entries(KEYWORD_DB)) {
    keywordResults[group] = kws.map(w => ({
      word: w,
      found: lower.includes(w)
    }));
  }

  return {
    total,
    categories,
    suggestions,
    verdict,
    summary,
    feedback,
    keywordResults
  };
}


/* ══════════════════════════════════════════
   Rendering — Display Results in the DOM
   ══════════════════════════════════════════ */

/**
 * Render the full analysis result to the page
 * @param {Object} r - Result from computeAnalysis()
 */
function renderResults(r) {
  const el = document.getElementById('results');
  el.classList.add('visible');
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // ── Animated Score Ring ──
  const circumference = 2 * Math.PI * 85; // ≈ 534
  const offset = circumference - (r.total / 100) * circumference;
  const arc = document.getElementById('scoreArc');
  arc.style.strokeDashoffset = offset;

  // Color based on score tier
  if (r.total >= 65)      arc.style.stroke = 'var(--accent)';
  else if (r.total >= 40) arc.style.stroke = 'var(--amber)';
  else                     arc.style.stroke = 'var(--red)';

  // Animate the number counting up
  animateValue('scoreNum', 0, r.total, 1200);

  document.getElementById('verdict').textContent     = r.verdict;
  document.getElementById('summaryText').textContent  = r.summary;

  // ── Category Cards ──
  const grid = document.getElementById('catGrid');
  grid.innerHTML = '';

  r.categories.forEach((cat, i) => {
    const pct  = Math.round((cat.score / cat.max) * 100);
    const card = document.createElement('div');
    card.className = 'cat-card';
    card.dataset.cat = cat.key;

    card.innerHTML = `
      <div class="cat-header">
        <div class="cat-icon">${cat.icon}</div>
        <div class="cat-score">${cat.score}/${cat.max}</div>
      </div>
      <div class="cat-name">${cat.name}</div>
      <div class="cat-desc">${cat.desc}</div>
      <div class="cat-bar">
        <div class="cat-bar-fill" id="bar-${cat.key}"></div>
      </div>
    `;

    grid.appendChild(card);

    // Staggered reveal animation
    setTimeout(() => {
      card.classList.add('anim');
      document.getElementById(`bar-${cat.key}`).style.width = pct + '%';
    }, 200 + i * 120);
  });

  // ── AI Feedback ──
  document.getElementById('aiFeedback').textContent = r.feedback;

  // ── Suggestions List ──
  const sugEl = document.getElementById('suggestionsList');
  sugEl.innerHTML = '';

  r.suggestions.forEach((s, i) => {
    const div = document.createElement('div');
    div.className = 'suggestion-item';
    div.innerHTML = `<div class="sug-num">${i + 1}</div><span>${s}</span>`;
    sugEl.appendChild(div);
  });

  // ── Keywords ──
  const kwEl = document.getElementById('keywordsContent');
  kwEl.innerHTML = '';

  for (const [group, items] of Object.entries(r.keywordResults)) {
    const div = document.createElement('div');
    div.className = 'keyword-group';
    div.innerHTML = `
      <div class="keyword-group-label">${group}</div>
      <div class="keyword-tags">
        ${items.map(k =>
          `<span class="keyword-tag ${k.found ? 'found' : 'missing'}">
            ${k.found ? '✓' : '✗'} ${k.word}
          </span>`
        ).join('')}
      </div>
    `;
    kwEl.appendChild(div);
  }
}


/* ══════════════════════════════════════════
   Utility — Animated Number Counter
   ══════════════════════════════════════════ */

/**
 * Animate a DOM element's text from start to end
 * @param {string} id        - Element ID
 * @param {number} start     - Start value
 * @param {number} end       - End value
 * @param {number} duration  - Animation duration in ms
 */
function animateValue(id, start, end, duration) {
  const el = document.getElementById(id);
  const range = end - start;
  const startTime = performance.now();

  function step(timestamp) {
    const elapsed  = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + range * eased);
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}
