const API_BASE = '/api';

// 1. Submit Admission Form with Pop-up Token
const admissionForm = document.getElementById('admissionForm');
const responseBox = document.getElementById('admissionResponse');

if (admissionForm) {
  admissionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    responseBox.style.color = '#0f2c59';
    responseBox.innerText = 'Submitting application...';

    const payload = {
      studentName: document.getElementById('studentName').value.trim(),
      dob: document.getElementById('dob').value,
      grade: document.getElementById('grade').value,
      parentName: document.getElementById('parentName').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      email: document.getElementById('email').value.trim(),
      prevSchool: document.getElementById('prevSchool').value.trim()
    };

    try {
      const res = await fetch(`${API_BASE}/admissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && data.registrationId) {
        // 1. Show Pop-up Alert with Token ID
        alert(`🎉 Application Submitted Successfully!\n\nYour Registration Token ID is: ${data.registrationId}\n\nPlease save this ID to track your admission status.`);

        // 2. Also display on screen & auto-fill in Track box
        responseBox.style.color = 'green';
        responseBox.innerHTML = `✅ Application Submitted! Your Registration Token ID is: <span style="background:#fef3c7; padding:4px 10px; border-radius:4px; border:1px solid #d97706;">${data.registrationId}</span>`;
        
        const trackInput = document.getElementById('trackIdInput');
        if (trackInput) trackInput.value = data.registrationId;

        admissionForm.reset();
      } else {
        alert(`❌ Submission Failed: ${data.message || 'Please try again.'}`);
        responseBox.style.color = 'red';
        responseBox.innerText = `❌ Error: ${data.message || 'Submission failed'}`;
      }
    } catch (err) {
      alert('⚠️ Server Error: Make sure you opened the website via http://localhost:5000');
      responseBox.style.color = '#d97706';
      responseBox.innerText = '⚠️ Server connection failed. Open http://localhost:5000/admissions.html';
    }
  });
}

// 2. Track Application Status
const trackBtn = document.getElementById('trackBtn');
const trackResult = document.getElementById('trackResult');

if (trackBtn) {
  trackBtn.addEventListener('click', async () => {
    const regId = document.getElementById('trackIdInput').value.trim();
    if (!regId) {
      alert('Please enter your Registration Token ID first.');
      return;
    }

    trackResult.innerText = 'Checking status...';

    try {
      const res = await fetch(`${API_BASE}/admissions/track/${regId}`);
      const data = await res.json();

      if (res.ok) {
        trackResult.innerHTML = `
          <div style="background:#f1f5f9; padding:12px; border-radius:6px; margin-top:8px; border-left: 4px solid #0f2c59;">
            <strong>Token ID:</strong> ${data.registrationId}<br>
            <strong>Student:</strong> ${data.studentName}<br>
            <strong>Grade:</strong> ${data.grade}<br>
            <strong>Current Status:</strong> <span style="color:#d97706; font-weight:bold;">${data.status}</span>
          </div>
        `;
      } else {
        trackResult.innerHTML = `<span style="color:red;">❌ ${data.message || 'Application not found.'}</span>`;
      }
    } catch (err) {
      trackResult.innerHTML = '<span style="color:#d97706;">⚠️ Unable to connect to server.</span>';
    }
  });
}
