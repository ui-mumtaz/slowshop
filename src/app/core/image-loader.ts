import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';

/** The files are named like laptop-320.jpg. See tools/resize-images.mjs. */
export const imageLoader = {
  provide: IMAGE_LOADER,
  useValue: ({ src, width }: ImageLoaderConfig) => `img/${src}-${width ?? 640}.jpg`,
};
