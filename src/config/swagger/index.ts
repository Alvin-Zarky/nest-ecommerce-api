import { INestApplication } from '@nestjs/common';
import { setUpMainSwaggerConfig } from './main.config';

export const setUpSwagger = (app: INestApplication) => {
  setUpMainSwaggerConfig(app);
};
