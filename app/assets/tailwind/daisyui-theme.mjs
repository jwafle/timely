var plugin = {
  withOptions: (pluginFunction, configFunction = () => ({})) => {
    const optionsFunction = (options) => {
      const handler = pluginFunction(options);
      const config = configFunction(options);
      return { handler, config };
    };
    optionsFunction.__isOptionsFunction = true;
    return optionsFunction;
  }
};

var theme_default = plugin.withOptions((options = {}) => {
  return ({ addBase }) => {
    const {
      name = "timely",
      default: isDefault = false,
      prefersdark = false,
      "color-scheme": colorScheme = "light",
      root = ":root",
      ...customThemeTokens
    } = options;
    
    let themeTokens = { ...customThemeTokens };
    
    const timelyTheme = {
      "color-scheme": "light",
      "--color-base-100": "#FFFFFF",
      "--color-base-200": "#F5F5F5",
      "--color-base-300": "#E0E0E0",
      "--color-base-content": "#1F2937",
      "--color-primary": "#FF6B35",
      "--color-primary-content": "#FFFFFF",
      "--color-secondary": "#FFC857",
      "--color-secondary-content": "#1F2937",
      "--color-accent": "#FF6B35",
      "--color-accent-content": "#FFFFFF",
      "--color-neutral": "#9E9E9E",
      "--color-neutral-content": "#1F2937",
      "--color-info": "#FFC857",
      "--color-info-content": "#1F2937",
      "--color-success": "#4CAF50",
      "--color-success-content": "#FFFFFF",
      "--color-warning": "#FFC857",
      "--color-warning-content": "#1F2937",
      "--color-error": "#EF4444",
      "--color-error-content": "#FFFFFF",
      "--radius-selector": "4px",
      "--radius-field": "4px",
      "--radius-box": "8px",
      "--size-selector": "4px",
      "--size-field": "4px",
      "--border": "2px",
      "--depth": "0"
    };

    themeTokens = {
      ...timelyTheme,
      ...themeTokens
    };
    
    const baseStyles = {
      [root]: themeTokens
    };
    
    addBase(baseStyles);
  };
});

export {
  theme_default as default
}
