import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchCar, deleteCar, imgUrl } from "../services/api";
import { useAuth } from "../contexts/AuthContext";

export default function CarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, canManageCar } = useAuth();

  const [car, setCar] = useState(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return;

    const controller = new AbortController();
    setError("");

    fetchCar(id, controller.signal)
      .then(setCar)
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(
          err.status === 404
            ? "Az autó nem található."
            : "Nem sikerült betölteni az autót."
        );
      });

    return () => controller.abort();
  }, [id, isLoggedIn]);

  const handleDelete = async () => {
    if (!window.confirm("Biztosan törlöd ezt az autót?")) return;

    setDeleting(true);
    try {
      await deleteCar(car.id);
      navigate("/");
    } catch (err) {
      alert(err.message);
      setDeleting(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <p style={{ padding: "1rem" }}>
        Az autó részleteinek megtekintéséhez <Link to="/login">jelentkezz be</Link>.
      </p>
    );
  }

  if (error) return <p style={{ padding: "1rem" }}>{error}</p>;
  if (!car) return <p style={{ padding: "1rem" }}>Betöltés...</p>;

  return (
    <div style={{ padding: "1rem" }}>
      <h1>
        {car.gyarto} {car.model} {car.type}
      </h1>

      {car.images && (
        <img
          src={imgUrl(car.images)}
          alt={`${car.gyarto} ${car.model}`}
          style={{ maxWidth: "100%", width: 480 }}
        />
      )}

      <ul>
        <li>Gyártó: {car.gyarto}</li>
        <li>Rendszám: {car.template_plate}</li>
        <li>Motor: {car.eng_volume}</li>
        <li>Teljesítmény: {car.le} LE</li>
        <li>Szín: {car.colour}</li>
        <li>Forgalomba helyezés: {car.registration_date}</li>
        <li>Alvázszám: {car.vin_code}</li>
        <li>Váltó: {car.gearbox}</li>
        <li>Hajtás: {car.drive_method}</li>
        <li>Felszereltség: {car.extras?.map((x) => x.extra).join(", ") || "nincs"}</li>
        <li>Forgalomba helyezés:{" "}
        {car.registration_date
        ? new Date(car.registration_date).toLocaleDateString("hu-HU")
         : "nincs megadva"}</li>
        <li>Futásteljesítmény:{" "}
        {car.mileages_km != null
        ? `${Number(car.mileages_km).toLocaleString("hu-HU")} km`
        : "nincs megadva"}  </li>
        <li>Ár: {car.price_eur} EUR</li>        
        <li>Feltöltő: {car.owner ?? "ismeretlen"}</li>
      </ul>

      {canManageCar(car) && (
        <button type="button" onClick={handleDelete} disabled={deleting}>
          {deleting ? "Törlés..." : "Törlés"}
        </button>
      )}
    </div>
  );
}