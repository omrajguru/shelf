import type { Entry, EntryPatch, RawEntry, StorageAdapter } from "@/adapters/types";

const notImplemented = (): never => {
  throw new Error(
    "AwsAdapter is not yet implemented. See docs/adapters/aws.md for the contribution guide.",
  );
};

export class AwsAdapter implements StorageAdapter {
  constructor() {
    const region = process.env.AWS_REGION;
    if (!region) {
      throw new Error("AwsAdapter requires AWS_REGION (and credentials) in the environment.");
    }
  }

  async save(_entry: RawEntry): Promise<Entry> {
    return notImplemented();
  }

  async search(_query: string, _limit?: number): Promise<Entry[]> {
    return notImplemented();
  }

  async list(_limit?: number, _offset?: number): Promise<Entry[]> {
    return notImplemented();
  }

  async get(_id: string): Promise<Entry | null> {
    return notImplemented();
  }

  async update(_id: string, _patch: EntryPatch): Promise<Entry> {
    return notImplemented();
  }

  async delete(_id: string): Promise<void> {
    return notImplemented();
  }

  async getRules(): Promise<Entry[]> {
    return notImplemented();
  }

  async getPinned(): Promise<Entry[]> {
    return notImplemented();
  }

  async health() {
    return { ok: false, name: "aws", detail: "adapter not yet implemented" };
  }
}
