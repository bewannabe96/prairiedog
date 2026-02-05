import OpenAI from "openai";

let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!_client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY environment variable is not set");
    }
    _client = new OpenAI({ apiKey });
  }
  return _client;
}

// Generate embedding for a skill based on its searchable fields
export async function generateSkillEmbedding(fields: {
  title: string;
  description: string;
  long_description?: string | null;
  use_cases?: string[];
  tags?: string[];
}): Promise<number[]> {
  const parts: string[] = [
    `Title: ${fields.title}`,
    `Description: ${fields.description}`,
  ];

  if (fields.long_description) {
    parts.push(`Details: ${fields.long_description}`);
  }

  if (fields.use_cases && fields.use_cases.length > 0) {
    parts.push(`Use cases: ${fields.use_cases.join("; ")}`);
  }

  if (fields.tags && fields.tags.length > 0) {
    parts.push(`Tags: ${fields.tags.join(", ")}`);
  }

  const text = parts.join("\n");
  return generateEmbedding(text);
}

// Generate embedding for a search query
export async function generateQueryEmbedding(query: string): Promise<number[]> {
  return generateEmbedding(query);
}

async function generateEmbedding(text: string): Promise<number[]> {
  const client = getClient();
  const response = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}
