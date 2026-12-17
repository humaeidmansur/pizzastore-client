export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#FBF6F1]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 rounded-full border-4 border-[#E8D9D2] border-t-primary animate-spin" />
        <p className="text-sm text-[#6F5B55]">Loading...</p>
      </div>
    </div>
  );
}
