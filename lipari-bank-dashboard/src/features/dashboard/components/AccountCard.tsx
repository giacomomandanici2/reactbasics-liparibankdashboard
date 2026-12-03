import { useState, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";

interface Account {
  id: string;
  name: string;
  iban: string;
  balance: number;
  badge: "PRIVATE" | "BUSINESS";
}

export default function AccountCard(account: Account) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();

  const handleRefresh = (event: MouseEvent) => {
    event.stopPropagation();
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };
  return (
    <div
      onClick={() => navigate(`/accounts/${account.id}`)}
      style={{ cursor: "pointer" }}
    >
      <h3>{account.name}</h3>
      <p>IBAN:{account.iban.slice(-6)}</p>
      <p>
        Saldo:{" "}
        {new Intl.NumberFormat("it-IT", {
          style: "currency",
          currency: "EUR",
        }).format(account.balance)}
      </p>
      <div style={{ display: "flex", flexDirection: "row", gap: "4px" }}>
        <span
          style={{
            backgroundColor:
              account.badge === "PRIVATE"
                ? "var(--accent)"
                : "var(--success)",
            color: "var(--bg)",
            borderRadius: 10,
            padding: "4px 8px",
          }}
        >
          {account.badge}
        </span>
        <button onClick={handleRefresh} disabled={isRefreshing}>
          🔄 Aggiorna
        </button>
      </div>
    </div>
  );
}
