import { createHash } from 'node:crypto';
import { Context, PluginDefinition } from '@yaakapp/api';

const CACHE_TTL_MS = 5000;

type Cache = { value: string; created: number };

async function getOrCreate(ctx: Context, key: string, generate: () => string): Promise<string> {
  const cached = await ctx.store.get<Cache>(key);
  if (cached && Date.now() - cached.created < CACHE_TTL_MS) {
    return cached.value;
  }
  const value = generate();
  await ctx.store.set(key, { value, created: Date.now() });
  return value;
}

function generateNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 16; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export const plugin: PluginDefinition = {
  templateFunctions: [
    {
      name: 'sign.timestamp',
      description: 'Generate a shared millisecond timestamp for the current request',
      args: [],
      async onRender(ctx) {
        return getOrCreate(ctx, 'sign_timestamp', () => String(Date.now()));
      },
    },
    {
      name: 'sign.nonce',
      description: 'Generate a shared random nonce for the current request',
      args: [],
      async onRender(ctx) {
        return getOrCreate(ctx, 'sign_nonce', generateNonce);
      },
    },
    {
      name: 'sign.signature',
      description: 'Generate SHA1 signature from appid, secret, and a shared nonce, timestamp',
      args: [
        {
          type: 'text',
          name: 'appid',
          label: 'App ID',
          placeholder: 'Enter appid',
        },
        {
          type: 'text',
          name: 'secret',
          label: 'Secret',
          placeholder: 'Enter secret key',
          password: true,
        },
      ],
      async onRender(ctx, args) {
        const appid = String(args.values.appid ?? '');
        const secret = String(args.values.secret ?? '');
        const timestamp = await getOrCreate(ctx, 'sign_timestamp', () => String(Date.now()));
        const nonce = await getOrCreate(ctx, 'sign_nonce', generateNonce);
        const str = `appid=${appid}&nonce=${nonce}&secret=${secret}&timestamp=${timestamp}`;
        return createHash('sha1').update(str).digest('hex');
      },
    },
  ],
};
