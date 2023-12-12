import {
  AppConfigDataClient,
  GetLatestConfigurationCommand,
  StartConfigurationSessionCommand,
} from '@aws-sdk/client-appconfigdata';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { FeatureToggle } from './feature-toggle.entity';
import { MODULE_OPTIONS_TOKEN } from './feature-toggle.module-definition';
import { FeatureToggleModuleOptions } from './feature-toggle.module-options';

@Injectable()
export class FeatureToggleService {
  private readonly logger = new Logger(FeatureToggleService.name);

  private configDataClient: AppConfigDataClient;
  private sessionCommand: StartConfigurationSessionCommand;

  constructor(@Inject(MODULE_OPTIONS_TOKEN) options: FeatureToggleModuleOptions) {
    this.configDataClient = new AppConfigDataClient();

    this.sessionCommand = new StartConfigurationSessionCommand({
      ApplicationIdentifier: options.applicationId,
      EnvironmentIdentifier: options.environmentId,
      ConfigurationProfileIdentifier: options.configurationProfileId,
    });
  }

  async isEnabled(key: string): Promise<boolean> {
    const toggle = await this.getByKeysOrAll([key]);
    return Boolean(toggle[key]?.enabled);
  }

  async getByKeysOrAll(keys?: string[]): Promise<FeatureToggle> {
    try {
      this.logger.debug('Obtaining feature toggles from AWS AppConfig ' + (keys || []).join(', '));
      const latestConfigurationCommand = await this.getLatestConfigurationCommand();
      const response = await this.configDataClient.send(latestConfigurationCommand);
      return this.format(response.Configuration.transformToString(), keys);
    } catch (error) {
      this.logger.error('AWS AppConfig error: ' + error.message);
      return {};
    }
  }

  private async getLatestConfigurationCommand(): Promise<GetLatestConfigurationCommand> {
    const sessionResponse = await this.configDataClient.send(this.sessionCommand);
    return new GetLatestConfigurationCommand({
      ConfigurationToken: sessionResponse.InitialConfigurationToken,
    });
  }

  private format(config: string, keys?: string[]): FeatureToggle {
    const featureToggles: FeatureToggle = JSON.parse(config);

    return Object.keys(featureToggles)
      .filter((key) => (keys ? keys.includes(key) : true))
      .reduce<FeatureToggle>((featureToggle, key) => {
        featureToggle[key] = featureToggles[key];
        return featureToggle;
      }, {});
  }
}
