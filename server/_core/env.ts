export const ENV = {
  databaseUrl: process.env.DATABASE_URL ?? "",
  adminAccessToken: process.env.ADMIN_ACCESS_TOKEN ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: "",
  forgeApiKey: "",
};
