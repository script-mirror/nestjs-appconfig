import {
  AppConfigDataClient,
  GetLatestConfigurationCommand,
  StartConfigurationSessionCommand,
} from '@aws-sdk/client-appconfigdata';
import { Test, TestingModule } from '@nestjs/testing';
import { FeatureToggleService } from './feature-toggle.service';
import { FeatureToggle } from './feature-toggle.entity';
import { mockClient } from 'aws-sdk-client-mock';
import { MODULE_OPTIONS_TOKEN } from './feature-toggle.module-definition';

class Uint8ArrayBlobAdapter extends Uint8Array {
  public transformToString(): string {
    return '';
  }
}

describe(FeatureToggleService.name, () => {
  let sut: FeatureToggleService;

  const configResponse = JSON.stringify({
    key1: { enabled: true },
    key2: { enabled: false },
  });

  const mockAppConfigDataClient = mockClient(AppConfigDataClient);

  const encodedConfigResponse = new Uint8ArrayBlobAdapter(new TextEncoder().encode(configResponse));

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FeatureToggleService,
        {
          provide: MODULE_OPTIONS_TOKEN,
          useValue: {},
        },
      ],
    }).compile();

    module.useLogger(false);

    sut = module.get<FeatureToggleService>(FeatureToggleService);

    jest.spyOn(Uint8ArrayBlobAdapter.prototype, 'transformToString').mockReturnValueOnce(configResponse);

    mockAppConfigDataClient
      .on(StartConfigurationSessionCommand)
      .resolves({ InitialConfigurationToken: 'token' })
      .on(GetLatestConfigurationCommand)
      .resolves({
        Configuration: encodedConfigResponse,
      });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('.getByKeysOrAll', () => {
    it('should return empty list if any error occurs', async () => {
      mockAppConfigDataClient.on(StartConfigurationSessionCommand).rejects(new Error('Something went wrong'));

      await expect(sut.getByKeysOrAll()).resolves.toEqual({});
    });

    it('should return feature toggles by keys', async () => {
      const result: FeatureToggle = await sut.getByKeysOrAll(['key1']);

      expect(result).toEqual({
        key1: { enabled: true },
      });
    });

    it('should return all feature toggles', async () => {
      const result: FeatureToggle = await sut.getByKeysOrAll();

      expect(result).toEqual({
        key1: { enabled: true },
        key2: { enabled: false },
      });
    });
  });

  describe('.isEnabled', () => {
    it('should return true if the feature toggle is enabled', async () => {
      const result = await sut.isEnabled('key1');
      expect(result).toBe(true);
    });

    it('should return false if the feature toggle is disabled', async () => {
      const result = await sut.isEnabled('key2');
      expect(result).toBe(false);
    });

    it('should return false if the feature toggle does not exist', async () => {
      const result = await sut.isEnabled('invalid_key');
      expect(result).toBe(false);
    });
  });
});
