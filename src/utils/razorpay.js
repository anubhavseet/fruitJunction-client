let razorpayPromise = null;

/**
 * Lazily loads the Razorpay Checkout SDK only when a user initiates online payment,
 * keeping initial mobile page loads fast and offline-safe.
 */
export function loadRazorpayScript() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }
  if (razorpayPromise) {
    return razorpayPromise;
  }
  razorpayPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });
  return razorpayPromise;
}
