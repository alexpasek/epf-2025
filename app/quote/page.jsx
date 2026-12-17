import QuoteForm from "@/components/QuoteForm";

export const metadata = {
  title: "Request a Ceiling, Drywall or Painting Quote",
  description:
    "Request an EPF Pro Services quote for popcorn ceiling removal, drywall, wallpaper removal or interior painting. Share your location and project details.",
  alternates: { canonical: "/quote/" },
};

export default function Page() {
  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold">Get a Quote</h1>
      <QuoteForm />
    </div>
  );
}
