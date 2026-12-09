import type { NextConfig } from "next";

const lanHost = process.env.ALINSTANTE_DEV_HOST;
const config: NextConfig = {
  poweredByHeader: false,
  ...(lanHost ? { allowedDevOrigins: [lanHost] } : {}),
};
export default config;
