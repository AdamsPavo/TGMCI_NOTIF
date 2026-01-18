// ===== background.js =====

// Load Firebase in service worker
importScripts("firebase-app-compat.js", "firebase-firestore-compat.js");

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBrKSm1nDpN6D1zstFdvBrfU7QCaVa25s4",
  authDomain: "tgmci-license-notif.firebaseapp.com",
  projectId: "tgmci-license-notif",
  storageBucket: "tgmci-license-notif.firebasestorage.app",
  messagingSenderId: "13334103711",
  appId: "1:13334103711:web:22356d9adcb5d2374284aa"
};


if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();

// Function to check licenses
async function checkExpiringLicenses() {
  try {
    const snapshot = await db.collection("cases").get();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    snapshot.forEach(doc => {
      const data = doc.data();
      if (!data.licenseExpiration || !data.doctorName || !data.caseNumber) return;

      const expDate = new Date(data.licenseExpiration);
      expDate.setHours(0, 0, 0, 0);

      const diffTime = expDate - today;
      const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      const baseMessage = `Case #${data.caseNumber} - Doctor ${data.doctorName}`;

      if (daysLeft <= 7 && daysLeft >= 0) {
        chrome.notifications.create({
          type: "basic",
          iconUrl: chrome.runtime.getURL("icon.png"),
          title: "License Expiration Warning",
          message: `${baseMessage}'s license will expire in ${daysLeft} day(s).`,
          priority: 2
        });
      } else if (daysLeft < 0) {
        chrome.notifications.create({
          type: "basic",
          iconUrl: chrome.runtime.getURL("icon.png"),
          title: "License Expired",
          message: `${baseMessage}'s license is already expired!`,
          priority: 2
        });
      }
    });
  } catch (error) {
    console.error("Error checking licenses:", error);
  }
}

// Run daily
chrome.alarms.create("checkLicenses", { periodInMinutes: 60 * 24 });

// Alarm listener
chrome.alarms.onAlarm.addListener(alarm => {
  if (alarm.name === "checkLicenses") {
    checkExpiringLicenses();
  }
});

// Optional: run immediately on install/update
chrome.runtime.onInstalled.addListener(() => {
  checkExpiringLicenses();
});
