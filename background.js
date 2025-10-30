// background.js

const SHARE_PLATFORMS = {
  twitter: {
    name: "X (Twitter)",
    url: "https://twitter.com/intent/tweet?text={text}&url={url}",
  },
  facebook: {
    name: "Facebook",
    url: "https://www.facebook.com/sharer/sharer.php?u={url}&quote={text}",
  },
  linkedin: {
    name: "LinkedIn",
    url: "https://www.linkedin.com/sharing/share-offsite/?url={url}&summary={text}",
  },
  reddit: {
    name: "Reddit",
    url: "https://www.reddit.com/submit?url={url}&title={text}",
  },
  whatsapp: {
    name: "WhatsApp",
    url: "https://api.whatsapp.com/send?text={text}%20{url}",
  },
  substack: {
    name: "Substack",
    url: "https://substack.com/share?url={url}&text={text}",
  },
};

chrome.runtime.onInstalled.addListener(() => {
  // Menu for sharing selected text
  const selectionMenuId = "sharehub-selection";
  chrome.contextMenus.create({
    id: selectionMenuId,
    title: "Share selection via ShareHub",
    contexts: ["selection"],
  });

  for (const [id, platform] of Object.entries(SHARE_PLATFORMS)) {
    chrome.contextMenus.create({
      id: `sharehub-selection-${id}`,
      parentId: selectionMenuId,
      title: platform.name,
      contexts: ["selection"],
    });
  }

  // Menu for sharing the whole page
  const pageMenuId = "sharehub-page";
  chrome.contextMenus.create({
    id: pageMenuId,
    title: "Share page via ShareHub",
    contexts: ["page"],
  });

  for (const [id, platform] of Object.entries(SHARE_PLATFORMS)) {
    chrome.contextMenus.create({
      id: `sharehub-page-${id}`,
      parentId: pageMenuId,
      title: platform.name,
      contexts: ["page"],
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'share') {
        const { platform: platformId, text, url, title } = request;
        const platform = SHARE_PLATFORMS[platformId];

        if (platform) {
            const shareUrl = platform.url
              .replace("{text}", encodeURIComponent(text))
              .replace("{url}", encodeURIComponent(url))
              .replace("{title}", encodeURIComponent(title));

            chrome.tabs.create({ url: shareUrl });
        }
    } else if (request.action === 'getPlatforms') {
        sendResponse({ platforms: SHARE_PLATFORMS });
    }
    return true; // Indicates that the response is sent asynchronously
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  let platformId;
  let textToShare;

  if (info.menuItemId.startsWith("sharehub-selection-")) {
    platformId = info.menuItemId.replace("sharehub-selection-", "");
    textToShare = info.selectionText;
  } else if (info.menuItemId.startsWith("sharehub-page-")) {
    platformId = info.menuItemId.replace("sharehub-page-", "");
    textToShare = tab.title;
  }

  const platform = SHARE_PLATFORMS[platformId];

  if (platform) {
    const pageUrl = tab.url;
    const pageTitle = tab.title;

    const shareUrl = platform.url
      .replace("{text}", encodeURIComponent(textToShare))
      .replace("{url}", encodeURIComponent(pageUrl))
      .replace("{title}", encodeURIComponent(pageTitle));

    chrome.tabs.create({ url: shareUrl });
  }
});
