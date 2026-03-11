chrome.commands?.onCommand?.addListener((command) => {
  if (command === "trigger-autofill") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { type: "TRIGGER_AUTOFILL" });
      }
    });
  }
});

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    chrome.storage.local.set({
      autofillConfig: {
        enabled: true,
        showFloatingButton: true,
        autoDetect: true,
      },
    });
  }
});
