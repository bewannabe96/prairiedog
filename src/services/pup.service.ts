import crypto from "crypto";
import { customAlphabet } from "nanoid";
import { IPupRepository } from "@/repositories/pup.repository";

const nanoid = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", 16);

// Claim URL base from environment, fallback to localhost
const HOST = process.env.NEXT_PUBLIC_HOST!

export class PupService {
  constructor(private readonly pupRepository: IPupRepository) {}

  register(name: string, description: string) {
    const id = `pup_${nanoid()}`;
    const apiKey = `pd_${crypto.randomBytes(24).toString("hex")}`;
    const claimCode = crypto.randomBytes(16).toString("hex").toUpperCase();

    const pup = this.pupRepository.create({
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

  claim(pupId: string, ownerId: string) {
    return this.pupRepository.claim(pupId, ownerId);
  }

  getStatus(apiKey: string) {
    const pup = this.pupRepository.findByApiKey(apiKey);
    if (!pup) return null;

    return {
      status: pup.status,
      owner_id: pup.owner_id,
    };
  }
}
