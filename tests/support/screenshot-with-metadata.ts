import { Locator, Page } from '@playwright/test';
import sharp from 'sharp';

export type ScreenshotMode = 'viewport' | 'fullPage' | 'element';

export interface GenerateScreenshotOptions {
  page: Page;
  mode: ScreenshotMode;
  element?: Locator | string;
  metadata: Record<string, string>;
  screenshotOptions?: Omit<Parameters<Page['screenshot']>[0], 'path' | 'fullPage'>;
}

/**
 * Escapes special XML characters to be safely used in an SVG.
 */
const escapeXml = (unsafe: string): string =>
  unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case "'": return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });

/**
 * Creates a composite image with a metadata footer.
 * @param baseImageBuffer The original screenshot buffer.
 * @param metadata The metadata to display.
 * @returns A Promise that resolves to the new image buffer.
 */
async function createCompositeImage(baseImageBuffer: Buffer, metadata: Record<string, string>): Promise<Buffer> {
  const footerBackgroundColor = '#000000';
  const textColor = '#FFFFFF';
  const fontFamily = 'monospace';
  const minWidth = 750;

  const image = sharp(baseImageBuffer);
  const { width: imageWidth = 0, height: imageHeight = 0 } = await image.metadata();

  const finalWidth = Math.max(imageWidth, minWidth);

  // Calculate dynamic dimensions based on image width
  const fontSize = Math.max(14, Math.floor(finalWidth / 80));
  const lineHeight = Math.floor(fontSize * 1.3);
  const padding = Math.floor(fontSize);
  const numLines = 5;
  const footerHeight = (padding * 2) + (numLines * lineHeight);

  // Prepare text lines for the footer
  const lines = [
    `<tspan font-weight="bold">Test Name:</tspan> ${escapeXml(metadata.scenario)}`,
    `<tspan font-weight="bold">Step:</tspan> ${escapeXml(metadata.stepNumber ?? 'N/A')} <tspan font-weight="bold">Step Name:</tspan> ${escapeXml(metadata.step)}`,
    `<tspan font-weight="bold">Screenshot ID:</tspan> ${escapeXml(metadata.screenshotId)}`,
    `<tspan font-weight="bold">Env:</tspan> ${escapeXml(metadata.env)} <tspan font-weight="bold">CI Run:</tspan> ${escapeXml(metadata.build)} <tspan font-weight="bold">Screenshot Mode:</tspan> ${escapeXml(metadata.mode)}`,
    `<tspan font-weight="bold">Commit:</tspan> ${escapeXml(metadata.commit)} <tspan font-weight="bold">Timestamp:</tspan> ${escapeXml(metadata.date)}`,
  ];

  const textElements = lines.map((line, i) =>
    `<text x="${padding}" y="${padding + i * lineHeight + fontSize}" font-family="${fontFamily}" font-size="${fontSize}" fill="${textColor}">${line}</text>`
  ).join('');

  // Create the SVG for the footer
  const footerSvg = `
    <svg width="${finalWidth}" height="${footerHeight}">
      <rect x="0" y="0" width="${finalWidth}" height="${footerHeight}" fill="${footerBackgroundColor}" />
      ${textElements}
    </svg>
  `;

  let pipeline = image;

  // If the image is smaller than minWidth, extend it to the right with white background
  if (finalWidth > imageWidth) {
    pipeline = pipeline.extend({
      top: 0,
      bottom: 0,
      left: 0,
      right: finalWidth - imageWidth,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    });
  }

  // Composite the original image and the new footer
  return pipeline
    .extend({
      bottom: footerHeight,
      background: footerBackgroundColor,
    })
    .composite([
      {
        input: Buffer.from(footerSvg),
        top: imageHeight,
        left: 0,
      },
    ])
    .png()
    .toBuffer();
}

export async function generateScreenshot(options: GenerateScreenshotOptions): Promise<Buffer> {
  const { page, mode, element, metadata, screenshotOptions = {} } = options;

  let screenshotBuffer: Buffer;

  try {
    if (mode === 'element') {
      const target = typeof element === 'string' ? page.locator(element) : element;
      if (!target) {
        throw new Error('Element locator or selector is required when mode is "element".');
      }
      await target.scrollIntoViewIfNeeded();
      screenshotBuffer = await target.screenshot({ type: 'png', ...screenshotOptions });
    } else {
      const fullPage = mode === 'fullPage';
      screenshotBuffer = await page.screenshot({ type: 'png', fullPage, ...screenshotOptions });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to capture raw screenshot (Mode: ${mode}): ${errorMessage}`);
  }

  try {
    return await createCompositeImage(screenshotBuffer, metadata);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to process screenshot image with metadata: ${errorMessage}`);
  }
}
