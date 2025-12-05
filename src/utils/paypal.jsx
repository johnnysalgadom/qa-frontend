export function loadPayPalScript() {
  return new Promise((resolve) => {
    if (window.paypal) return resolve();

    const script = document.createElement("script");
    script.src = `https://www.paypal.com/sdk/js?client-id=${process.env.REACT_APP_PAYPAL_CLIENT_ID}&currency=USD`;
    script.addEventListener("load", resolve);
    document.body.appendChild(script);
  });
}
