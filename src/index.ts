import { createHash } from 'node:crypto';
import { PluginDefinition } from '@yaakapp/api';

export const plugin: PluginDefinition = {
  templateFunctions: [
    {
      name: 'sign.signature',
      description: 'Generate SHA1 signature from appid, timestamp, nonce, and secret',
      args: [
        {
          type: 'text',
          name: 'appid',
          label: 'App ID',
          placeholder: 'Enter appid',
        },
        {
          type: 'text',
          name: 'timestamp',
          label: 'Timestamp',
          placeholder: 'Enter timestamp',
        },
        {
          type: 'text',
          name: 'nonce',
          label: 'Nonce',
          placeholder: 'Enter nonce',
        },
        {
          type: 'text',
          name: 'secret',
          label: 'Secret',
          placeholder: 'Enter secret key',
          password: true,
        },
      ],
      async onRender(_ctx, args) {
        const appid = String(args.values.appid ?? '');
        const timestamp = String(args.values.timestamp ?? '');
        const nonce = String(args.values.nonce ?? '');
        const secret = String(args.values.secret ?? '');
        const str = `appid=${appid}&nonce=${nonce}&secret=${secret}&timestamp=${timestamp}`;
        return createHash('sha1').update(str).digest('hex');
      },
    },
  ],
};
