# Yaak Sign Plugin

A template function plugin for [Yaak](https://yaak.app) that generates a SHA1 signature
for API request signing.

## How It Works

The `sign.signature` tag computes an HMAC-style signature by concatenating the parameters
in alphabetical order and hashing with SHA1:

```
appid={appid}&nonce={nonce}&secret={secret}&timestamp={timestamp}
```

## Usage

Insert the `sign.signature` template tag into the `signature` field of your JSON body.
The args dialog will prompt for four inputs:

| Arg         | Description                        |
|-------------|------------------------------------|
| `appid`     | Your application ID                |
| `timestamp` | Request timestamp                  |
| `nonce`     | Random nonce string                |
| `secret`    | Secret key (masked input)          |

### Example JSON Body

```json
{
  "appid": "my_app_id",
  "timestamp": "1700000000",
  "nonce": "abc123xyz",
  "signature": "${[ sign.signature ]}"
}
```

The tag will be rendered to a hex SHA1 digest:

```json
{
  "appid": "my_app_id",
  "timestamp": "1700000000",
  "nonce": "abc123xyz",
  "signature": "a3f1c2d4e5b6789012345678901234567890abcd"
}
```

### Using Environment Variables

To avoid repeating values, define `appid`, `timestamp`, `nonce`, and `secret` as
environment variables and reference them in both the body and the tag args:

```json
{
  "appid": "${[ env.appid ]}",
  "timestamp": "${[ env.timestamp ]}",
  "nonce": "${[ env.nonce ]}",
  "signature": "${[ sign.signature ]}"
}
```

In the `sign.signature` args dialog, fill each field with the corresponding
environment variable reference (e.g. `{{env.appid}}`).
