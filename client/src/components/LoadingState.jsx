export default function LoadingState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="relative w-10 h-10 mb-4">
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 animate-spin" style={{ mask: 'conic-gradient(transparent 70%, black)', WebkitMask: 'conic-gradient(transparent 70%, black)' }} />
        <div className="absolute inset-1 rounded-full bg-white/90 backdrop-blur-sm" />
        <div className="absolute inset-0 rounded-full animate-pulse-glow" />
      </div>
      <p className="text-sm text-gradient font-medium">{message || 'Loading...'}</p>
    </div>
  );
}
