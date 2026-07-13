import { cn } from "@/lib/utils";

export const Logo = () => {
  return (
    <div className="flex items-center justify-center gap-x-2">
      <img
        src="/logo.png"
        alt="logo"
        className="h-10 w-10 object-contain rounded-md"
      />
      <p className="font-semibold text-lg font-sans">S-Notion</p>
    </div>
  );
};
export default Logo;
