# NestJS AppConfig

NestJS integration with AWS AppConfig feature toggles.

⚠️ Currently, this package assumes you are using a Service Account, so it won't
receive any AWS keys. You are welcome to implement this feature and send a PR!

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
    // Add this
    FeatureToggleModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        applicationId: configService.get('APPCONFIG_APPLICATION_ID'),
        environmentId: configService.get('APPCONFIG_ENVIRONMENT_ID'),
        configurationProfileId: configService.get('APPCONFIG_CONFIGURATION_PROFILE_ID'),
      }),
    }),
    // or this if you are not using ConfigModule (not recommended!)
    // FeatureToggleModule.register({
    //   applicationId: '...',
    //   environmentId: '...',
    //   configurationProfileId: '...',
    // })
  ],
})
export class AppModule {}
```

Configure the ID of the appliction, environment and configuration profile:

```sh
APPCONFIG_APPLICATION_ID=""
APPCONFIG_ENVIRONMENT_ID=""
APPCONFIG_CONFIGURATION_PROFILE_ID=""
```

Inject and use the feature toggle service:

```ts
import { Injectable } from '@nestjs/common';
import { FeatureToggleService } from '@raizen-energy/nestjs-appconfig';

@Injectable()
export class YourService {
  constructor(
    private readonly featureToggleService: FeatureToggleService,
  ) {}

  async oneFlagEnabled() {
    // Check if ONE flag is enabled
    const isTaxesAndSavingsEnabled: boolean = await this.featureToggleService.isEnabled('ft_salesLeadViability_taxesAndSavings');
    console.log({ isTaxesAndSavingsEnabled })
  }

  async manyFlags() {
    // Get many toggles at once
    const toggles = await this.featureToggleService.getByKeysOrAll([
      'ft_salesLeadViability_taxesAndSavings',
      'ft_salesLead_viabilityScreen',
      'ft_invalidToggle',
    ]);
    console.log({ toggles })
    /*
    {
      ft_salesLeadViability_taxesAndSavings: { enable: true},
      ft_salesLead_viabilityScreen: { enable: false},
      // missing keys won't be here!
    }
    */
  }
}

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
