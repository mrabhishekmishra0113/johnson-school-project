document.addEventListener('DOMContentLoaded', () => {
  const API_BASE = '/api';


  // 1. Submit Admission Form & Show Token Pop-up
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
          alert(`🎉 Application Submitted Successfully!\n\nYour Token ID is: ${data.registrationId}\n\nPlease save this ID to track your admission status.`);
          
          responseBox.style.color = 'green';
          responseBox.innerHTML = `✅ Application Submitted! Token ID: <strong style="background:#fef3c7; padding:3px 8px; border-radius:4px;">${data.registrationId}</strong>`;
          
          const trackInput = document.getElementById('trackIdInput');
          if (trackInput) trackInput.value = data.registrationId;
          
          admissionForm.reset();
        } else {
          alert(`❌ Error: ${data.message || 'Submission failed'}`);
          responseBox.style.color = 'red';
          responseBox.innerText = `❌ Error: ${data.message || 'Submission failed'}`;
        }
      } catch (err) {
        alert('⚠️ Server se connect nahi ho paaya! Check karein ki terminal mein npm start chal raha hai.');
        responseBox.style.color = '#d97706';
        responseBox.innerText = '⚠️ Server connection failed.';
      }
    });
  }

  // 2. Live Status Track
  const trackBtn = document.getElementById('trackBtn');
  const trackResult = document.getElementById('trackResult');

  if (trackBtn) {
    trackBtn.addEventListener('click', async () => {
      const regId = document.getElementById('trackIdInput').value.trim();
      if (!regId) {
        alert('Pehle Token ID daalein!');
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
              <strong>Class:</strong> ${data.grade}<br>
              <strong>Status:</strong> <span style="color:#d97706; font-weight:bold;">${data.status}</span>
            </div>
          `;
        } else {
          trackResult.innerHTML = '<span style="color:red;">❌ Token ID nahi mili.</span>';
        }
      } catch (err) {
        alert('⚠️ Server offline hai!');
      }
    });
  }
});
