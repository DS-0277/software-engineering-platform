# Vendored for the React Native chapter

`rn-src.js` holds these libraries as one text string. Each phone in the chapter runs in a sandboxed frame that cannot load files, so `../rnengine.js` pastes the text into the frame.

| Library | Version |
| --- | --- |
| react | 19.3.0 |
| react-dom | 19.3.0 |
| react-native-web | 0.21.4 |
| expo-router | 58.1.2 |
| expo | 58.1.5 |
| react-native-safe-area-context | 5.11.1 |
| react-native-screens | 4.31.0 |
| react-native-reanimated | 4.7.1 |
| react-native-worklets | 0.13.3 |
| react-native-gesture-handler | 3.3.0 |
| @shopify/flash-list | 2.3.3 |
| react-native-svg | 15.16.0 |
| zustand | 5.1.1 |
| @tanstack/react-query | 5.108.9 |
| react-hook-form | 7.94.0 |

Licences: `LICENSES.txt`. To rebuild, see the top of `tools/build-reactnative.js`.
