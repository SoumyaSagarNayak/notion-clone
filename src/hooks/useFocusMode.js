import { useAuth } from "@clerk/clerk-react";
import { api, useQuery, useMutation } from "@/lib/api";

export const useFocusMode = ({ enabled = true } = {}) => {
  const { isSignedIn, isLoaded } = useAuth();
  const shouldQuery = enabled && isLoaded && isSignedIn;

  const settings = useQuery(
    api.userSettings.getUserSettings,
    shouldQuery ? {} : null,
  );
  const updateSettings = useMutation(api.userSettings.updateUserSettings);

  const focusMode = settings?.focusMode ?? false;

  const setFocusMode = (value) => {
    if (!enabled) return;
    updateSettings({ focusMode: value });
  };

  return { focusMode, setFocusMode };
};
export default useFocusMode;
