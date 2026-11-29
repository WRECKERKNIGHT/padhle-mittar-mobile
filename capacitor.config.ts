import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = "https://padhle-bhai-three.vercel.app/start";

const config: CapacitorConfig = {
  appId: "app.padhlebhai",
  appName: "PADHLE MITTAR",
  webDir: "public",
  server: {
    url: serverUrl,
    errorPath: "error.html",
  },
  android: {
    allowMixedContent: true,
    backgroundColor: "#0b0b0c",
  },
  ios: {
    contentInset: "always",
  },
};

export default config;
