import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { nextCookies } from "better-auth/next-js";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is not configured for Better Auth");
}

const dbName = process.env.DB_NAME || "pizzahub";
const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
  _mongoClientPromise?: Promise<MongoClient>;
};

const mongoClient =
  globalForMongo._mongoClient ??
  new MongoClient(uri, {
    appName: "pizzahub-next-auth",
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 10000,
  });

const mongoClientPromise =
  globalForMongo._mongoClientPromise ??
  mongoClient.connect().catch((error) => {
    // Allow the next request to retry after a transient Atlas/network failure.
    globalForMongo._mongoClientPromise = undefined;
    throw error;
  });

// Cache across HMR and warm serverless invocations to avoid creating a new
// MongoClient per request, which can exhaust Atlas connections and leave the
// driver with closed/stale topology objects.
globalForMongo._mongoClient = mongoClient;
globalForMongo._mongoClientPromise = mongoClientPromise;

const db = mongoClient.db(dbName);

const appURL = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const trustedOrigins = Array.from(
  new Set(
    [
      "http://localhost:3000",
      appURL,
      process.env.NEXT_PUBLIC_APP_URL,
      process.env.CLIENT_URL,
      "https://pizzahub-client-rose.vercel.app",
    ].filter(Boolean) as string[]
  )
);

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client: mongoClient,
    transaction: false,
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: appURL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      prompt: "select_account",
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true, // allow selecting customer/vendor at signup; validated below
      },
      vendorStatus: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionStatus: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role = user.role === "vendor" ? "vendor" : "customer";
          return {
            data: {
              ...user,
              role,
              vendorStatus: role === "vendor" ? "free" : undefined,
              subscriptionStatus: role === "vendor" ? "none" : undefined,
            },
          };
        },
      },
    },
  },
  plugins: [nextCookies()],
});

