import * as functions from "firebase-functions";
import admin from "firebase-admin";

import { handleIntent } from "./intent";
import { parseRequest } from "./validators";

if (admin.apps.length === 0) {
  admin.initializeApp();
}

export const intent = functions
  .region("us-central1")
  .https.onRequest(async (req, res) => {
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }

    if (req.method !== "POST") {
      res.status(405).json({ error: "Method not allowed" });
      return;
    }

    try {
      const payload = parseRequest(req.body);
      const result = await handleIntent(payload);
      res.status(200).json(result);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: "Unexpected error" });
    }
  });
