import mongoose from "mongoose";

let isConnected = false;

export async function connectDatabase(mongoUri: string): Promise<void> {
  if (isConnected) {
    return;
  }

  await mongoose.connect(mongoUri);
  isConnected = true;
}
