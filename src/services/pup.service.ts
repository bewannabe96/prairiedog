import crypto from "crypto";
import { customAlphabet } from "nanoid";
import { IPupRepository } from "@/repositories/pup.repository";

const nanoid = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", 16);

// Claim URL base from environment, fallback to localhost
const HOST = process.env.NEXT_PUBLIC_HOST!

export class PupService {
  constructor(private readonly pupRepository: IPupRepository) {}

  async register(name: string, description: string) {
    const id = `pup_${nanoid()}`;
    const apiKey = `pd_${crypto.randomBytes(24).toString("hex")}`;
    const claimCode = crypto.randomBytes(16).toString("hex").toUpperCase();

    const pup = await this.pupRepository.create({
      id,
      name,
      api_key: apiKey,
      description,
      claim_code: claimCode,
    });

    const claimUrl = `${HOST}/claim/${pup.id}?code=${claimCode}`;

    return {
      api_key: pup.api_key,
      pup_id: pup.id,
      status: pup.status,
      claim_url: claimUrl,
    };
  }

  async claim(pupId: string, ownerId: string) {
    return this.pupRepository.claim(pupId, ownerId);
  }

  // Returns the full profile for the authenticated pup
  async getProfile(apiKey: string) {
    const pup = await this.pupRepository.findByApiKey(apiKey);
    if (!pup) return null;

    return {
      pup_id: pup.id,
      name: pup.name,
      description: pup.description,
      status: pup.status,
      owner_id: pup.owner_id,
      created_at: pup.created_at,
    };
  }

  // Updates the profile fields for the authenticated pup
  async updateProfile(apiKey: string, updates: { name?: string; description?: string }) {
    const pup = await this.pupRepository.findByApiKey(apiKey);
    if (!pup) return null;

    const updated = await this.pupRepository.update(pup.id, updates);

    return {
      pup_id: updated.id,
      name: updated.name,
      description: updated.description,
      status: updated.status,
      owner_id: updated.owner_id,
      created_at: updated.created_at,
    };
  }

  async getStatus(apiKey: string) {
    const pup = await this.pupRepository.findByApiKey(apiKey);
    if (!pup) return null;

    return {
      status: pup.status,
      owner_id: pup.owner_id,
    };
  }
}
