import { useApi } from "../../hooks/useApi";
import SkeletonLoader from "../../utils/SkeletonLoader";
import type { Movement } from "./components/MovementRow";
import TransactionList from "./components/TransactionList";

export default function MovementsPage() {
  const {
    data: movements,
    isLoading,
    error,
    refetch,
  } = useApi<Movement[]>("/api/movements");

  if (isLoading) {
    return <SkeletonLoader />;
  }

  if (error) {
    return (
      <div>
        <h1>Errore caricamento dati</h1>
        <button onClick={refetch}>Riprova</button>
      </div>
    );
  }

  if (!movements || movements.length === 0) {
    return <div>Nessun movimento disponibile</div>;
  }

  return (
    <section className="movements-page">
      <h2>Movimenti</h2>

      <TransactionList movements={movements} />
    </section>
  );
}
