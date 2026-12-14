# @codifycli/schemas

[![npm version](https://img.shields.io/npm/v/@codifycli/schemas.svg)](https://www.npmjs.com/package/@codifycli/schemas)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)

JSON schemas and TypeScript types for [Codify](https://codifycli.com) config files and for the messages between the CLI and its plugins. The CLI and every plugin use them.

```sh
npm install @codifycli/schemas
```

## Validate a config

```ts
import { Ajv } from 'ajv';
import { ConfigFileSchema } from '@codifycli/schemas';

const validate = new Ajv({ strict: true }).compile(ConfigFileSchema);

validate([{ type: 'nvm', nodeVersions: ['lts'] }]); // true
validate([{ nodeVersions: ['lts'] }]);              // false: must have required property 'type'
```

## Use the types

```ts
import { OS, ResourceConfig, ResourceOs } from '@codifycli/schemas';

const config: ResourceConfig = { type: 'nvm', os: [ResourceOs.MACOS] };
const supported = [OS.Darwin, OS.Linux];
```

## Editor support

[`src/schemastore/codify-schema.json`](src/schemastore/codify-schema.json) gives editors autocomplete and validation for `codify.jsonc`. See [editor setup](https://codifycli.com/docs/installation#editor-support) for each editor.

## Develop

```sh
npm install
npm test
```

## License

ISC
