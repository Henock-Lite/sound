 const PUBLISHED_DATE = new Date("2026-12-08T00:00:00");
    const AVAILABILITY_DAYS = 60;

    const expiredBox = document.getElementById('expired-box');
    const form = document.getElementById('access-form');
    const gateSection = document.getElementById('gate-section');
    const playerSection = document.getElementById('player-section');
    const welcomeUser = document.getElementById('welcome-user');
    const submitBtn = document.getElementById('submit-btn');
    const nameInput = document.getElementById('listener-name');
    const emailInput = document.getElementById('listener-email');
    const nameError = document.getElementById('name-error');
    const emailError = document.getElementById('email-error');
    const mailSubject = document.getElementById('mail-subject');
    const visitorHistory = document.getElementById('visitor-history');

    const now = new Date();
    const diffDays = (now - PUBLISHED_DATE) / (1000 * 60 * 60 * 24);
    if (diffDays > AVAILABILITY_DAYS) {
      form.style.display = 'none';
      expiredBox.style.display = 'block';
    }

    const blockedDomains = ['mailinator.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com', 'yopmail.com'];

    function validateEmail(email) {
      const clean = email.trim().toLowerCase();
      const regex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
      if (!regex.test(clean)) {
        return "Format d'adresse e-mail invalide (ex. : nom@domaine.fr).";
      }
      const domain = clean.split('@')[1];
      if (blockedDomains.includes(domain)) {
        return "Les adresses e-mail temporaires ne sont pas acceptées.";
      }
      return "";
    }

    emailInput.addEventListener('input', () => {
      emailError.textContent = "";
    });

    nameInput.addEventListener('input', () => {
      nameError.textContent = "";
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nameValue = nameInput.value.trim();
      const emailValue = emailInput.value.trim().toLowerCase();

      nameError.textContent = "";
      emailError.textContent = "";

      let hasError = false;

      if (nameValue.length < 2) {
        nameError.textContent = "Veuillez entrer un nom valide.";
        hasError = true;
      }

      const emailValidationMsg = validateEmail(emailValue);
      if (emailValidationMsg) {
        emailError.textContent = emailValidationMsg;
        hasError = true;
      }

      if (hasError) {
        return;
      }

      // Historique local pour signaler sur la notification si la même adresse est déjà revenue
      const storageKey = "audio_seen_emails";
      const seenEmails = JSON.parse(localStorage.getItem(storageKey) || "{}");
      const previousCount = seenEmails[emailValue] || 0;
      const newCount = previousCount + 1;
      seenEmails[emailValue] = newCount;
      localStorage.setItem(storageKey, JSON.stringify(seenEmails));

      mailSubject.value = `Écoute audio (#${newCount}) — ${emailValue}`;
      visitorHistory.value = previousCount > 0
        ? `Même adresse e-mail déjà vue ${previousCount} fois sur ce navigateur (passage n°${newCount}).`
        : `Première ouverture enregistrée sur ce navigateur pour ${emailValue}.`;

      const formData = new FormData(form);
      formData.set("Email", emailValue);
      formData.append("access_key", "63d43dfc-133f-44fe-bcfb-fefe2891aa0e");

      const originalText = submitBtn.textContent;
      submitBtn.textContent = "Vérification...";
      submitBtn.disabled = true;

      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData
        });

        const data = await response.json();

        if (response.ok) {
          welcomeUser.textContent = `Session ouverte pour : ${nameValue} (${emailValue})`;
          gateSection.style.display = 'none';
          playerSection.style.display = 'block';
        } else {
          emailError.textContent = "Erreur lors de la validation : " + data.message;
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        }
      } catch (error) {
        emailError.textContent = "Une erreur réseau est survenue. Veuillez réessayer.";
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    });

    // Gestion du lecteur audio
    const audio = document.getElementById('audio-player');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const seekBar = document.getElementById('seek-bar');
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');
    const volumeBar = document.getElementById('volume-bar');

    function formatTime(seconds) {
      if (isNaN(seconds)) return "00:00";
      const min = Math.floor(seconds / 60);
      const sec = Math.floor(seconds % 60);
      return `${min < 10 ? '0' : ''}${min}:${sec < 10 ? '0' : ''}${sec}`;
    }

    audio.addEventListener('loadedmetadata', () => {
      seekBar.max = audio.duration;
      durationEl.textContent = formatTime(audio.duration);
    });

    playPauseBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play();
        playPauseBtn.textContent = '⏸';
      } else {
        audio.pause();
        playPauseBtn.textContent = '▶';
      }
    });

    audio.addEventListener('timeupdate', () => {
      seekBar.value = audio.currentTime;
      currentTimeEl.textContent = formatTime(audio.currentTime);
    });

    seekBar.addEventListener('input', () => {
      audio.currentTime = seekBar.value;
    });

    volumeBar.addEventListener('input', () => {
      audio.volume = volumeBar.value;
    });

    audio.addEventListener('ended', () => {
      playPauseBtn.textContent = '▶';
      seekBar.value = 0;
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S' || e.key === 'u' || e.key === 'U')) {
        e.preventDefault();
      }
    });