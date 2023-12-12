import { Module } from '@nestjs/common';
import { ConfigurableModuleClass } from './feature-toggle.module-definition';
import { FeatureToggleService } from './feature-toggle.service';

@Module({
  providers: [FeatureToggleService],
  exports: [FeatureToggleService],
})
export class FeatureToggleModule extends ConfigurableModuleClass {}
