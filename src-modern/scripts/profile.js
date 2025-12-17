// profile.js
const STORAGE_KEY = 'userProfile';

function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { name: 'Akshay', email: '', avatar: '/assets/images/avatar-placeholder.svg' };
  } catch (e) {
    return { name: 'Akshay', email: '', avatar: '/assets/images/avatar-placeholder.svg' };
  }
}

function saveProfile(profile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

function updateDisplay(profile) {
  const nameEl = document.getElementById('userDisplayName');
  if (nameEl) nameEl.textContent = profile.name || 'Akshay';
  const sidebarNameEl = document.getElementById('sidebarUserName');
  if (sidebarNameEl) sidebarNameEl.textContent = profile.name || 'Akshay';
  const avatarEl = document.querySelector('.admin-header img.rounded-circle');
  if (avatarEl && profile.avatar) avatarEl.src = profile.avatar;
  const sidebarAvatarEl = document.querySelector('.sidebar-avatar');
  if (sidebarAvatarEl && profile.avatar) sidebarAvatarEl.src = profile.avatar;
}

function initProfileModule() {
  const profileModalEl = document.getElementById('profileModal');
  if (!profileModalEl) return;

  const profileForm = document.getElementById('profileForm');
  const nameInput = document.getElementById('profileName');
  const emailInput = document.getElementById('profileEmail');
  const avatarInput = document.getElementById('profileAvatar');

  let bsModal = null;
  if (typeof bootstrap !== 'undefined') {
    try { bsModal = new bootstrap.Modal(profileModalEl); } catch (e) { bsModal = null; }
  }

  function openForEdit() {
    const p = loadProfile();
    if (nameInput) nameInput.value = p.name || '';
    if (emailInput) emailInput.value = p.email || '';
    if (avatarInput) avatarInput.value = p.avatar || '';
    console.debug('[profile] openForEdit called; bsModal=', !!bsModal);
    if (bsModal) {
      bsModal.show();
    } else {
      // Robust fallback: ensure modal is visible and add backdrop/body class
      profileModalEl.style.display = 'block';
      profileModalEl.classList.add('show');
      document.body.classList.add('modal-open');
      // add backdrop if missing
      if (!document.querySelector('.modal-backdrop')) {
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop fade show';
        document.body.appendChild(backdrop);
      }
    }
  }

  // small visual debug toast so user can see the handler fired
  function showDebugToast(message, timeout = 2000) {
    try {
      const id = 'profile-debug-toast';
      // remove existing
      const existing = document.getElementById(id);
      if (existing) existing.remove();
      const el = document.createElement('div');
      el.id = id;
      el.style.position = 'fixed';
      el.style.top = '1rem';
      el.style.right = '1rem';
      el.style.zIndex = 2000;
      el.style.background = 'rgba(0,0,0,0.8)';
      el.style.color = 'white';
      el.style.padding = '0.5rem 0.75rem';
      el.style.borderRadius = '0.25rem';
      el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
      el.textContent = message;
      document.body.appendChild(el);
      setTimeout(() => { el.remove(); }, timeout);
    } catch (e) {
      console.debug('[profile] showDebugToast error', e);
    }
  }

  // Preferred selector: elements with data-action="open-profile"
  const triggers = Array.from(document.querySelectorAll('[data-action="open-profile"]'));
  if (triggers.length === 0) {
    // Fallback: any dropdown-item with exact text "Profile"
    Array.from(document.querySelectorAll('.dropdown-item')).forEach(el => {
      if (el.dataset.action) return;
      if (el.textContent && el.textContent.trim() === 'Profile') triggers.push(el);
    });
  }

  console.debug('[profile] triggers found=', triggers.length);
  triggers.forEach(el => el.addEventListener('click', (ev) => { ev.preventDefault(); console.debug('[profile] trigger clicked'); showDebugToast('Profile clicked'); openForEdit(); }));

  if (profileForm) {
    profileForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const profile = {
        name: nameInput ? nameInput.value.trim() : '',
        email: emailInput ? emailInput.value.trim() : '',
        avatar: avatarInput ? avatarInput.value.trim() : '/assets/images/avatar-placeholder.svg'
      };
      saveProfile(profile);
      updateDisplay(profile);
      if (bsModal) {
        bsModal.hide();
      } else {
        profileModalEl.classList.remove('show');
        profileModalEl.style.display = '';
        document.body.classList.remove('modal-open');
        const backdrop = document.querySelector('.modal-backdrop');
        if (backdrop) backdrop.remove();
      }
    });
  }

  // initial display
  updateDisplay(loadProfile());

  // Listen for storage changes to update display across tabs/pages
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      updateDisplay(loadProfile());
    }
  });
}

// Ensure initialization runs even if DOMContentLoaded already fired
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProfileModule);
} else {
  initProfileModule();
}
