"use client"

// 通知設定: this device's push-notification state. Support, permission and the iPhone 主畫面 check use the
// browser's real APIs; the 推播訂閱 itself is mocked (kept in localStorage) until the push service and its VAPID key
// are in — swap `subscribe` / `unsubscribe` / `isSubscribed` for `registration.pushManager` calls then.

/** 不支援 / 需加入主畫面 / 已封鎖 / 未開啟 / 已開啟. */
export type PushStatus = "unsupported" | "needs-home-screen" | "blocked" | "off" | "on"

/** 輔助文字 for each status. */
export const PUSH_HINT: Record<PushStatus, string> = {
  unsupported: "目前的瀏覽器不支援推播通知，請改用 Chrome 或 Safari 開啟",
  "needs-home-screen": "請將網站加入主畫面，並從主畫面開啟後再開啟通知",
  blocked: "您已封鎖此網站的通知，請至瀏覽器或裝置設定開啟",
  off: "開啟後，此裝置將收到課程、交易與權益相關的通知",
  on: "此裝置將收到課程、交易與權益相關的通知；若未收到，請確認裝置的通知設定",
}

const SUBSCRIBED_KEY = "fitbutler:push-subscribed"

/** iPhone／iPad (iPadOS reports itself as a Mac with touch). A device check, not a browser-name check. */
const isIOS = () => {
  const ua = navigator.userAgent
  if (/iPad|iPhone|iPod/.test(ua)) return true
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1 && !/Android/i.test(ua)
}

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

/** What the browser itself reports: Service Worker, PushManager and Notification, over HTTPS (or localhost). */
const isSupported = () =>
  window.isSecureContext && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window

// ——— Mock 推播訂閱 ———

function isSubscribed() {
  try {
    return localStorage.getItem(SUBSCRIBED_KEY) === "1"
  } catch {
    return false
  }
}

async function subscribe() {
  await new Promise((r) => setTimeout(r, 600))
  localStorage.setItem(SUBSCRIBED_KEY, "1")
}

async function unsubscribe() {
  await new Promise((r) => setTimeout(r, 400))
  localStorage.removeItem(SUBSCRIBED_KEY)
}

// ——— Status and actions ———

/** Re-read on entering 設定 and whenever the page comes back from the background. */
export async function readPushStatus(): Promise<PushStatus> {
  if (isIOS() && !isStandalone()) return "needs-home-screen"
  if (!isSupported()) return "unsupported"
  if (Notification.permission === "denied") return "blocked"
  // A lapsed subscription (site data cleared, or reported dead by the push service) reads as 未開啟.
  return Notification.permission === "granted" && isSubscribed() ? "on" : "off"
}

/**
 * 開啟: asks for permission if it hasn't been given (from the member's tap), then subscribes this device.
 * Returns the new status, and whether subscribing failed (→ 通知設定失敗).
 */
export async function turnPushOn(): Promise<{ status: PushStatus; failed: boolean }> {
  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission()
  if (permission === "denied") return { status: "blocked", failed: false }
  if (permission !== "granted") return { status: "off", failed: false } // closed without choosing
  try {
    await subscribe()
    return { status: "on", failed: false }
  } catch {
    return { status: "off", failed: true }
  }
}

/** 關閉: drops this device's subscription; the permission stays, so turning it back on doesn't ask again. */
export async function turnPushOff(): Promise<{ status: PushStatus; failed: boolean }> {
  try {
    await unsubscribe()
    return { status: "off", failed: false }
  } catch {
    return { status: "on", failed: true }
  }
}

/**
 * 登出 drops this device's subscription (the next member to sign in here turns it on themselves); 登入 renews it
 * without asking when the permission is already granted.
 */
export function syncPushWithLogin(loggedIn: boolean) {
  if (typeof window === "undefined" || !isSupported()) return
  if (!loggedIn) unsubscribe().catch(() => {})
  else if (Notification.permission === "granted" && !(isIOS() && !isStandalone())) subscribe().catch(() => {})
}
