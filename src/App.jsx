import React, { useEffect, useState } from "react";

// Import Supabase client
import { supabase } from "./supabaseClient";

export default function App() {
  // Main mood board cards state
  const [cards, setCards] = useState([]);

  // Loading state
  const [loading, setLoading] = useState(true);

  // Error state
  const [errorMessage, setErrorMessage] = useState("");

  // Controls form visibility
  const [showForm, setShowForm] = useState(false);

  // Card type state
  const [cardType, setCardType] = useState("text");

  // Input field state
  const [inputValue, setInputValue] = useState("");

  // =========================================
  // FETCH CARDS FROM SUPABASE ON PAGE LOAD
  // =========================================
  useEffect(() => {
    fetchCards();
  }, []);

  // Function to fetch cards
  const fetchCards = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const { data, error } = await supabase
        .from("cards")
        .select("*")
        .order("id", { ascending: false });

      if (error) {
        throw error;
      }

      setCards(data);
    } catch (error) {
      console.error("Error fetching cards:", error.message);
      setErrorMessage("Failed to load mood board cards.");
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // ADD NEW CARD TO SUPABASE
  // =========================================
  const addCard = async () => {
    // Prevent empty input
    if (inputValue.trim() === "") return;

    setErrorMessage("");

    try {
      // Insert into Supabase
      const { data, error } = await supabase
        .from("cards")
        .insert([
          {
            type: cardType,
            content: inputValue,
          },
        ])
        .select();

      if (error) {
        throw error;
      }

      // Instantly update UI
      setCards([data[0], ...cards]);

      // Reset form
      setInputValue("");
      setCardType("text");
      setShowForm(false);
    } catch (error) {
      console.error("Insert error:", error.message);
      setErrorMessage("Failed to add new card.");
    }
  };

  // =========================================
  // DELETE CARD
  // =========================================
  const deleteCard = async (id) => {
    setErrorMessage("");

    try {
      const { error } = await supabase
        .from("cards")
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      // Update UI instantly
      setCards(cards.filter((card) => card.id !== id));
    } catch (error) {
      console.error("Delete error:", error.message);
      setErrorMessage("Failed to delete card.");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* HEADER */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Minimal Mood Board</h1>

            <p style={styles.subtitle}>
              Create your own digital inspiration space.
            </p>
          </div>

          {/* ADD BUTTON */}
          <button
            style={styles.addButton}
            onClick={() => setShowForm(!showForm)}
          >
            + Add New Card
          </button>
        </div>

        {/* ERROR MESSAGE */}
        {errorMessage && (
          <div style={styles.errorBox}>
            {errorMessage}
          </div>
        )}

        {/* FORM */}
        {showForm && (
          <div style={styles.formCard}>
            <h2 style={styles.formTitle}>Create New Card</h2>

            {/* CARD TYPE */}
            <select
              value={cardType}
              onChange={(e) => {
                setCardType(e.target.value);
                setInputValue("");
              }}
              style={styles.select}
            >
              <option value="text">Text Quote</option>
              <option value="image">Image URL</option>
              <option value="color">Color Block</option>
            </select>

            {/* INPUT */}
            {cardType === "color" ? (
              <input
                type="color"
                value={inputValue || "#6366f1"}
                onChange={(e) => setInputValue(e.target.value)}
                style={styles.colorInput}
              />
            ) : (
              <input
                type="text"
                placeholder={
                  cardType === "image"
                    ? "Paste image URL..."
                    : "Write a quote..."
                }
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                style={styles.input}
              />
            )}

            {/* SUBMIT BUTTON */}
            <button
              style={styles.submitButton}
              onClick={addCard}
            >
              Submit Card
            </button>
          </div>
        )}

        {/* LOADING STATE */}
        {loading ? (
          <div style={styles.loadingText}>
            Loading mood board...
          </div>
        ) : (
          <div style={styles.grid}>
            {cards.map((card) => (
              <div key={card.id} style={styles.card}>
                {/* DELETE BUTTON */}
                <button
                  style={styles.deleteButton}
                  onClick={() => deleteCard(card.id)}
                >
                  ✕
                </button>

                {/* TEXT CARD */}
                {card.type === "text" && (
                  <div style={styles.textCard}>
                    <p style={styles.quoteText}>
                      {card.content}
                    </p>
                  </div>
                )}

                {/* IMAGE CARD */}
                {card.type === "image" && (
                  <img
                    src={card.content}
                    alt="Mood"
                    style={styles.image}
                  />
                )}

                {/* COLOR CARD */}
                {card.type === "color" && (
                  <div
                    style={{
                      ...styles.colorCard,
                      background: card.content,
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// =========================================
// STYLES
// =========================================

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
    padding: "40px",
    fontFamily: "Arial, sans-serif",
  },

  container: {
    maxWidth: "1100px",
    margin: "0 auto",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
    flexWrap: "wrap",
    gap: "20px",
  },

  title: {
    fontSize: "42px",
    margin: 0,
    color: "#0f172a",
  },

  subtitle: {
    color: "#475569",
    marginTop: "10px",
  },

  addButton: {
    background: "#111827",
    color: "white",
    border: "none",
    padding: "14px 22px",
    borderRadius: "14px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
    boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
  },

  formCard: {
    background: "white",
    padding: "25px",
    borderRadius: "24px",
    marginBottom: "30px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
  },

  formTitle: {
    marginTop: 0,
    marginBottom: "20px",
    color: "#111827",
  },

  select: {
    width: "100%",
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid #cbd5e1",
    marginBottom: "16px",
    fontSize: "16px",
  },

  input: {
    width: "100%",
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid #cbd5e1",
    marginBottom: "16px",
    fontSize: "16px",
    boxSizing: "border-box",
  },

  colorInput: {
    width: "100%",
    height: "60px",
    border: "none",
    marginBottom: "16px",
    cursor: "pointer",
    background: "none",
  },

  submitButton: {
    background: "#4f46e5",
    color: "white",
    border: "none",
    padding: "14px 20px",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "16px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "24px",
  },

  card: {
    position: "relative",
    background: "white",
    borderRadius: "24px",
    overflow: "hidden",
    minHeight: "250px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
  },

  textCard: {
    height: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "30px",
  },

  quoteText: {
    fontSize: "24px",
    textAlign: "center",
    color: "#1e293b",
    lineHeight: "1.5",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    minHeight: "250px",
  },

  colorCard: {
    width: "100%",
    height: "250px",
  },

  deleteButton: {
    position: "absolute",
    top: "12px",
    right: "12px",
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    border: "none",
    background: "rgba(255,255,255,0.9)",
    cursor: "pointer",
    fontSize: "16px",
    zIndex: 10,
    boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
  },

  errorBox: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "14px",
    borderRadius: "12px",
    marginBottom: "20px",
  },

  loadingText: {
    textAlign: "center",
    fontSize: "18px",
    color: "#475569",
    marginTop: "40px",
  },
};