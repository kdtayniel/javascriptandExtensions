const CSP_RULE_ID = 1;
const codeField = document.querySelector("#code");
const autoRunField = document.querySelector("#autoRun");
const removeCspField = document.querySelector("#removeCsp");
const status = document.querySelector("#status");

async function saveSettings() {
  await chrome.storage.local.set({
    savedCode: codeField.value,
    autoRun: autoRunField.checked,
    removeCsp: removeCspField.checked
  });
}

async function updateCspRule(enabled) {
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = existing.some((rule) => rule.id === CSP_RULE_ID) ? [CSP_RULE_ID] : [];
  const addRules = enabled ? [{
    id: CSP_RULE_ID,
    priority: 1,
    action: {
      type: "modifyHeaders",
      responseHeaders: [{ header: "content-security-policy", operation: "remove" }]
    },
    condition: {
      urlFilter: "|http",
      resourceTypes: ["main_frame"]
    }
  }] : [];

  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
}

function showStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

async function runCurrent() {
  const code = codeField.value;
  if (!code.trim()) {
    showStatus("먼저 실행할 코드를 입력해 주세요.", true);
    return;
  }

  await saveSettings();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !/^https?:/.test(tab.url || "")) {
    showStatus("이 페이지에서는 코드를 실행할 수 없습니다.", true);
    return;
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id, frameIds: [0] },
      world: "MAIN",
      func: (source) => (0, eval)(source),
      args: [code]
    });
    showStatus("현재 페이지에서 실행했습니다.");
  } catch (error) {
    showStatus(`실행 실패: ${error.message}`, true);
  }
}

chrome.storage.local.get({ savedCode: "", autoRun: false, removeCsp: false }).then(async (settings) => {
  codeField.value = settings.savedCode;
  autoRunField.checked = settings.autoRun;
  removeCspField.checked = settings.removeCsp;

  // Reconcile persisted UI state with the persistent dynamic network rule.
  try {
    await updateCspRule(settings.removeCsp);
  } catch (error) {
    showStatus(`CSP 설정을 불러오지 못했습니다: ${error.message}`, true);
  }
});

document.querySelector("#save").addEventListener("click", async () => {
  await saveSettings();
  showStatus("코드를 저장했습니다.");
});
document.querySelector("#run").addEventListener("click", runCurrent);
autoRunField.addEventListener("change", async () => {
  await saveSettings();
  showStatus(autoRunField.checked ? "자동 실행을 켰습니다." : "자동 실행을 껐습니다.");
});
removeCspField.addEventListener("change", async () => {
  try {
    await updateCspRule(removeCspField.checked);
    await saveSettings();
    showStatus(removeCspField.checked
      ? "모든 HTTP/HTTPS 사이트에 적용했습니다. 열린 페이지를 새로고침하세요."
      : "CSP 제거를 껐습니다. 열린 페이지를 새로고침하세요.");
  } catch (error) {
    removeCspField.checked = !removeCspField.checked;
    showStatus(`CSP 설정 변경 실패: ${error.message}`, true);
  }
});
