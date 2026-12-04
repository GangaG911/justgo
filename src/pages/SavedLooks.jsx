
import { useEffect, useState } from "react";
import { Heart, Trash2, Shirt } from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

function SavedLooks() {
    const { token } = useAuth();

    const [savedLooks, setSavedLooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchSavedLooks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await apiRequest(
                "/api/saved-looks",
                { token }
            );

            setSavedLooks(response.savedLooks || []);
        } catch (err) {
            setError(err.message || "Unable to load saved outfits.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchSavedLooks();
        }
    }, [token]);

    const deleteSavedLook = async (id) => {
        try {
            await apiRequest(`/api/saved-looks/${id}`, {
                method: "DELETE",
                token
            });

            setSavedLooks(prev =>
                prev.filter(look => look._id !== id)
            );
        } catch (err) {
            setError(err.message || "Unable to delete outfit.");
        }
    };

    return (
        <div className="page-container">
            <h1>Saved Looks ❤️</h1>
            <p>Your favourite outfit collections.</p>

            {loading && <p>Loading your saved outfits...</p>}

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            {!loading && !error && savedLooks.length === 0 && (
                <div className="page-card">
                    <Heart size={40} />
                    <h2>No saved outfits yet</h2>
                    <p>
                        Save your favourite recommendations
                        to see them here.
                    </p>
                </div>
            )}

            {!loading && savedLooks.length > 0 && (
                <div style={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(auto-fit, minmax(240px, 1fr))",
                    gap: "20px",
                    marginTop: "25px"
                }}>
                    {savedLooks.map((look) => (
                        <div className="page-card" key={look._id}>
                            <h3>
                                <Heart size={18} /> Saved Outfit
                            </h3>

                            {look.items.map((item) => (
                                item && (
                                    <div key={item._id}>
                                        {item.imageUrl ? (
                                            <img
                                                src={item.imageUrl}
                                                alt={item.name}
                                                style={{
                                                    width: "100%",
                                                    height: "180px",
                                                    objectFit: "cover",
                                                    borderRadius: "10px"
                                                }}
                                            />
                                        ) : (
                                            <Shirt size={35} />
                                        )}

                                        <h3>{item.name}</h3>
                                        <p>Category: {item.category}</p>
                                        <p>Color: {item.color}</p>
                                    </div>
                                )
                            ))}

                            <p>Occasion: {look.occasion}</p>
                            <p>Season: {look.season}</p>

                            <button
                                onClick={() => deleteSavedLook(look._id)}
                                style={{ marginTop: "12px" }}
                            >
                                <Trash2 size={16} /> Remove
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default SavedLooks;
