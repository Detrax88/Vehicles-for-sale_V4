import { useState } from 'react';
import { useVehicleContext } from '../contexts/VehicleContext';
import VehicleDetails from '../components/VehicleDetails';
import '../css/Favorites.css';

function Favorites() {
    const { favorites, clearFavorites } = useVehicleContext();
    const [selectedId, setSelectedId] = useState(null);

    const handleClearAll = () => {
  if (!window.confirm("Biztosan eltávolítod az összes kedvencet?")) return;
  clearFavorites();
  setSelectedId(null);
};



    if (favorites.length === 0) {
        return (
            <div className="favorites-empty">
                <h2>Nincsenek kedvencek</h2>
            </div>
        );
    }

    return (
        <div className="favorites">
            <div className="favorites-header"></div>   
            <h2>Favorite Vehicles</h2>
            <button type="button" className="clear-favorites" onClick={handleClearAll}>
      Összes eltávolítása
    </button>
  


            <div className="vehicle-list">
                {favorites.map((vehicle) => (
                    <button
                        key={vehicle.id}
                        type="button"
                        className="fav-card"
                        onClick={() => setSelectedId(vehicle.id)}
                    >
                        <span className="fav-title">{vehicle.gyarto} {vehicle.model}</span>
                        <span className="card-sub">{vehicle.type}</span>
                        <span className="price">{vehicle.price_eur} €</span>
                    </button>
                ))}
            </div>

            {selectedId && (
                <VehicleDetails id={selectedId} onClose={() => setSelectedId(null)} />
            )}
        </div>
    );
}

export default Favorites;