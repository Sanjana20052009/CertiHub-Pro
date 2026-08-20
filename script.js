// Dataset: Certification Tracks
const pathData = {
  cloud: [
    { id: 'az900', title: 'AZ-900: Microsoft Azure Fundamentals', desc: 'Foundational cloud computing principles, network security, and Azure pricing models.', level: 'Fundamentals', hrs: 8, url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/' },
    { id: 'az104', title: 'AZ-104: Microsoft Azure Administrator', desc: 'Manage identity, storage, virtual networks, compute, and governance resources.', level: 'Associate', hrs: 20, url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/' },
    { id: 'az305', title: 'AZ-305: Designing Azure Infrastructure Solutions', desc: 'Design business continuity, infrastructure, data storage, and identity solutions.', level: 'Expert', hrs: 25, url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-solutions-architect/' }
  ],
  ai: [
    { id: 'ai900', title: 'AI-900: Microsoft Azure AI Fundamentals', desc: 'Fundamental concepts of artificial intelligence and machine learning workloads.', level: 'Fundamentals', hrs: 8, url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-fundamentals/' },
    { id: 'dp100', title: 'DP-100: Designing and Implementing a Data Science Solution', desc: 'Train, evaluate, and deploy machine learning models using Azure Machine Learning.', level: 'Associate', hrs: 22, url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-data-scientist/' },
    { id: 'ai102', title: 'AI-102: Designing and Implementing an Azure AI Solution', desc: 'Build cognitive vision, speech recognition, and natural language processing apps.', level: 'Associate', hrs: 22, url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-engineer/' }
  ],
  security: [
    { id: 'sc900', title: 'SC-900: Microsoft Security, Compliance, and Identity Fundamentals', desc: 'Understand basic security, compliance, and identity solutions across Microsoft.', level: 'Fundamentals', hrs: 8, url: 'https://learn.microsoft.com/en-us/credentials/certifications/security-compliance-and-identity-fundamentals/' },
    { id: 'sc200', title: 'SC-200: Microsoft Security Operations Analyst', desc: 'Mitigate active cyber threats using Microsoft Defender, Sentinel, and Purview.', level: 'Associate', hrs: 20, url: 'https://learn.microsoft.com/en-us/credentials/certifications/security-operations-analyst/' }
  ],
  devops: [
    { id: 'az400', title: 'AZ-400: Designing and Implementing Microsoft DevOps Solutions', desc: 'Combine processes and technologies to automate continuous deployment delivery.', level: 'Expert', hrs: 25, url: 'https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/' },
    { id: 'az204', title: 'AZ-204: Developing Solutions for Microsoft Azure', desc: 'Design, build, test, and maintain cloud applications and microservices.', level: 'Associate', hrs: 20, url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/' }
  ]
};

// Pure Dynamic User Engine (No pre-populated fake accounts)
let createdAccounts = [];
let currentUser = null;
let currentDomain = 'cloud';
let completedCerts = new Set();
let isDarkMode = false;

// Theme Engine
function toggleTheme() {
  isDarkMode = !isDarkMode;
  document.body.className = isDarkMode ? 'dark-theme' : 'light-theme';
  const icon = document.getElementById('themeIcon');
  if (isDarkMode) {
    icon.setAttribute('data-lucide', 'sun');
  } else {
    icon.setAttribute('data-lucide', 'moon');
  }
  lucide.createIcons();
}

// Global Tab Switcher
function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active-tab'));
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

  document.getElementById(`tab-${tabName}`).classList.add('active-tab');
  document.getElementById(`btn-${tabName}`).classList.add('active');

  if (tabName === 'account') {
    updateAccountTracker();
  } else if (tabName === 'leaderboard') {
    renderLeaderboard();
  }
}

function switchAuthMode(mode) {
  document.querySelectorAll('.auth-tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active-form'));

  document.getElementById(`btn-${mode}`).classList.add('active');
  document.getElementById(`form-${mode}`).classList.add('active-form');
}

// Account Engine (Creation & Login)
function handleAccountAuth(event, mode) {
  event.preventDefault();

  if (mode === 'signup') {
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const domain = document.getElementById('signupDomain').value;

    const gradients = [
      'linear-gradient(135deg, #0284c7, #38bdf8)',
      'linear-gradient(135deg, #9333ea, #c026d3)',
      'linear-gradient(135deg, #16a34a, #22c55e)',
      'linear-gradient(135deg, #d97706, #f59e0b)'
    ];

    const newAccount = {
      id: Date.now(),
      name: name,
      email: email,
      domain: domain,
      avatarBg: gradients[createdAccounts.length % gradients.length],
      streak: 1,
      isCurrentUser: true
    };

    // Unmark old current user flags
    createdAccounts.forEach(acc => acc.isCurrentUser = false);

    createdAccounts.push(newAccount);
    currentUser = newAccount;

    document.getElementById('headerUserAvatar').innerText = name.charAt(0).toUpperCase();
    alert(`Account created successfully for ${name}! You are now registered on the Leaderboard.`);
    switchTab('leaderboard');

  } else if (mode === 'signin') {
    const email = document.getElementById('signinEmail').value;
    const foundAcc = createdAccounts.find(a => a.email.toLowerCase() === email.toLowerCase());

    if (foundAcc) {
      createdAccounts.forEach(acc => acc.isCurrentUser = false);
      foundAcc.isCurrentUser = true;
      currentUser = foundAcc;
      document.getElementById('headerUserAvatar').innerText = foundAcc.name.charAt(0).toUpperCase();
      alert(`Welcome back, ${foundAcc.name}!`);
      switchTab('leaderboard');
    } else {
      alert('Account not found! Please create an account using the "Create Account" tab.');
      switchAuthMode('signup');
    }
  }
}

function selectDomainAndGoToPath(domainKey) {
  currentDomain = domainKey;
  switchTab('path');
  document.getElementById('goalSelect').value = domainKey;
  renderPath();
}

function changeDomain(domainKey) {
  currentDomain = domainKey;
  renderPath();
}

// Path Renderer
function renderPath() {
  const list = pathData[currentDomain];
  const container = document.getElementById('certList');
  const freeCertBanner = document.getElementById('freeCertContainer');
  const searchQuery = (document.getElementById('certSearchInput')?.value || '').toLowerCase();
  const levelFilter = document.getElementById('levelFilter')?.value || 'all';

  container.innerHTML = '';
  document.getElementById('pathTitle').innerText = `${currentDomain.toUpperCase()} Preparation Track`;

  let activeStepFound = false;
  let currentActiveCert = null;

  list.forEach((cert, index) => {
    const isCompleted = completedCerts.has(cert.id);
    const isAvailable = !isCompleted && (index === 0 || completedCerts.has(list[index - 1].id));

    if (isAvailable && !activeStepFound) {
      activeStepFound = true;
      currentActiveCert = cert;
    }

    const matchesSearch = cert.title.toLowerCase().includes(searchQuery) || cert.desc.toLowerCase().includes(searchQuery);
    const matchesLevel = levelFilter === 'all' || cert.level === levelFilter;

    if (!matchesSearch || !matchesLevel) return;

    const card = document.createElement('div');
    let statusClass = isCompleted ? 'completed' : (isAvailable ? 'available' : 'locked');
    card.className = `cert-card ${statusClass} float-hover`;

    let buttonHtml = '';
    if (isCompleted) {
      buttonHtml = `<button class="btn-completed" onclick="toggleCert('${cert.id}')">✓ Completed</button>`;
    } else if (isAvailable) {
      buttonHtml = `<button class="btn-action float-hover" onclick="toggleCert('${cert.id}')">Mark Completed</button>`;
    } else {
      buttonHtml = `<button class="btn-locked" disabled>🔒 Locked</button>`;
    }

    card.innerHTML = `
      <div class="cert-info">
        <h4>${cert.title}</h4>
        <p><span class="cert-badge-level">${cert.level}</span>${cert.desc}</p>
        <a href="${cert.url}" target="_blank" rel="noopener noreferrer" class="ms-learn-link">
          Official Microsoft Learn Documentation ↗
        </a>
      </div>
      <div class="cert-action">
        ${buttonHtml}
      </div>
    `;

    container.appendChild(card);
  });

  updatePlannerEstimation();

  const allDomainCompleted = list.every(c => completedCerts.has(c.id));
  if (allDomainCompleted) {
    freeCertBanner.style.display = 'block';
    updateAIBox(`🎉 <strong>Domain Mastery Achieved!</strong> You have completed all course modules in ${currentDomain.toUpperCase()}. You are ready to claim your exam voucher!`);
  } else {
    freeCertBanner.style.display = 'none';
    if (currentActiveCert) {
      updateAIBox(`🎯 <strong>AI Recommendation:</strong> Prepare for <strong>${currentActiveCert.title}</strong> next to build your foundations in ${currentDomain.toUpperCase()}.`);
    }
  }
}

function toggleCert(certId) {
  if (completedCerts.has(certId)) {
    completedCerts.delete(certId);
  } else {
    completedCerts.add(certId);
  }
  renderPath();
}

function updateAIBox(message) {
  document.getElementById('aiRecommendation').innerHTML = `🤖 ${message}`;
}

function updatePlannerEstimation() {
  const hrsPerWeek = parseInt(document.getElementById('studyHoursSelect').value) || 5;
  const list = pathData[currentDomain];
  
  let remainingHours = 0;
  list.forEach(c => {
    if (!completedCerts.has(c.id)) {
      remainingHours += c.hrs;
    }
  });

  const badge = document.getElementById('estimatedCompletionBadge');
  if (remainingHours === 0) {
    badge.innerText = 'Track Completed!';
  } else {
    const weeksNeeded = Math.ceil(remainingHours / hrsPerWeek);
    badge.innerText = `Est. Completion: ~${weeksNeeded} Wk${weeksNeeded > 1 ? 's' : ''} (${remainingHours} hrs left)`;
  }
}

// Leaderboard Dynamic Engine (Handles real accounts & empty state)
function renderLeaderboard() {
  const domainFilter = document.getElementById('leaderboardDomainSelect')?.value || 'all';
  const leaderboardMainCard = document.getElementById('leaderboardMainCard');
  const podiumContainer = document.getElementById('podiumContainer');

  // Calculate live XP for created accounts
  createdAccounts.forEach(account => {
    account.certsCompleted = completedCerts.size;
    account.xp = 250 + (completedCerts.size * 400);
  });

  let filteredList = createdAccounts.filter(item => {
    return domainFilter === 'all' || item.domain === domainFilter;
  });

  // Handle Empty State (No Fake Accounts)
  if (filteredList.length === 0) {
    document.getElementById('userRankValue').innerText = "--";
    document.getElementById('userRankPoints').innerText = "0 XP";
    podiumContainer.innerHTML = '';

    leaderboardMainCard.innerHTML = `
      <div class="empty-leaderboard-card float-soft">
        <div class="empty-icon-glow">
          <i data-lucide="user-plus"></i>
        </div>
        <h3>No Ranked Learners Yet</h3>
        <p>Be the first learner to join the community leaderboard! Create your account, complete Microsoft certification modules, and claim the #1 podium spot.</p>
        <button class="cta-create-btn float-hover" onclick="switchTab('account'); switchAuthMode('signup');">
          Create Account to Join Leaderboard →
        </button>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  // Sort descending by XP
  filteredList.sort((a, b) => b.xp - a.xp);

  // Update current logged-in user position
  const userRankIndex = filteredList.findIndex(item => item.isCurrentUser);
  if (userRankIndex !== -1) {
    document.getElementById('userRankValue').innerText = `#${userRankIndex + 1}`;
    document.getElementById('userRankPoints').innerText = `${filteredList[userRankIndex].xp} XP`;
  } else {
    document.getElementById('userRankValue').innerText = "--";
    document.getElementById('userRankPoints').innerText = "0 XP";
  }

  // Render Podium
  podiumContainer.innerHTML = '';
  const top3 = filteredList.slice(0, 3);
  const podiumClasses = ['first', 'second', 'third'];
  const badgeClasses = ['rank-1-badge', 'rank-2-badge', 'rank-3-badge'];
  const badgeTitles = ['1ST PLACE', '2ND PLACE', '3RD PLACE'];

  top3.forEach((user, index) => {
    const card = document.createElement('div');
    card.className = `podium-card ${podiumClasses[index]} float-soft`;
    card.innerHTML = `
      <div class="podium-rank-badge ${badgeClasses[index]}">${badgeTitles[index]}</div>
      <div class="podium-avatar" style="background: ${user.avatarBg};">${user.name.charAt(0)}</div>
      <h3>${user.name}</h3>
      <span class="badge-tag">${user.domain.toUpperCase()}</span>
      <div class="xp-text">${user.xp} XP</div>
    `;
    podiumContainer.appendChild(card);
  });

  // Render Table
  leaderboardMainCard.innerHTML = `
    <table class="leaderboard-table">
      <thead>
        <tr>
          <th>Rank</th>
          <th>Learner</th>
          <th>Domain Focus</th>
          <th>Streak</th>
          <th>Completed</th>
          <th style="text-align: right;">Total XP</th>
        </tr>
      </thead>
      <tbody id="leaderboardBody"></tbody>
    </table>
  `;

  const leaderboardBody = document.getElementById('leaderboardBody');
  filteredList.forEach((user, index) => {
    const row = document.createElement('tr');
    if (user.isCurrentUser) row.className = 'current-user-row';

    row.innerHTML = `
      <td><strong>#${index + 1}</strong></td>
      <td>
        <div class="table-user">
          <div class="table-avatar" style="background: ${user.avatarBg};">${user.name.charAt(0)}</div>
          <div><strong>${user.name}</strong> ${user.isCurrentUser ? '<span class="badge-tag">(You)</span>' : ''}</div>
        </div>
      </td>
      <td><span class="badge-tag">${user.domain.toUpperCase()}</span></td>
      <td>🔥 ${user.streak} Days</td>
      <td>${user.certsCompleted} Track${user.certsCompleted !== 1 ? 's' : ''}</td>
      <td style="text-align: right;"><strong>${user.xp} XP</strong></td>
    `;
    leaderboardBody.appendChild(row);
  });

  lucide.createIcons();
}

// Account Progress Radar Engine
function updateAccountTracker() {
  if (currentUser) {
    document.getElementById('userAccountGreeting').innerText = `${currentUser.name}'s Profile`;
    document.getElementById('userAccountSub').innerText = `Primary Domain Focus: ${currentUser.domain.toUpperCase()}`;
  }

  let totalCerts = 0;
  let totalCompleted = completedCerts.size;
  let breakdownHtml = '';

  const domainScores = { cloud: 0, ai: 0, security: 0, devops: 0 };

  Object.keys(pathData).forEach(domain => {
    const domainCerts = pathData[domain];
    totalCerts += domainCerts.length;

    const completedInDomain = domainCerts.filter(c => completedCerts.has(c.id)).length;
    const domainPercentage = Math.round((completedInDomain / domainCerts.length) * 100);

    domainScores[domain] = domainPercentage;

    breakdownHtml += `
      <div class="domain-progress-item">
        <span><strong>${domain.toUpperCase()}</strong> Domain</span>
        <span>${completedInDomain} / ${domainCerts.length} (${domainPercentage}%)</span>
      </div>
    `;
  });

  const overallPercent = totalCerts > 0 ? Math.round((totalCompleted / totalCerts) * 100) : 0;
  document.getElementById('overallProgressBar').style.width = `${overallPercent}%`;
  document.getElementById('progressStatsText').innerText = `${totalCompleted} / ${totalCerts} Completed (${overallPercent}%)`;
  document.getElementById('domainProgressBreakdown').innerHTML = breakdownHtml;

  updateRadarChart(domainScores);
}

function updateRadarChart(scores) {
  const cx = 150, cy = 150, maxR = 110;
  
  const pCloud = { x: cx, y: cy - (maxR * (scores.cloud / 100)) };
  const pAI = { x: cx + (maxR * (scores.ai / 100)), y: cy };
  const pSecurity = { x: cx, y: cy + (maxR * (scores.security / 100)) };
  const pDevOps = { x: cx - (maxR * (scores.devops / 100)), y: cy };

  const pointsString = `${pCloud.x},${pCloud.y} ${pAI.x},${pAI.y} ${pSecurity.x},${pSecurity.y} ${pDevOps.x},${pDevOps.y}`;
  document.getElementById('radarPolygon').setAttribute('points', pointsString);
}

window.onload = () => {
  lucide.createIcons();
  renderPath();
};