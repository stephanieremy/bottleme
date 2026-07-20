import BottlesOutput from "../components/BottleOutput";
import LoadingOverlay from "../UI/LoadingOverlay";
import ErrorOverlay from "../UI/ErrorOverlay";
import { useBottlesService } from "../api/apiState";

function AllBottles({ route }) {
  const archived = route?.params?.archived ?? false;
  const { getAllBottles } = useBottlesService(undefined, archived);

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
      period="Total"
      fallbackText={
        archived ? "Aucune bouteille archivée" : "No registered bottles found!"
      }
    />
  );
}

export default AllBottles;
