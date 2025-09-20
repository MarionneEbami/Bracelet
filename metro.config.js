const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push('cjs');

process.env.EXPO_ROUTER_APP_ROOT = './app'; // Chemin vers ton dossier racine des routes

module.exports = config;
