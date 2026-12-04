
import { useState } from "react";
import { Sparkles, Shirt, Heart } from "lucide-react";

import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Recommendations() {
    const { token } = useAuth();

    const [occasion, setOccasion] = useState("college");
    const [season, setSeason] = useState("summer");
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [searched, setSearched] = useState(false);
    const [savingIndex, setSavingIndex] = useState(null);
    const [savedOutfits, setSavedOutfits] = useState([]);
    const [saveMessage, setSaveMessage] = useState("");

    const generateRecommendations = async () => {
        try {
            setLoading(true);
            setError("");
            setSaveMessage("");
            setSearched(true);
            setRecommendations([]);
            setSavedOutfits([]);

            const response = await apiRequest(
                `/api/recommendations?occasion=${occasion}&season=${season}`,
                { token }
            );

            setRecommendations(response.recommendations || []);

            const generatedCount = (response.recommendations || []).length;

            if (generatedCount > 0) {
                const previousCount = Number(
                    localStorage.getItem("justgo_outfits_created") || 0
                );

                localStorage.setItem(
                    "justgo_outfits_created",
                    previousCount + generatedCount
                );
            }
        } catch (err) {
            console.error("Recommendation error:", err);
            setError(err.message || "Unable to generate recommendations.");
        } finally {
            setLoading(false);
        }
    };

    const saveOutfit = async (outfit, index) => {
        try {
            setSavingIndex(index);
            setSaveMessage("");

            await apiRequest("/api/saved-looks", {
                method: "POST",
                token,
                body: {
                    items: outfit.items.map(item => item._id),
                    type: outfit.type,
                    occasion,
                    season,
                    reason: outfit.reason
                }
            });

            setSavedOutfits(prev => [...prev, index]);
            setSaveMessage("Outfit saved successfully! ❤️");
        } catch (err) {
            setSaveMessage(err.message || "Unable to save outfit.");
        } finally {
            setSavingIndex(null);
        }
    };

    return (
        <div className="page-container">
            <h1>Style Recommendations ✨</h1>

            <p>
                Discover outfit ideas from your own wardrobe.
            </p>

            <div className="page-card">
                <Sparkles size={35} />

                <h2>Find Your Perfect Outfit</h2>

                <p>
                    Select your occasion and season to discover
                    personalized outfit combinations.
                </p>

                <div style={{ marginTop: "25px" }}>
                    <label>Choose Occasion</label>

                    <select
                        value={occasion}
                        onChange={(e) => setOccasion(e.target.value)}
                        style={{
                            display: "block",
                            width: "100%",
                            padding: "12px",
                            marginTop: "8px",
                            marginBottom: "20px"
                        }}
                    >
                        <option value="casual">Casual</option>
                        <option value="college">College</option>
                        <option value="office">Office</option>
                        <option value="party">Party</option>
                        <option value="formal">Formal</option>
                        <option value="workout">Workout</option>
                    </select>

                    <label>Choose Season</label>

                    <select
                        value={season}
                        onChange={(e) => setSeason(e.target.value)}
                        style={{
                            display: "block",
                            width: "100%",
                            padding: "12px",
                            marginTop: "8px",
                            marginBottom: "20px"
                        }}
                    >
                        <option value="summer">Summer</option>
                        <option value="winter">Winter</option>
                        <option value="monsoon">Monsoon</option>
                        <option value="all-season">All Season</option>
                    </select>

                    <button
                        onClick={generateRecommendations}
                        disabled={loading}
                    >
                        {loading
                            ? "Generating..."
                            : "Generate My Outfit ✨"}
                    </button>
                </div>
            </div>

            {error && (
                <p style={{ color: "red", marginTop: "20px" }}>
                    {error}
                </p>
            )}

            {loading && (
                <p>Finding outfits from your wardrobe...</p>
            )}

            {!loading && searched && recommendations.length === 0 && !error && (
                <div className="page-card" style={{ marginTop: "25px" }}>
                    <Shirt size={35} />

                    <h2>No Matching Outfits Found</h2>

                    <p>
                        Add suitable tops, bottoms or dresses to your
                        wardrobe and try again.
                    </p>
                </div>
            )}

            {!loading && recommendations.length > 0 && (
                <div style={{ marginTop: "30px" }}>
                    <h2>Your Outfit Recommendations ✨</h2>

                    <p>
                        We found {recommendations.length} outfit
                        combinations for you!
                    </p>

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                            gap: "20px"
                        }}
                    >
                        {recommendations.map((outfit, index) => (
                            <div className="page-card" key={index}>
                                <h3>Outfit {index + 1}</h3>

                                {outfit.items.map((item) => (
                                    <div
                                        key={item._id}
                                        style={{ marginBottom: "15px" }}
                                    >
                                        {item.imageUrl && (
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
                                        )}

                                        <h3>{item.name}</h3>
                                        <p>Category: {item.category}</p>
                                        <p>Color: {item.color}</p>
                                    </div>
                                ))}

                                <p>{outfit.reason}</p>

                                {outfit.stylingTip && (
                                    <p>
                                        <strong>Styling Tip:</strong>{" "}
                                        {outfit.stylingTip}
                                    </p>
                                )}

                                {/* Only ONE Save Outfit button */}
                                <button
                                    onClick={() => saveOutfit(outfit, index)}
                                    disabled={
                                        savingIndex === index ||
                                        savedOutfits.includes(index)
                                    }
                                    style={{
                                        width: "100%",
                                        padding: "12px",
                                        marginTop: "12px",
                                        borderRadius: "8px",
                                        border: "none",
                                        cursor: savedOutfits.includes(index)
                                            ? "not-allowed"
                                            : "pointer",
                                        background: savedOutfits.includes(index)
                                            ? "#888"
                                            : "#e75480",
                                        color: "white"
                                    }}
                                >
                                    <Heart
                                        size={16}
                                        style={{
                                            verticalAlign: "middle",
                                            marginRight: "6px"
                                        }}
                                    />

                                    {savedOutfits.includes(index)
                                        ? "Saved ❤️"
                                        : savingIndex === index
                                            ? "Saving..."
                                            : "Save Outfit"}
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Only ONE save message */}
                    {saveMessage && (
                        <p
                            role="status"
                            style={{ marginTop: "15px" }}
                        >
                            {saveMessage}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

export default Recommendations;
