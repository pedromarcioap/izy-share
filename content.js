
// content.js
// This script will handle the on-selection sharing modal.

// Inject the stylesheet
const link = document.createElement('link');
link.rel = 'stylesheet';
link.type = 'text/css';
link.href = chrome.runtime.getURL('modal.css');
document.head.appendChild(link);

document.addEventListener('mouseup', () => {
  const selection = window.getSelection();
  const selectedText = selection.toString().trim();

  // Find and remove any existing modal
  const existingModal = document.getElementById('sharehub-modal');
  if (existingModal) {
    existingModal.remove();
  }

  if (selectedText.length > 0) {
    // Create and display the modal
    const modal = document.createElement('div');
    modal.id = 'sharehub-modal';

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    modal.style.position = 'absolute';
    modal.style.top = `${window.scrollY + rect.top - 40}px`;
    modal.style.left = `${window.scrollX + rect.left}px`;
    modal.style.zIndex = 10000;

    // Request platforms and create buttons
    chrome.runtime.sendMessage({ action: 'getPlatforms' }, (response) => {
        const SHARE_PLATFORMS = response.platforms;

        for (const [id, platform] of Object.entries(SHARE_PLATFORMS)) {
            const button = document.createElement('button');
            button.textContent = platform.name;
            button.dataset.platform = id;
            modal.appendChild(button);
        }
    });

    document.body.appendChild(modal);

    modal.addEventListener('click', (event) => {
        const target = event.target;
        if(target.tagName === 'BUTTON'){
            const platform = target.dataset.platform;
            chrome.runtime.sendMessage({
                action: 'share',
                platform: platform,
                text: selectedText,
                url: window.location.href,
                title: document.title
            });
            modal.remove();
        }
    });
  }
});

// Remove modal on mousedown
document.addEventListener('mousedown', (event) => {
    const modal = document.getElementById('sharehub-modal');
    if (modal && !modal.contains(event.target)) {
        modal.remove();
    }
});
