import logoMetis from "../../assets/images/metis_logo_250.png";

export default function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Link to="/">
        <img
          src={logoMetis}
          alt="Metis Home"
          className="mx-auto h-14 mb-5 cursor-pointer hover:opacity-90 transition"
        />
      </Link>
      
      <h1 className="text-3xl text-red-600 font-bold">
        You are not authorized to access this page.

      </h1>
    </div>
  );
}
