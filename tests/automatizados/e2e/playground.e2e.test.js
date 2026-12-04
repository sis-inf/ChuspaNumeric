/**
 * Pruebas E2E del Playground de ChuspaNumeric con Playwright.
 *
 * Comando para ejecutar:
 * PLAYWRIGHT_PACKAGE_PATH="$(cygpath -w "$HOME/.chuspanumeric-playwright/node_modules/@playwright/test/package.json")" \
 * "$HOME/.chuspanumeric-playwright/node_modules/.bin/playwright" test tests/automatizados/e2e/playground.e2e.test.js
 *
 * Requiere @playwright/test disponible en el entorno.
 */

import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const playwrightRequire = createRequire(
  process.env.PLAYWRIGHT_PACKAGE_PATH
);

const { test, expect } = playwrightRequire('@playwright/test');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const playgroundPath = path.resolve(
  __dirname,
  '../../../playground/index.html'
);

const playgroundUrl = pathToFileURL(playgroundPath).href;

test.describe('Playground de ChuspaNumeric', () => {
  let erroresPagina;

  test.beforeEach(async ({ page }) => {
    erroresPagina = [];

    page.on('pageerror', (error) => {
      erroresPagina.push(error.message);
    });

    await page.goto(playgroundUrl);

    await expect(page.locator('#bundle-status'))
      .toContainText('Bundle UMD cargado correctamente');
  });

  test('carga el bundle sin errores de navegador', async ({ page }) => {
    await expect(page.locator('#method-select option')).toHaveCount(7);

    await expect(page.locator('#method-select')).toBeVisible();

    expect(erroresPagina).toEqual([]);
  });

  test('ejecuta el método de bisección y muestra el resultado', async ({ page }) => {
    await page.locator('#method-select').selectOption('biseccion');

    await page.locator('#example-button').click();

    await expect(page.locator('#raw-output'))
      .toContainText('Ejemplo cargado');

    await page.locator('#run-button').click();

    await expect(page.locator('#raw-output'))
      .not.toContainText('Ejemplo cargado');

    await expect(page.locator('#raw-output'))
      .not.toBeEmpty();

    await expect(page.locator('#result-table tbody tr').first())
      .toBeVisible();

    expect(erroresPagina).toEqual([]);
  });

  test('ejecuta Horner y muestra el resultado', async ({ page }) => {
    await page.locator('#method-select').selectOption('horner');

    await page.locator('#example-button').click();
    await page.locator('#run-button').click();

    await expect(page.locator('#raw-output'))
      .not.toBeEmpty();

    expect(erroresPagina).toEqual([]);
  });

  test('ejecuta el método del trapecio y muestra el resultado', async ({ page }) => {
    await page.locator('#method-select').selectOption('trapecio');

    await page.locator('#example-button').click();
    await page.locator('#run-button').click();

    await expect(page.locator('#raw-output'))
      .not.toBeEmpty();

    await expect(page.locator('#result-table tbody tr').first())
      .toBeVisible();

    expect(erroresPagina).toEqual([]);
  });

  test('muestra un error cuando el formulario contiene JSON inválido', async ({ page }) => {
    await page.locator('#method-select').selectOption('gauss');

    await page.locator('#example-button').click();

    await page.locator('#matriz').fill('JSON inválido');

    await page.locator('#run-button').click();

    await expect(page.locator('#raw-output'))
      .toContainText('SyntaxError');

    await expect(page.locator('#result-table tbody tr').first())
      .toBeVisible();

    expect(erroresPagina).toEqual([]);
  });
});