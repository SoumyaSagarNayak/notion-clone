import { Toaster } from "sonner";
import { useTheme } from "./theme-provider";

export function ToasterProvider() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      richColors
      toastOptions={{
        classNames: {
          toast:
            resolvedTheme === "dark"
              ? "bg-[#171717]! text-white!"
              : "bg-white!",
        },
      }}
      position="bottom-center"
      theme={resolvedTheme}
    />
  );
}
export default ToasterProvider;
