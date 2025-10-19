import React, { useState, useEffect } from "react";
import { updateUser } from "../api/user";
import API from "../services/api";


function Profile() {
  const [clientId, setClientId] = useState("");
  const [clients, setClients] = useState([]);
  const [userProfile, setUserProfile] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await API.get("/clients");
        setClients(res.data);
      } catch (err) {
        console.error("Error al cargar clientes:", err);
        setError("No se pudo cargar la lista de clientes");
      }
    };
    fetchClients();

    const fetchUserProfile = async () => {
      try {
        const resUserProfile = await API.get("/user/profile");
        setUserProfile(resUserProfile.data);
        //setClientId(userProfile.client_id);
      } catch (err) {
        console.error("Error al cargar perfil de usuario:", err);
        setError("No se pudo cargar el perfil de usuario");
      }
    };
    fetchUserProfile();

  }, []);

  useEffect(() => {
    if (userProfile?.client_id) {
      setClientId(userProfile.client_id);
    }
  }, [userProfile]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!clientId) {
      setError("Por favor selecciona un cliente.");
      return;
    }

    try {
      const clientHash = clientId
      await updateUser(userProfile.id_hash, clientHash, userProfile.role);
      setSuccess("Usuario actualizado correctamente");
    } catch (err) {
      setError(err.message);
    }
  };


  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-blue-800">Perfil del usuario</h2>

      <div className="bg-white p-6 rounded-xl shadow-md w-96">
        <form onSubmit={handleProfileUpdate} className="space-y-4">
          <p>
            <span className="font-bold">Correo electrónico:</span> <br />
            <span className="w-full border p-1 rounded-lg">{userProfile.email}</span>
          </p>
          <p>
            <span className="font-bold">Rol:</span> <br />
            <span className="w-full border p-1 rounded-lg">{userProfile.role}</span>
          </p>
          <select
            name="clientId"
            className="w-full border p-2 rounded-lg"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            required
          >
            <option value="">Selecciona un cliente</option>
            {clients.map((c) => (
              <option key={c.id_hash} 
                value={c.id_hash}
                className={c.id_hash === userProfile.client_id ? "bg-blue-100 font-bold" : ""}>
                {c.name}
              </option>
            ))}
          </select>

          <p>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {success && <p className="text-green-600 text-sm">{success}</p>}
          </p>
          
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
          >
            Grabar
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;