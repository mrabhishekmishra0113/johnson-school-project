// Mobile Navigation Toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
}

// Fetch Live Notices from Backend API (Will activate once backend runs)
async function loadNotices() {
  const noticeList = document.getElementById('homeNoticeList');
  if (!noticeList) return;

  try {
        const res = await fetch('/api/notices');

    if (!res.ok) return; // Fallback to static notices if backend not started yet
    const notices = await res.json();

    if (notices.length > 0) {
      noticeList.innerHTML = notices.map(n => `
        <li>
          <div>
            <strong>${n.title}</strong><br>
            <span class="notice-date">${new Date(n.date).toLocaleDateString()}</span>
          </div>
          <a href="${n.fileUrl || '#'}" target="_blank" style="color: var(--primary); font-weight: bold;">View ↓</a>
        </li>
      `).join('');
    }
  } catch (err) {
    console.log('Running in static mode until backend connects.');
  }
}

document.addEventListener('DOMContentLoaded', loadNotices);
