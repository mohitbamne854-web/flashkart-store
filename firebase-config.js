// FlashKart Firebase Realtime Sync Configuration (100% Live Cloud Mode)
const USE_DEMO_LOCAL_SYNC = false;

const firebaseConfig = {
  apiKey: "AIzaSyCEkR9ojNQo6efHbK1IBcmmq0lZ6QLmbOo",
  authDomain: "flashkart-78b87.firebaseapp.com",
  databaseURL: "https://flashkart-78b87-default-rtdb.firebaseio.com",
  projectId: "flashkart-78b87",
  storageBucket: "flashkart-78b87.firebasestorage.app",
  messagingSenderId: "1067771557394",
  appId: "1:1067771557394:web:9693119c06c7d799870acb",
  measurementId: "G-D3BRZNZJLK"
};

// Unified Cloud/Local Realtime Database Engine for FlashKart
window.FlashKartDB = (function() {
  let dbInstance = null;
  let isFirebaseReady = false;

  if (!USE_DEMO_LOCAL_SYNC && typeof firebase !== 'undefined' && firebaseConfig.apiKey !== "YOUR_FIREBASE_API_KEY") {
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }
      dbInstance = firebase.database();
      isFirebaseReady = true;
      console.log("FlashKart: Connected to Firebase Realtime Database!");
    } catch (e) {
      console.error("Firebase init error, falling back to Local Sync:", e);
    }
  }

  const STORAGE_KEY = "FLASHKART_MASTER_DB_V1";

  function getDefaultData() {
    return {
      settings: {
        appName: "FlashKart",
        tagline: "10 मिनट में ताज़ा किराना और सब्ज़ियाँ",
        logoUrl: "https://cdn-icons-png.flaticon.com/512/3081/3081840.png",
        bannerText: "🎉 मेगा ऑफर: ₹199 से ऊपर के ऑर्डर पर डिलीवरी बिल्कुल मुफ़्त! ताज़ा फल, सब्ज़ियाँ और किराना तुरंत पाएं।",
        freeDeliveryLimit: 199,
        deliveryCharge: 25,
        upiId: "flashkart@upi",
        qrUrl: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=flashkart@upi&pn=FlashKart",
        whatsappTemplate: "🛍️ *{APP_NAME} - आधिकारिक ई-बिल*\n--------------------------\nऑर्डर ID: #{ORDER_ID}\nग्राहक: {CUSTOMER_NAME}\nपता: {ADDRESS}\n--------------------------\n*दुकान-वार विवरण:*\n{STORE_BREAKDOWN}\n--------------------------\nकुल सामान: ₹{SUBTOTAL}\nडिलीवरी चार्ज: ₹{DELIVERY}\n*कुल देय राशि: ₹{TOTAL}*\nपेमेंट मोड: {PAYMENT_MODE}\n--------------------------\nधन्यवाद! {APP_NAME} से ऑर्डर करने के लिए आभार।",
        adminPassword: "MOHIT@001"
      },
      stores: {
        "store_101": {
          id: "store_101",
          name: "शर्मा ताज़ा फल एवं सब्ज़ी भंडार",
          category: "फल और सब्ज़ियाँ",
          address: "मेन मार्केट, दुकान नं. 12, कल्याण",
          phone: "9876543210",
          password: "1234",
          commission: 12,
          riderCode: "RIDER101",
          isOpen: true,
          settledAmount: 0
        },
        "store_102": {
          id: "store_102",
          name: "अग्रवाल सुपर किराना स्टोर",
          category: "राशन और किराना",
          address: "स्टेशन रोड, गली नं. 4, कल्याण",
          phone: "9876543211",
          password: "1234",
          commission: 10,
          riderCode: "RIDER102",
          isOpen: true,
          settledAmount: 0
        }
      },
      products: {
        "prod_1": {
          id: "prod_1",
          storeId: "store_101",
          name: "ताज़ा लाल टमाटर (Desi Tomato)",
          weight: "1 किग्रा",
          mrp: 60,
          price: 42,
          inStock: true,
          image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=300&q=80"
        },
        "prod_2": {
          id: "prod_2",
          storeId: "store_101",
          name: "पहाड़ी आलू (Fresh Potato)",
          weight: "1 किग्रा",
          mrp: 45,
          price: 32,
          inStock: true,
          image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=300&q=80"
        },
        "prod_3": {
          id: "prod_3",
          storeId: "store_102",
          name: "आशीर्वाद शुद्ध चक्की आटा",
          weight: "5 किग्रा",
          mrp: 280,
          price: 235,
          inStock: true,
          image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80"
        },
        "prod_4": {
          id: "prod_4",
          storeId: "store_102",
          name: "अमूल ताज़ा फुल क्रीम दूध",
          weight: "1 लीटर",
          mrp: 68,
          price: 66,
          inStock: true,
          image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=300&q=80"
        }
      },
      orders: {},
      subOrders: {},
      customers: {}
    };
  }

  // Auto-initialize default data in Firebase on first launch if empty
  if (isFirebaseReady) {
    dbInstance.ref("/").once("value").then((snap) => {
      if (!snap.exists() || !snap.val().settings) {
        dbInstance.ref("/").set(getDefaultData());
      }
    });
  }

  function loadLocal() {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const def = getDefaultData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
      return def;
    }
    return JSON.parse(raw);
  }

  function saveLocal(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event("flashkart_db_updated"));
  }

  function getByPath(obj, path) {
    if (!path || path === "/") return obj;
    return path.split("/").filter(Boolean).reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : null), obj);
  }

  function setByPath(obj, path, val) {
    const keys = path.split("/").filter(Boolean);
    let curr = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!curr[keys[i]] || typeof curr[keys[i]] !== "object") curr[keys[i]] = {};
      curr = curr[keys[i]];
    }
    if (val === null) {
      delete curr[keys[keys.length - 1]];
    } else {
      curr[keys[keys.length - 1]] = val;
    }
  }

  return {
    isCloud: () => isFirebaseReady,
    subscribe: function(path, callback) {
      if (isFirebaseReady) {
        const ref = dbInstance.ref(path);
        ref.on("value", (snap) => callback(snap.val()));
        return () => ref.off("value");
      } else {
        const notify = () => {
          const data = loadLocal();
          callback(getByPath(data, path));
        };
        notify();
        window.addEventListener("storage", notify);
        window.addEventListener("flashkart_db_updated", notify);
        return () => {
          window.removeEventListener("storage", notify);
          window.removeEventListener("flashkart_db_updated", notify);
        };
      }
    },
    set: async function(path, value) {
      if (isFirebaseReady) {
        return dbInstance.ref(path).set(value);
      } else {
        const data = loadLocal();
        setByPath(data, path, value);
        saveLocal(data);
        return Promise.resolve();
      }
    },
    update: async function(path, updates) {
      if (isFirebaseReady) {
        return dbInstance.ref(path).update(updates);
      } else {
        const data = loadLocal();
        const target = getByPath(data, path) || {};
        Object.assign(target, updates);
        setByPath(data, path, target);
        saveLocal(data);
        return Promise.resolve();
      }
    },
    remove: async function(path) {
      return this.set(path, null);
    },
    compressImage: function(file, maxWidth = 350, quality = 0.72) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
          const img = new Image();
          img.src = event.target.result;
          img.onload = () => {
            const canvas = document.createElement("canvas");
            let width = img.width;
            let height = img.height;
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", quality));
          };
          img.onerror = reject;
        };
        reader.onerror = reject;
      });
    }
  };
})();
