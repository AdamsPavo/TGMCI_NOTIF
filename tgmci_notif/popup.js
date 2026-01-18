// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBrKSm1nDpN6D1zstFdvBrfU7QCaVa25s4",
  authDomain: "tgmci-license-notif.firebaseapp.com",
  projectId: "tgmci-license-notif",
  storageBucket: "tgmci-license-notif.firebasestorage.app",
  messagingSenderId: "13334103711",
  appId: "1:13334103711:web:22356d9adcb5d2374284aa"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Firestore reference
const db = firebase.firestore();

/**
 * Calculate days until expiration
 */
function daysUntilExpiration(expirationDate) {
  const today = new Date();
  const expDate = new Date(expirationDate);
  today.setHours(0, 0, 0, 0);
  expDate.setHours(0, 0, 0, 0);

  const diffTime = expDate - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

document.getElementById("saveBtn").addEventListener("click", () => {
  const caseNumber = document.getElementById("caseNumber").value.trim();
  const doctorName = document.getElementById("doctorName").value.trim();
  const licenseExpiration = document.getElementById("licenseExpiration").value;

  // Basic validation
  if (!caseNumber || !doctorName || !licenseExpiration) {
    alert("Please fill in all fields.");
    return;
  }

  // Save to Firestore
  db.collection("cases").add({
    caseNumber: caseNumber,
    doctorName: doctorName,
    licenseExpiration: licenseExpiration,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  })
  .then(() => {
    alert("Case saved successfully!");

    // Clear form
    document.getElementById("caseNumber").value = "";
    document.getElementById("doctorName").value = "";
    document.getElementById("licenseExpiration").value = "";
  })
  .catch((error) => {
    console.error("Error saving case: ", error);
    alert("Failed to save data.");
  });
});
