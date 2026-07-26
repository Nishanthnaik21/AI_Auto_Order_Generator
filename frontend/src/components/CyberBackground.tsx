export default function CyberBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[60vw] h-[35vw] rounded-full bg-[#2b6777]/5 blur-[140px]" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[40vw] h-[30vw] rounded-full bg-[#52ab98]/6 blur-[140px]" />
    </div>
  );
}
