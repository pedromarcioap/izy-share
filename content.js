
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

    // Add content to the modal
    modal.innerHTML = `
        <button data-platform="twitter">X</button>
        <button data-platform="facebook">FB</button>
        <button data-platform="linkedin">LI</button>
        <button data-platform="reddit">Reddit</button>
        <button data-platform="whatsapp">WhatsApp</button>
    `;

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
