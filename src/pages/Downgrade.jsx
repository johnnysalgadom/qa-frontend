import React, { useEffect } from "react";
import { loadPayPalScript } from "../utils/paypal";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Upgrade() {
  const { user, token, refreshUser } = useAuth();
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    loadPayPalScript().then(() => {
      window.paypal.Buttons({
        createOrder: function () {
          return fetch("https://api-m.sandbox.paypal.com/v2/checkout/orders", {
            method: "post",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${process.env.REACT_APP_PAYPAL_ACCESS_TOKEN}`,
            },
            body: JSON.stringify({
              intent: "CAPTURE",
              purchase_units: [{
                amount: { currency_code: "USD", value: "9.99" }
              }]
            }),
          })
            .then((res) => res.json())
            .then((data) => data.id);
        },

        onApprove: function (data) {
          return fetch(
            `https://api-m.sandbox.paypal.com/v2/checkout/orders/${data.orderID}/capture`,
            {
              method: "post",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${process.env.REACT_APP_PAYPAL_ACCESS_TOKEN}`,
              },
            }
          )
            .then((res) => res.json())
            .then(async () => {

              // ⭐ Actualizar plan del usuario en tu backend
              await API.post("/users/upgrade-plan", {}, { headers });

              alert("Pago realizado con éxito. ¡Bienvenido al plan PLUS!");
              refreshUser();
            });
        },

        onError(err) {
          console.error("PayPal Error:", err);
          alert("Hubo un error con PayPal.");
        }
      }).render("#paypal-container");
    });
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-xl font-bold mb-4">Upgrade to PLUS</h1>
      <p className="mb-4 text-gray-700">
        Accede a validaciones ilimitadas, IA mejorada, y capacidades premium.
      </p>

      <div id="paypal-container"></div>
    </div>
  );
}
