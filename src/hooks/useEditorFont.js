import { useLocalStorage } from "usehooks-ts";
import { useAuth } from "@clerk/clerk-react";
import { api, useQuery, useMutation } from "@/lib/api";

export const useEditorFont = ({ enabled = true } = {}) => {
  const { isSignedIn, isLoaded } = useAuth();
  const shouldQuery = enabled && isLoaded && isSignedIn;

  const [cachedFont, setCachedFont] = useLocalStorage(
    "s-notion-editor-font",
    "default",
  );

  const settings = useQuery(
    api.userSettings.getUserSettings,
    shouldQuery ? {} : null,
  );
  const updateSettings = useMutation(api.userSettings.updateUserSettings);
  const isFontLoading = enabled && settings === undefined;

  const editorFont = settings?.editorFont ?? cachedFont;

  const setEditorFont = (font) => {
    if (!enabled) return;
    setCachedFont(font);
    updateSettings({ editorFont: font }).catch(console.error);
  };

  return { editorFont, setEditorFont, isFontLoading };
};
export default useEditorFont;
