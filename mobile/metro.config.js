const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Configure resolver to handle WASM files for expo-sqlite
config.resolver.assetExts.push('wasm');

// Exclude problematic web imports for now (app is mobile-first)
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Skip WASM resolution on web platform to avoid bundler errors
  if (platform === 'web' && moduleName.includes('.wasm')) {
    return {
      type: 'empty',
    };
  }

  // Use default resolution for everything else
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
