import { ConfigurableModuleBuilder } from '@nestjs/common';
import { FeatureToggleModuleOptions } from './feature-toggle.module-options';

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<FeatureToggleModuleOptions>().build();
