import BottlesOutput from "../components/BottleOutput";
import LoadingOverlay from "../UI/LoadingOverlay";
import ErrorOverlay from "../UI/ErrorOverlay";
import { useBottlesService } from "../api/apiState";

function RecentBottles() {
  const { getAllBottles } = useBottlesService();

  if (getAllBottles.isLoading) {
    return <LoadingOverlay />;
  }

  if (getAllBottles.isError) {
    return (
      <ErrorOverlay
        message={getAllBottles.error?.message}
        onConfirm={() => getAllBottles.refetch()}
      />
    );
  }

  return (
    <BottlesOutput
      bottles={getAllBottles.data ?? []}
      fallbackText="Aucune bouteille ajoutée ces sept derniers jours."
    />
  );
}

export default RecentBottles;
