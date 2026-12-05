const API_BASE = '/api';


// ===== 1. ADMIN LOGIN LOGIC =====
const loginForm = document.getElementById('adminLoginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('adminUser').value.trim();
    const password = document.getElementById('adminPass').value.trim();
    const errorBox = document.getElementById('loginError');

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('js_admin_token', data.token);
        window.location.href = 'dashboard.html';
      } else {
        errorBox.innerText = data.message || 'Invalid credentials';
      }
    } catch (err) {
      // Fallback demo login if backend isn't running yet
      if (username === 'admin' && password === 'admin123') {
        localStorage.setItem('js_admin_token', 'demo-token');
        window.location.href = 'dashboard.html';
      } else {
        errorBox.innerText = 'Backend offline. For demo preview use: admin / admin123';
      }
    }
  });
}

// ===== 2. DASHBOARD AUTH GUARD & LOGOUT =====
if (window.location.pathname.includes('dashboard.html')) {
  const token = localStorage.getItem('js_admin_token');
  if (!token) {
    window.location.href = 'login.html';
  }

  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('js_admin_token');
    window.location.href = 'login.html';
  });

  // Load initial dashboard data
  loadAdminNotices();
  loadAdmissions();
}

// ===== 3. MANAGE NOTICES =====
const noticeForm = document.getElementById('noticeForm');
if (noticeForm) {
  noticeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('noticeTitle').value.trim();
    const fileUrl = document.getElementById('noticeFileUrl').value.trim();
    const msg = document.getElementById('noticeMsg');

    try {
      const res = await fetch(`${API_BASE}/notices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, fileUrl })
      });
      if (res.ok) {
        msg.style.color = 'green';
        msg.innerText = '✅ Notice published to website!';
        noticeForm.reset();
        loadAdminNotices();
      }
    } catch (err) {
      msg.style.color = '#d97706';
      msg.innerText = '⚠️ Start Node.js backend server to save notices permanently.';
    }
  });
}

async function loadAdminNotices() {
  const list = document.getElementById('adminNoticeList');
  if (!list) return;
  try {
    const res = await fetch(`${API_BASE}/notices`);
    const notices = await res.json();
    if (notices.length === 0) {
      list.innerHTML = '<li>No notices published yet.</li>';
      return;
    }
    list.innerHTML = notices.map(n => `
      <li>
        <div>
          <strong>${n.title}</strong> 
          <span class="notice-date">(${new Date(n.date).toLocaleDateString()})</span>
        </div>
        <button onclick="deleteNotice('${n._id}')" style="background:#dc2626; color:white; border:none; padding:4px 10px; border-radius:4px; cursor:pointer;">Delete</button>
      </li>
    `).join('');
  } catch (err) {
    list.innerHTML = '<li style="color:#64748b;">Connect backend server to view & manage live notices.</li>';
  }
}

async function deleteNotice(id) {
  if (!confirm('Delete this notice?')) return;
  await fetch(`${API_BASE}/notices/${id}`, { method: 'DELETE' });
  loadAdminNotices();
}

// ===== 4. MANAGE ADMISSIONS =====
async function loadAdmissions() {
  const tbody = document.getElementById('admissionTableBody');
  if (!tbody) return;
  try {
    const res = await fetch(`${API_BASE}/admissions`);
    const apps = await res.json();
    if (apps.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7">No applications received yet.</td></tr>';
      return;
    }
    tbody.innerHTML = apps.map(a => `
      <tr>
        <td><strong>${a.registrationId}</strong></td>
        <td>${a.studentName}</td>
        <td>${a.grade}</td>
        <td>${a.parentName}</td>
        <td>${a.phone}</td>
        <td><strong>${a.status}</strong></td>
        <td>
          <select onchange="updateStatus('${a._id}', this.value)" style="padding:4px; border-radius:4px;">
            <option value="Submitted" ${a.status === 'Submitted' ? 'selected' : ''}>Submitted</option>
            <option value="Under Review" ${a.status === 'Under Review' ? 'selected' : ''}>Under Review</option>
            <option value="Interaction Scheduled" ${a.status === 'Interaction Scheduled' ? 'selected' : ''}>Interaction Scheduled</option>
            <option value="Selected" ${a.status === 'Selected' ? 'selected' : ''}>Selected</option>
          </select>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="7" style="color:#64748b;">Connect backend server to view submitted applications.</td></tr>';
  }
}

async function updateStatus(id, status) {
  await fetch(`${API_BASE}/admissions/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  loadAdmissions();
}
