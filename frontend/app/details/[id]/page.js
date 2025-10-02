import DetailsPage from "./DetailsPage";

export default function Page({ params }) {
  const { id } = params; 

  return <DetailsPage id={id} />;
}
