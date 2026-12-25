// Shown the moment a link is clicked, while the next page is being prepared.
export default function Loading() {
  return (
    <div role="status" className="grid min-h-[60vh] place-items-center">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-hide/20 border-t-hide" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
