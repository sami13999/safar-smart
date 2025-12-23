import { useTheme } from '../context/ThemeContext';

/**
 * Replaces the default React Native hook.
 * Now it returns the theme controlled by our ThemeContext.
 */
export function useColorScheme() {
  try {
    const { colorScheme } = useTheme();
    return colorScheme;
  } catch (e) {
    // Fallback if used outside provider (rare)
    return 'light';
  }
}