# NestJS AppConfig

NestJS integration with AWS AppConfig feature toggles.

## Installation

```sh
# Make sure you are authenticated in the @raizen scope first:
npm login --scope=@raizen-energy --registry=https://npm.pkg.github.com

# Install the package
pnpm add @raizen-energy/nestjs-appconfig
```

## Usage

Load this module in your NestJS application:

```ts
import { Module } from '@nestjs/common';
import { FeatureToggleModule } from '@raizen-energy/nestjs-appconfig';

@Module({
  imports: [
    FeatureToggleModule, // add this
  ],
})
export class AppModule {}
```

Configure the ID of the appliction, environment and configuration profile:

```sh
COGNITO_USER_POOL_IDS="us-east-2_foo,us-east-2_bar"
```

## Tests

```bash
# Run unit tests
pnpm test

# Run unit tests and generate code coverage report
pnpm test:cov
```

## Versioning

Please tag new versions according to the supported NestJS major version, thus
we know we need version 10 for NestJS 10, version 11 for NestJS 11, and so on.
