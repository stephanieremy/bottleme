const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push("sql");

const configWithNativeWind = withNativeWind(config, { input: "./global.css" });

if (process.env.STORYBOOK === "true") {
  const withStorybook = require("@storybook/react-native/metro/withStorybook");
  module.exports = withStorybook(configWithNativeWind, {
    enabled: true,
    configPath: path.resolve(__dirname, "./.storybook"),
  });
} else {
  module.exports = configWithNativeWind;
}
